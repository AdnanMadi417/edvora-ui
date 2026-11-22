import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import Sidebar from "./Sidebar";

let mockDesktop = false;
jest.mock("hooks/useMediaQuery", () => ({ useMediaQuery: () => mockDesktop }));
jest.mock("hooks/useMe", () => ({ useMe: () => ({ user: { name: "Test admin", role: "admin" } }) }));
jest.mock("features/partners/hooks", () => ({ usePartnerProfile: () => ({ partner: null }) }));
jest.mock("./sidebarState", () => ({ useSidebarCollapsed: () => ({ collapsed: false, toggle: jest.fn(), setCollapsed: jest.fn() }) }));
jest.mock("components/ub/brand/Logo", () => ({ __esModule: true, default: () => <span>Logo</span> }));
jest.mock("components/ub/data/media/PresignedImage", () => ({ __esModule: true, default: ({ fallback }: any) => <span>{fallback}</span> }));

function Harness() {
  const [open, setOpen] = useState(false);
  return <>
    <div data-sidebar-background><button onClick={() => setOpen(true)}>Menu</button><input aria-label="Background search" /></div>
    <Sidebar routes={[{ name: "Home", layout: "/admin", path: "/home" }]} open={open} setOpen={setOpen} />
  </>;
}

afterEach(() => { mockDesktop = false; });

it("makes the closed mobile drawer inert and hides it from assistive technology", () => {
  render(<Harness />);
  const panel = document.getElementById("ub-sidebar")!;
  expect(panel).toHaveAttribute("inert");
  expect(panel).toHaveAttribute("aria-hidden", "true");
  expect(screen.getByRole("button", { name: "Menu" }).parentElement).not.toHaveAttribute("inert");
});

it("focuses and traps the open drawer, then restores focus and background access on Escape", async () => {
  render(<Harness />);
  const menu = screen.getByRole("button", { name: "Menu" });
  menu.focus();
  fireEvent.click(menu);
  const panel = screen.getByRole("dialog", { name: "Main navigation" });
  await waitFor(() => expect(screen.getByRole("button", { name: "Close navigation menu" })).toHaveFocus());
  expect(panel).not.toHaveAttribute("inert");
  expect(menu.parentElement).toHaveAttribute("inert");
  expect(document.body.style.overflow).toBe("hidden");
  screen.getByRole("link", { name: /Test admin/ }).focus();
  fireEvent.keyDown(document, { key: "Tab" });
  expect(panel.contains(document.activeElement)).toBe(true);
  expect(screen.getAllByRole("link", { name: "Unibexs home" })[0]).toHaveFocus();
  fireEvent.keyDown(document, { key: "Escape" });
  await waitFor(() => expect(menu).toHaveFocus());
  expect(menu.parentElement).not.toHaveAttribute("inert");
  expect(panel).toHaveAttribute("inert");
  expect(document.body.style.overflow).toBe("");
});

it("keeps desktop navigation available without locking the page", () => {
  mockDesktop = true;
  render(<Harness />);
  const panel = screen.getByRole("navigation", { name: "Main navigation" });
  expect(panel).not.toHaveAttribute("inert");
  expect(panel).not.toHaveAttribute("aria-hidden");
  expect(document.body.style.overflow).toBe("");
});
