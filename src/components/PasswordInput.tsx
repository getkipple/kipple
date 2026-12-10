import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { currentLayout, layoutFromKey, type Layout } from "../lib/keyboardHints";
import { T } from "../i18n";
import { Icon } from "./Icon";
import "./PasswordInput.css";

/**
 * A password field with Kipple's own show/hide button inside, on the right (WebView2's built-in
 * reveal button is hidden in App.css, so there is only one). With `hints`, two quiet lines under
 * it: the keyboard layout that types now and a warning while Caps Lock is on, since the field
 * hides what is typed.
 */
export function PasswordInput(props: {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  className?: string;
  autoFocus?: boolean;
  autoComplete?: string;
  placeholder?: string;
  "aria-label"?: string;
  hints?: boolean;
}) {
  const hints = props.hints ?? false;
  const capsId = useId();
  const [caps, setCaps] = useState(false);
  // Shown on request, also after "wrong password": the typed text stays, so it can be checked.
  const [show, setShow] = useState(false);
  const [layout, setLayout] = useState<Layout | null>(null);
  useEffect(() => {
    if (!hints) return;
    let alive = true;
    void currentLayout().then((l) => alive && l && setLayout((cur) => cur ?? l));
    return () => {
      alive = false;
    };
  }, [hints]);
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!hints) return;
    setCaps(e.getModifierState("CapsLock"));
    const l = layoutFromKey(e.key);
    if (l) setLayout(l);
  };
  const W = T.welcome;
  return (
    <>
      <div className={props.className ? `pass ${props.className}` : "pass"}>
        <input
          id={props.id}
          type={show ? "text" : "password"}
          autoComplete={props.autoComplete}
          autoFocus={props.autoFocus}
          placeholder={props.placeholder}
          aria-label={props["aria-label"]}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          onKeyDown={onKey}
          onKeyUp={onKey}
          onBlur={() => setCaps(false)}
          aria-describedby={caps ? capsId : undefined}
        />
        <button
          type="button"
          className="pass-eye"
          aria-label={show ? W.hidePassword : W.showPassword}
          title={show ? W.hidePassword : W.showPassword}
          aria-pressed={show}
          onClick={() => setShow((v) => !v)}
        >
          <Icon name={show ? "eyeOff" : "eye"} size={18} />
        </button>
      </div>
      {hints && (
        <p className="pass-keys">
          {layout && <span>{W.keyboardLayout(layout)}</span>}
          {caps && (
            <span className="pass-caps" id={capsId} role="status">
              {W.capsLock}
            </span>
          )}
        </p>
      )}
    </>
  );
}
