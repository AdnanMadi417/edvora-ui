import { uploadFilesToSpaces } from "./uploadService";

const file = new File(["test"], "transcript.pdf", { type: "application/pdf" });
const signed = { upload_url: "https://example.com/upload", fields: {}, file_key: "new-key", public_url: "/new.pdf", expires_in: 300 };

it("aborts the actual transfer and rejects with AbortError", async () => {
  const abort = jest.fn();
  const xhr = { upload: {}, open: jest.fn(), send: jest.fn(), abort, onabort: null as (() => void) | null };
  abort.mockImplementation(() => xhr.onabort?.());
  const mock = jest.spyOn(global, "XMLHttpRequest").mockImplementation(() => xhr as unknown as XMLHttpRequest);
  try {
    const controller = new AbortController();
    const transfer = uploadFilesToSpaces([file], [signed], undefined, controller.signal);
    controller.abort();
    await expect(transfer).rejects.toMatchObject({ name: "AbortError" });
    expect(abort).toHaveBeenCalledTimes(1);
  } finally { mock.mockRestore(); }
});

it("does not start a transfer when cancellation already happened", async () => {
  const controller = new AbortController();
  controller.abort();
  const mock = jest.spyOn(global, "XMLHttpRequest");
  try {
    await expect(uploadFilesToSpaces([file], [signed], undefined, controller.signal)).rejects.toMatchObject({ name: "AbortError" });
    expect(mock).not.toHaveBeenCalled();
  } finally { mock.mockRestore(); }
});
