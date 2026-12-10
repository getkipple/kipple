import { useMemo, useRef } from "react";

type BackdropEvent = { target: EventTarget | null; currentTarget: EventTarget | null };

/**
 * Handlers for a dialog's backdrop that close it on a click on the backdrop itself, and only when
 * the press started there too. A click fires on the common ancestor of where the button went down
 * and where it came up, so selecting text in a field and letting go outside the dialog would
 * otherwise "click" the backdrop and close it (#152).
 */
export function backdropHandlers(onClose: () => void) {
  let pressed = false;
  return {
    onPointerDown(e: BackdropEvent) {
      pressed = e.target === e.currentTarget;
    },
    onClick(e: BackdropEvent) {
      const close = pressed && e.target === e.currentTarget;
      pressed = false;
      if (close) onClose();
    },
  };
}

/** backdropHandlers for a component: spread the result on the backdrop element. */
export function useBackdropClose(onClose: () => void) {
  const ref = useRef(onClose);
  ref.current = onClose;
  return useMemo(() => backdropHandlers(() => ref.current()), []);
}
