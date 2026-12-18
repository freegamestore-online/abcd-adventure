import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import type { GameEvents } from "./game";

// The engine needs WebGL/canvas, which jsdom lacks. Replace it with a stub that
// hands the test the event callbacks the real game would call.
let events: GameEvents | undefined;
const destroy = vi.fn();
vi.mock("./game", () => ({
  createGame: (_container: HTMLElement, e: GameEvents) => {
    events = e;
    return { destroy };
  },
}));

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
    events = undefined;
    destroy.mockClear();
  });

  it("opens on the start screen without starting the engine", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: /^play$/i })).toBeTruthy();
    expect(events).toBeUndefined();
  });

  it("plays a full game and shows the result screen", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /^play$/i }));
    expect(events).toBeDefined();
    act(() => {
      for (let i = 0; i < 4; i++) events?.onHit(5, 20, 20);
      events?.onDone();
    });
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByRole("button", { name: /play again/i })).toBeTruthy();
    expect(Number(localStorage.getItem("ABCD Adventure-best"))).toBe(20);
  });

  it("restarts the engine on play again", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /^play$/i }));
    act(() => events?.onDone());
    fireEvent.click(screen.getByRole("button", { name: /play again/i }));
    expect(destroy).toHaveBeenCalledTimes(1);
  });
});
