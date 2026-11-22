import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  FileUpload,
  validateFile,
} from "components/ub/forms/uploads/FileUpload";

const makeFile = (name: string, sizeMb: number, type: string) => {
  const file = new File(["x"], name, { type });
  Object.defineProperty(file, "size", { value: sizeMb * 1024 * 1024 });
  return file;
};

describe("FileUpload", () => {
  it("rejects files over the limit with a message that says how to fix it", () => {
    const onSelect = jest.fn();
    const onError = jest.fn();
    const { container } = render(
      <FileUpload
        label="Passport"
        accept={[".pdf"]}
        maxSizeMb={10}
        files={[]}
        onSelect={onSelect}
        onError={onError}
      />
    );
    const input = container.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    fireEvent.change(input, {
      target: {
        files: [makeFile("passport-nur-aisyah.pdf", 12, "application/pdf")],
      },
    });

    expect(
      screen.getByText("This file is over 10 MB. Upload a PDF under 10 MB.")
    ).toBeInTheDocument();
    expect(onError).toHaveBeenLastCalledWith(
      "This file is over 10 MB. Upload a PDF under 10 MB."
    );
    expect(onSelect).not.toHaveBeenCalled();

    fireEvent.change(input, {
      target: {
        files: [makeFile("passport-nur-aisyah.pdf", 2, "application/pdf")],
      },
    });
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(/over 10 MB/)).not.toBeInTheDocument();
  });

  it("names the allowed types when the type is wrong", () => {
    expect(
      validateFile(makeFile("offer.docx", 1, ""), {
        accept: [".pdf", ".jpg", ".png"],
      })
    ).toBe("This file type isn't supported. Upload a PDF, JPG or PNG.");
    expect(
      validateFile(makeFile("offer.png", 11, "image/png"), {
        accept: [".pdf", ".png"],
      })
    ).toBe("This file is over 10 MB. Upload a file under 10 MB.");
  });

  it("renders row states from props", () => {
    render(
      <FileUpload
        label="Supporting documents"
        multiple
        files={[
          {
            id: "a",
            name: "transcript.pdf",
            status: "uploading",
            progress: 40,
          },
          {
            id: "b",
            name: "passport.pdf",
            status: "verified",
            size: 2_400_000,
          },
          {
            id: "c",
            name: "photo.jpg",
            status: "needs-replacing",
            reason: "The photo is blurry. Upload a sharper scan.",
          },
        ]}
        onSelect={() => {}}
      />
    );
    expect(
      screen.getByRole("progressbar", { name: "Uploading transcript.pdf" })
    ).toHaveAttribute("aria-valuenow", "40");
    expect(screen.getByText("Verified")).toBeInTheDocument();
    expect(screen.getByText("Needs replacing")).toBeInTheDocument();
    expect(
      screen.getByText("The photo is blurry. Upload a sharper scan.")
    ).toBeInTheDocument();
  });
});

describe("on every device", () => {
  it("offers MIME types with the extensions, so phones show the camera and photo library", () => {
    const { container } = render(<FileUpload label="Passport" accept={[".pdf", ".jpg", ".png"]} files={[]} onSelect={jest.fn()} />);
    expect(container.querySelector("input[type=file]")).toHaveAttribute("accept", ".pdf,application/pdf,.jpg,image/jpeg,.png,image/png");
  });

  it("has words for touch screens, where nothing can be dragged", () => {
    render(<FileUpload label="Passport" files={[]} onSelect={jest.fn()} />);
    expect(screen.getByText("Choose a file")).toHaveClass("hidden");
    expect(screen.getByText(/Drag a file here or/).className).toMatch(/pointer:coarse\)\]:hidden/);
  });

  it("stops a file dropped beside the zone from opening in the browser", () => {
    const { unmount } = render(<FileUpload label="Passport" files={[]} onSelect={jest.fn()} />);
    const drop = new Event("drop", { cancelable: true }) as DragEvent;
    Object.defineProperty(drop, "dataTransfer", { value: { types: ["Files"] } });
    window.dispatchEvent(drop);
    expect(drop.defaultPrevented).toBe(true);
    unmount();
    const later = new Event("drop", { cancelable: true }) as DragEvent;
    Object.defineProperty(later, "dataTransfer", { value: { types: ["Files"] } });
    window.dispatchEvent(later);
    expect(later.defaultPrevented).toBe(false);
  });
});

it("retains failed-file context and offers retry without choosing a file again", () => {
  const retry = jest.fn();
  render(<FileUpload label="Transcript" files={[{ id: "transcript", name: "scan.pdf", status: "failed", reason: "Connection lost. Retry the upload." }]} onSelect={jest.fn()} onRetry={retry} />);
  expect(screen.getByText("scan.pdf")).toBeInTheDocument();
  expect(screen.getByText("Upload failed")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Retry upload" }));
  expect(retry).toHaveBeenCalledWith("transcript");
});

it("only advertises cancellation when a real cancellation handler is available", () => {
  const cancel = jest.fn();
  const props = { label: "Transcript", files: [{ id: "transcript", name: "scan.pdf", status: "uploading" as const }], onSelect: jest.fn(), onRemove: jest.fn() };
  const { rerender } = render(<FileUpload {...props} />);
  expect(screen.queryByRole("button", { name: /Cancel upload/ })).not.toBeInTheDocument();
  rerender(<FileUpload {...props} onCancel={cancel} />);
  fireEvent.click(screen.getByRole("button", { name: "Cancel upload of scan.pdf" }));
  expect(cancel).toHaveBeenCalledWith("transcript");
});
