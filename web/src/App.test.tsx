import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows all 26 letters on the A-Z grid", () => {
    render(<App />);
    expect(screen.getByRole("grid", { name: "A to Z letters" })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /^[A-Z] for / })).toHaveLength(26);
  });

  it("opens a letter card and can close it", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "A for Adelaide" }));
    expect(screen.getAllByText("Aa")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Hear it again" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /close/i }));
    expect(screen.queryByRole("button", { name: "Hear it again" })).toBeNull();
  });

  it("switches to quiz mode and shows next and previous controls", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Quiz Mode" }));
    expect(screen.getByText("Which letter starts this picture?")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Previous" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
  });
});
