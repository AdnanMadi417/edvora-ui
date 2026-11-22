// services/uploadService.ts
import Cookies from "js-cookie";
import api from "lib/useApi";

export interface PresignedUpload {
  upload_url: string;
  fields: Record<string, string>;
  file_key: string;
  public_url: string;
  expires_in: number;
}

/**
 * Check if a file is an allowed type for document upload — verified against
 * the real storage endpoint, which enforces no content-type restriction of
 * its own, so this list is the only gate.
 */
export const ALLOWED_FILE_TYPES = {
  mimeTypes: [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/webp",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  extensions: [".pdf", ".png", ".jpg", ".jpeg", ".webp", ".doc", ".docx"],
  label: "PDF, DOC, PNG, JPG, or WebP",
};

function isAllowedFile(file: File): boolean {
  const fileName = file.name.toLowerCase();
  return (
    ALLOWED_FILE_TYPES.mimeTypes.includes(file.type) ||
    ALLOWED_FILE_TYPES.extensions.some((ext) => fileName.endsWith(ext))
  );
}

/**
 * Remove a file from storage using its file_key
 */
async function removeFileFromStorage(file_key: string) {
  try {
    const token = Cookies.get("token");
    if (!token) throw new Error("No token found");

    await api.delete("/storage/file", {
      headers: { Authorization: `Bearer ${token}` },
      data: { file_key },
    });

    console.log(`File ${file_key} removed successfully.`);
  } catch (err) {
    console.error(`Failed to remove file ${file_key}:`, err);
  }
}

/**
 * Get presigned upload URLs for valid files only
 */
export async function getPresignedUploads(
  files: File[],
  folder = "applications-files",
  signal?: AbortSignal,
): Promise<PresignedUpload[]> {
  if (!files || !files.length) return [];

  // Filter invalid files and schedule deletion using file.name
  const invalidFiles = files.filter((f) => !isAllowedFile(f));
  invalidFiles.forEach((f) => {
    console.warn(`Invalid file detected: ${f.name}. Will remove in 6s.`);
    setTimeout(() => removeFileFromStorage(f.name), 6000);
  });

  // Only keep valid files
  const validFiles = files.filter((f) => isAllowedFile(f));
  if (!validFiles.length) {
    throw new Error(`No valid files. Only ${ALLOWED_FILE_TYPES.label} are allowed.`);
  }

  const token = Cookies.get("token");
  if (!token) throw new Error("No token found. Please log in again.");

  const body = {
    files: validFiles.map((f) => ({
      file_name: f.name,
      content_type: f.type || "application/octet-stream",
      folder,
      max_file_size: f.size,
    })),
  };

  try {
    const { data } = await api.post("/storage/presigned-upload-urls", body, {
      signal,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return data.uploads || [];
  } catch (err: any) {
    console.error("Error getting presigned URLs:", err.response?.data || err.message);
    throw err;
  }
}

/**
 * Upload files to DigitalOcean Spaces using presigned URLs
 */
export async function uploadFilesToSpaces(
  files: File[],
  presignedUploads: PresignedUpload[],
  onProgress?: (fileIndex: number, percent: number) => void,
  signal?: AbortSignal,
): Promise<({ public_url: string; file_key: string } | undefined)[]> {
  const results: ({ public_url: string; file_key: string } | undefined)[] = new Array(files.length);

  await Promise.all(
    files.map(async (file, i) => {
      // Skip invalid files and schedule deletion
      if (!isAllowedFile(file)) {
        console.warn(`Invalid file detected: ${file.name}. Will remove in 6s.`);
        setTimeout(() => removeFileFromStorage(file.name), 6000);
        return;
      }

      const presigned = presignedUploads[i];
      const formData = new FormData();
      Object.entries(presigned.fields).forEach(([key, value]) => formData.append(key, value));
      formData.append("file", file);

      await new Promise<void>((resolve, reject) => {
        if (signal?.aborted) {
          reject(new DOMException("Upload cancelled", "AbortError"));
          return;
        }
        const xhr = new XMLHttpRequest();
        const abort = () => xhr.abort();
        const cleanup = () => signal?.removeEventListener("abort", abort);

        if (onProgress) {
          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
              const percent = Math.round((event.loaded / event.total) * 100);
              onProgress(i, percent);
            }
          };
        }

        xhr.onload = () => {
          cleanup();
          if (xhr.status >= 200 && xhr.status < 300) {
            results[i] = { public_url: presigned.public_url, file_key: presigned.file_key };
            onProgress?.(i, 100);
          } else {
            console.error(`Upload failed for ${file.name}: ${xhr.status}`);
            setTimeout(() => removeFileFromStorage(presigned.file_key), 6000);
          }
          resolve();
        };

        xhr.onerror = () => {
          cleanup();
          console.error(`Upload error for ${file.name}`);
          setTimeout(() => removeFileFromStorage(presigned.file_key), 6000);
          resolve();
        };

        xhr.onabort = () => {
          cleanup();
          reject(new DOMException("Upload cancelled", "AbortError"));
        };

        xhr.open("POST", presigned.upload_url);
        signal?.addEventListener("abort", abort, { once: true });
        xhr.send(formData);
      });
    })
  );

  return results;
}
