import { act, renderHook, waitFor } from "@testing-library/react";
import { useState } from "react";
import { useApplicationUploads } from "./useApplicationUploads";
import { getPresignedUploads, uploadFilesToSpaces } from "services/uploadService";
import type { FormDataType, DocumentItem } from "features/applications/partner/components/form/utility-functions/types";

jest.mock("services/uploadService", () => ({ getPresignedUploads: jest.fn(), uploadFilesToSpaces: jest.fn() }));
const presign = getPresignedUploads as jest.Mock;
const transfer = uploadFilesToSpaces as jest.Mock;
const file = new File(["sample"], "transcript.pdf", { type: "application/pdf" });
const accepted: DocumentItem = { document_type_id: "transcript", file_key: "accepted-key", file_url: "/accepted.pdf", name: "accepted.pdf" };
function useHarness(documents: DocumentItem[] = []) {
  const [formData, setFormData] = useState({ documents } as FormDataType);
  const [, setErrors] = useState<Record<string, string | undefined>>({});
  const actions = useApplicationUploads({ formData, setFormData, setErrors, onDirty: jest.fn() });
  return { ...actions, formData };
}
beforeEach(() => { jest.resetAllMocks(); presign.mockResolvedValue([{}]); });

it("retains failed files for retry and only replaces an accepted file after success", async () => {
  transfer.mockRejectedValueOnce(new Error("Connection lost")).mockResolvedValueOnce([{ file_key: "new-key", public_url: "/new.pdf" }]);
  const { result } = renderHook(() => useHarness([accepted]));
  await act(async () => result.current.upload(file, "transcript"));
  expect(result.current.formData.documents[0].raw).toBe(file);
  expect(result.current.formData.documents[0]).toMatchObject({ uploading: false, uploadError: expect.any(String), previousUpload: { file_key: "accepted-key" } });
  act(() => result.current.retryUpload("transcript"));
  await waitFor(() => expect(result.current.formData.documents[0].file_key).toBe("new-key"));
  expect(transfer.mock.calls[1][0][0]).toBe(file);
  expect(result.current.formData.documents[0].previousUpload).toBeUndefined();
});

it("aborts a transfer, restores the previous file and ignores a late response", async () => {
  let finish!: (data: unknown) => void;
  transfer.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
  const { result } = renderHook(() => useHarness([accepted]));
  let pending!: Promise<void>;
  act(() => { pending = result.current.upload(file, "transcript"); });
  await waitFor(() => expect(transfer).toHaveBeenCalled());
  const signal: AbortSignal = transfer.mock.calls[0][3];
  act(() => result.current.cancelUpload("transcript"));
  expect(signal.aborted).toBe(true);
  expect(result.current.formData.documents[0]).toMatchObject(accepted);
  await act(async () => { finish([{ file_key: "late", public_url: "/late.pdf" }]); await pending; });
  expect(result.current.formData.documents[0].file_key).toBe("accepted-key");
});

it("cancels a new file without retaining a false uploaded row", async () => {
  presign.mockImplementationOnce((_files, _folder, signal: AbortSignal) => new Promise((_resolve, reject) => {
    signal.addEventListener("abort", () => reject(new DOMException("Cancelled", "AbortError")));
  }));
  const { result } = renderHook(() => useHarness());
  let pending!: Promise<void>;
  act(() => { pending = result.current.upload(file, "transcript"); });
  await act(async () => { result.current.cancelUpload("transcript"); await pending; });
  expect(result.current.formData.documents).toEqual([]);
  expect(transfer).not.toHaveBeenCalled();
});
