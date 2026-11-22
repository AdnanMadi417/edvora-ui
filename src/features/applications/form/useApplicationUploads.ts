"use client";

import { useEffect, useRef, type Dispatch, type SetStateAction } from "react";
import { getPresignedUploads, uploadFilesToSpaces } from "services/uploadService";
import { parseApiError } from "utils/parseApiError";
import type { DocumentItem, FormDataType } from "features/applications/partner/components/form/utility-functions/types";

type Options = {
  formData: FormDataType;
  setFormData: Dispatch<SetStateAction<FormDataType>>;
  setErrors: Dispatch<SetStateAction<Record<string, string | undefined>>>;
  onDirty: () => void;
};

/** Owns upload attempts by slot, so cancellation and superseded requests cannot
 * overwrite a newer file. Failures retain the File for an explicit retry. */
export function useApplicationUploads({ formData, setFormData, setErrors, onDirty }: Options) {
  const latest = useRef(formData);
  latest.current = formData;
  const attempts = useRef(new Map<string, AbortController>());
  useEffect(() => {
    const active = attempts.current;
    return () => { active.forEach((controller) => controller.abort()); active.clear(); };
  }, []);

  const upload = async (file: File, id: string, restoredPrevious?: DocumentItem["previousUpload"]) => {
    onDirty();
    attempts.current.get(id)?.abort();
    const controller = new AbortController();
    attempts.current.set(id, controller);
    const existing = latest.current.documents.find((doc) => doc.document_type_id === id);
    const previousUpload = restoredPrevious ?? existing?.previousUpload ?? (existing?.file_key ? {
      file_key: existing.file_key, file_url: existing.file_url, name: existing.name, size: existing.size,
    } : undefined);
    const placeholder: DocumentItem = { document_type_id: id, file_url: "", file_key: "", name: file.name, size: `${(file.size / 1024).toFixed(2)} KB`, raw: file, uploading: true, progress: 0, previousUpload };
    setFormData((prev) => ({ ...prev, documents: [...prev.documents.filter((d) => d.document_type_id !== id), placeholder] }));
    const current = () => !controller.signal.aborted && attempts.current.get(id) === controller;
    const update = (patch: Partial<DocumentItem>) => {
      if (!current()) return;
      setFormData((prev) => ({ ...prev, documents: prev.documents.map((d) => d.document_type_id === id ? { ...d, ...patch } : d) }));
    };
    try {
      const presigned = await getPresignedUploads([file], "documents", controller.signal);
      if (!current()) return;
      const [result] = await uploadFilesToSpaces([file], presigned, (_index, progress) => update({ progress }), controller.signal);
      if (!current()) return;
      if (!result) throw new Error(`Couldn't upload ${file.name}. Retry the upload.`);
      update({ uploading: false, progress: 100, file_key: result.file_key, file_url: result.public_url, uploadError: undefined, previousUpload: undefined });
      setErrors((prev) => ({ ...prev, [`documents.${id}`]: undefined, documents: undefined }));
    } catch (error: unknown) {
      if (current()) update({ uploading: false, uploadError: parseApiError(error, `Couldn't upload ${file.name}. Retry the upload.`) });
    } finally {
      if (attempts.current.get(id) === controller) attempts.current.delete(id);
    }
  };

  const cancelUpload = (id: string) => {
    attempts.current.get(id)?.abort();
    attempts.current.delete(id);
    onDirty();
    setFormData((prev) => ({ ...prev, documents: prev.documents.flatMap((doc) => {
      if (doc.document_type_id !== id) return [doc];
      return doc.previousUpload ? [{ document_type_id: id, ...doc.previousUpload, uploading: false }] : [];
    }) }));
    setErrors((prev) => ({ ...prev, [`documents.${id}`]: undefined }));
  };

  const retryUpload = (id: string) => {
    const doc = latest.current.documents.find((item) => item.document_type_id === id);
    if (doc?.raw && doc.uploadError && !doc.uploading) void upload(doc.raw, id);
  };
  return { upload, cancelUpload, retryUpload };
}
