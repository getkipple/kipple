import { Fragment } from "react";
import { LANGS, type Lang } from "../i18n";

/**
 * "English · Русский" on the start screen, before Settings can be reached. Each name is written in its
 * own language, so it is found by someone who can't read the current one. Both stay buttons (the current
 * one muted and inert), so keyboard focus stays on the pressed one after the switch.
 */
export function LangSwitch(props: { current: Lang; label: string; onPick: (l: Lang) => void }) {
  return (
    <span role="group" aria-label={props.label} className="lang-switch">
      {LANGS.map((l, i) => (
        <Fragment key={l.key}>
          {i > 0 && <span aria-hidden="true">·</span>}
          <button
            className="link-btn"
            aria-current={l.key === props.current || undefined}
            lang={l.key}
            onClick={() => l.key !== props.current && props.onPick(l.key)}
          >
            {l.name}
          </button>
        </Fragment>
      ))}
    </span>
  );
}
