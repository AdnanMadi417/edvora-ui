import { fireEvent, render, screen } from "@testing-library/react";
import DocumentChecklist from "./DocumentChecklist";
import type { DocumentItem } from "features/applications/model/applicationView";

const transcript: DocumentItem = {
  id: "transcript", name: "Academic Transcript", state: "needs-replacing", group: "application",
  uploadedAt: null, reason: "Upload a certified copy.", fileKey: "transcript.pdf", fileUrl: null,
};

it("opens the eligible rejected document from its row", () => {
  const replace = jest.fn();
  render(<DocumentChecklist documents={[transcript]} onReplace={replace} canReplace={() => true} />);
  fireEvent.click(screen.getByRole("button", { name: "Replace file" }));
  expect(replace).toHaveBeenCalledWith(transcript);
});

it.each([
  { readOnly: true, allowed: true, replaceable: true },
  { readOnly: false, allowed: false, replaceable: true },
  { readOnly: false, allowed: true, replaceable: false },
])("does not offer a replacement when access is restricted: %j", ({ readOnly, allowed, replaceable }) => {
  render(<DocumentChecklist documents={[{ ...transcript, replaceable }]} onReplace={jest.fn()} canReplace={() => allowed} readOnly={readOnly} />);
  expect(screen.queryByRole("button", { name: "Replace file" })).not.toBeInTheDocument();
});
