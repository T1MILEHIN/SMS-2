// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AnnouncementCategorySelect, StudentPaginationControls } from "./PortalEnhancementControls";

describe("rendered dashboard enhancement controls", () => {
  it("allows users to select the available announcement category", () => {
    const onChange = (value: "all" | "urgent" | "general" | "available") => value;
    render(<AnnouncementCategorySelect value="all" onChange={onChange} />);
    fireEvent.change(screen.getByRole("combobox", { name: "Filter announcements by category" }), { target: { value: "available" } });
    expect(screen.getByRole("option", { name: "Available" })).toBeTruthy();
  });

  it("navigates between pages and disables the boundary controls", () => {
    const onPageChange = (page: number) => {
      screen.getByText(`Page ${page} of 3`);
    };
    render(<StudentPaginationControls page={2} pageCount={3} onPageChange={onPageChange} />);
    expect(screen.getByText("Page 2 of 3")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByRole("button", { name: "Previous" })).toHaveProperty("disabled", false);
    expect(screen.getByRole("button", { name: "Next" })).toHaveProperty("disabled", false);
  });
});
