import { describe, expect, it, vi } from "vitest";
import { backdropHandlers } from "./useBackdropClose";

const backdrop = {} as EventTarget;
const field = {} as EventTarget;
const on = (target: EventTarget) => ({ target, currentTarget: backdrop });

describe("backdropHandlers", () => {
  it("closes when the press and the click are both on the backdrop", () => {
    const close = vi.fn();
    const h = backdropHandlers(close);
    h.onPointerDown(on(backdrop));
    h.onClick(on(backdrop));
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("stays open when the press started inside the dialog and ended outside", () => {
    const close = vi.fn();
    const h = backdropHandlers(close);
    h.onPointerDown(on(field));
    h.onClick(on(backdrop));
    expect(close).not.toHaveBeenCalled();
  });

  it("stays open on clicks inside the dialog", () => {
    const close = vi.fn();
    const h = backdropHandlers(close);
    h.onPointerDown(on(backdrop));
    h.onClick(on(field));
    expect(close).not.toHaveBeenCalled();
  });

  it("stays open on a click without a press first (e.g. from the keyboard)", () => {
    const close = vi.fn();
    const h = backdropHandlers(close);
    h.onClick(on(backdrop));
    expect(close).not.toHaveBeenCalled();
  });

  it("does not let an old press on the backdrop count for a later drag from a field", () => {
    const close = vi.fn();
    const h = backdropHandlers(close);
    h.onPointerDown(on(backdrop));
    h.onClick(on(backdrop));
    h.onPointerDown(on(field));
    h.onClick(on(backdrop));
    expect(close).toHaveBeenCalledTimes(1);
  });
});
