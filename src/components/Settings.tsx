import { useEffect, useRef, useState } from "react";
import { platform } from "@platform";
import type { Settings } from "../lib/store";
import { FEATURES } from "../lib/features";
import { AI_MODELS, aiModelOf, builtinUsage, costEstimate } from "../lib/ai";
import { getInstallId } from "../lib/secrets";
import { pingPreview, telemetryEndpoint, telemetrySupported } from "../lib/telemetry";
import { setThemePref, THEME_ICONS, THEME_LABELS, THEME_PREFS, useThemePref } from "../lib/theme";
import { Icon } from "./Icon";
import { Select } from "./Select";
import { AiConsentDialog } from "./AiConsent";
import { cleanRules, topicName, type TopicRules } from "../lib/library";
import { Done, HoldToConfirm, Switch } from "./Motion";
import "./Settings.css";
import { LANGS, T, lang, systemLang, type LangPref } from "../i18n";
import { donateServices, SUPPORT_LINKS, type DonateService } from "../lib/support";
import { telegramErrorText } from "../lib/telegram";
import { REPLY_CLEANUPS, type ReplyCleanup } from "../lib/tgReplies";
import type { TelegramApi, TelegramStatus } from "../platform/types";
import { useEscape } from "./useEscape";
import supportMascot from "../assets/support-mascot.webp";
import { useBackdropClose } from "./useBackdropClose";
import { PasswordInput } from "./PasswordInput";
import { settingsSections, type SettingsSection } from "./settingsSections";

export function SettingsDialog(props: {
  settings: Settings;
  /** Topic rules as they are now; removing one saves at once, apart from the dialog's Save. */
  rules: TopicRules;
  onRemoveRule: (kind: "channel" | "site", key: string) => void;
  hasKey: boolean;
  version: string;
  onSave: (s: Settings, apiKey: string | null) => void;
  /** Number of already tagged cards a re-tag would send again. */
  retagCount: number;
  onRetag: (s: Settings, apiKey: string | null) => void;
  onWipe: () => void;
  /** Deletes the user's own key, so AI goes back to the built-in one. */
  onForgetKey: () => void;
  onClose: () => void;
}) {
  useEscape(props.onClose);
  const backdrop = useBackdropClose(props.onClose);
  const [s, setS] = useState(props.settings);
  const [key, setKey] = useState("");
  /** Ticking AI on without an earlier consent first shows the consent dialog. */
  const [asking, setAsking] = useState(false);
  const [showPing, setShowPing] = useState(false);
  const [section, setSection] = useState<SettingsSection>("appearance");
  /** Phones show the list of sections first; this is true once one is opened. Wider screens show both. */
  const [opened, setOpened] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<Partial<Record<SettingsSection, HTMLDivElement | null>>>({});
  /**
   * On phones the list and the section replace each other, so focus would fall to the page:
   * opening a section moves it to the section, Back moves it to the section's item in the list.
   */
  const [focusTo, setFocusTo] = useState<"panel" | "tab" | null>(null);
  const theme = useThemePref();
  const L = T.settings;
  const systemName = LANGS.find((l) => l.key === systemLang())?.name ?? "";
  // How much of today's built-in allowance is used; only asked when AI is on and there is no own key
  // (in no-AI mode the app doesn't send anything to the Kipple server for AI).
  const [used, setUsed] = useState<number | null>(null);
  const aiOn = FEATURES.ai && props.settings.aiEnabled && !!props.settings.aiConsentAt;
  useEffect(() => {
    if (props.hasKey || !aiOn) return;
    let live = true;
    void getInstallId()
      .then(builtinUsage)
      .then((u) => live && setUsed(u));
    return () => {
      live = false;
    };
  }, [props.hasKey, aiOn]);

  const model = aiModelOf(s.aiModel);

  const rules = cleanRules(props.rules);
  const ruleRows = [
    ...Object.entries(rules.channels).map(([key, topic]) => ({ field: "channels" as const, key, topic, label: T.rules.channel(key) })),
    ...Object.entries(rules.sites).map(([key, topic]) => ({ field: "sites" as const, key, topic, label: T.rules.site(key) })),
  ];

  const sections = settingsSections({ telegram: !!platform.telegram, ai: FEATURES.ai, links: platform.canFetchLinks, stats: telemetrySupported() });
  const SECTION: Record<SettingsSection, { name: string; icon: string }> = {
    appearance: { name: L.secAppearance, icon: "sun" },
    telegram: { name: L.secTelegram, icon: "send" },
    topics: { name: T.rules.title, icon: "hash" },
    data: { name: L.secData, icon: "folder" },
    privacy: { name: L.secPrivacy, icon: "eye" },
    support: { name: L.secSupport, icon: "heart" },
  };
  const current = sections.includes(section) ? section : sections[0];

  useEffect(() => {
    if (!focusTo) return;
    setFocusTo(null);
    if (!window.matchMedia(PHONE).matches) return;
    if (focusTo === "panel") panels.current[current]?.focus();
    else tabs.current[sections.indexOf(current)]?.focus();
  }, [focusTo]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Up and down arrows move between sections, the way a vertical tab list does. */
  function onNavKey(e: React.KeyboardEvent) {
    const last = sections.length - 1;
    const at = sections.indexOf(current);
    const i = ({ ArrowDown: Math.min(last, at + 1), ArrowUp: Math.max(0, at - 1), Home: 0, End: last } as Record<string, number>)[e.key];
    if (i === undefined) return;
    e.preventDefault();
    setSection(sections[i]);
    tabs.current[i]?.focus();
  }

  return (
    <>
    <div className="modal-backdrop" {...backdrop}>
      <div className={`modal settings s2${opened ? " s2-open" : ""}`} role="dialog" aria-modal="true" aria-labelledby="s2-title" onClick={(e) => e.stopPropagation()}>
        <header className="s2-head">
          <button className="s2-back" onClick={() => (setOpened(false), setFocusTo("tab"))} aria-label={L.back}>
            <Icon name="left" size={18} />
          </button>
          <span className="s2-head-icon">
            <Icon name="settings" size={18} />
          </span>
          <div>
            <h2 id="s2-title">{L.title}</h2>
            <p>{platform.kind === "web" ? L.subtitleWeb : L.subtitle}</p>
          </div>
          <button className="close" onClick={props.onClose} aria-label={T.common.close}>
            <Icon name="close" size={16} />
          </button>
        </header>

        <div className="s2-main">
          <nav className="s2-nav">
            <div role="tablist" aria-orientation="vertical" aria-label={L.sections} onKeyDown={onNavKey}>
              {sections.map((id, i) => (
                <button
                  key={id}
                  ref={(el) => void (tabs.current[i] = el)}
                  id={`s2-tab-${id}`}
                  role="tab"
                  aria-selected={id === current}
                  aria-controls={`s2-panel-${id}`}
                  tabIndex={id === current ? 0 : -1}
                  className={id === current ? "on" : ""}
                  onClick={() => (setSection(id), setOpened(true), setFocusTo("panel"))}
                >
                  <Icon name={SECTION[id].icon} size={16} />
                  <span>{SECTION[id].name}</span>
                  <Icon name="right" size={14} className="s2-nav-chev" />
                </button>
              ))}
            </div>
            {props.version && (
              <div className="s2-nav-foot">
                <span className="s2-version">{L.version(props.version)}</span>
              </div>
            )}
          </nav>

          <div className="s2-body">
            {(
              <Panel id="appearance" current={current} name={SECTION.appearance.name} focusRef={panels}>
          <div className="s2-panel">
            <div className="s2-row">
              <div className="s2-text">
                <b id="theme-label">{T.theme.label}</b>
              </div>
              <div className="segmented labeled" role="radiogroup" aria-labelledby="theme-label">
                {THEME_PREFS.map((t) => (
                  <button key={t} role="radio" aria-checked={theme === t} className={theme === t ? "on" : ""} onClick={() => setThemePref(t)}>
                    <Icon name={THEME_ICONS[t]} size={14} /> {THEME_LABELS[t]}
                  </button>
                ))}
              </div>
            </div>
            <div className="s2-row">
              <div className="s2-text">
                <b id="s2-lang-label">{L.language}</b>
              </div>
              <Select<LangPref>
                labelledBy="s2-lang-label"
                value={s.language}
                options={[{ value: "auto", label: L.languageAuto(systemName) }, ...LANGS.map((l) => ({ value: l.key as LangPref, label: l.name }))]}
                onChange={(v) => setS({ ...s, language: v })}
              />
            </div>
          </div>
              </Panel>
            )}

            {platform.telegram && (
              <Panel id="telegram" current={current} name={SECTION.telegram.name} focusRef={panels}>
              <>
              <div className="s2-panel">
                <div className="s2-row">
                  <div className="s2-text">
                    <b id="s2-replies-label">{L.replyCleanupTitle}</b>
                    <small>{L.replyCleanupDesc}</small>
                  </div>
                  <Select<ReplyCleanup>
                    labelledBy="s2-replies-label"
                    value={s.replyCleanup}
                    options={REPLY_CLEANUPS.map((v) => ({ value: v, label: L.replyCleanup[v] }))}
                    onChange={(v) => setS({ ...s, replyCleanup: v })}
                  />
                </div>
              </div>
            <details className="s2-advanced">
              <summary>
                <Icon name="right" size={14} className="s2-chev" />
                <b>{L.advanced}</b>
                <small>{L.advancedHint}</small>
              </summary>
              <TelegramKey tg={platform.telegram} />
            </details>
              </>
              </Panel>
            )}

            {(
              <Panel id="topics" current={current} name={SECTION.topics.name} focusRef={panels}>
          <div className="s2-panel">
            <div className="s2-row">
              <div className="s2-text">
                <small>{T.rules.desc}</small>
              </div>
            </div>
            {ruleRows.length === 0 && (
              <div className="s2-row">
                <small className="s2-note">{T.rules.empty}</small>
              </div>
            )}
            {ruleRows.map((r) => (
              <div key={`${r.field}:${r.key}`} className="s2-row s2-icon-row">
                <Icon name={r.field === "channels" ? "send" : "link"} size={16} />
                <div className="s2-text">
                  <b>{r.label}</b>
                  <small>→ {topicName(r.topic)}</small>
                </div>
                <button className="icon-btn" aria-label={T.rules.remove(r.label)} title={T.rules.remove(r.label)} onClick={() => props.onRemoveRule(r.field === "channels" ? "channel" : "site", r.key)}>
                  <Icon name="close" size={14} />
                </button>
              </div>
            ))}
          </div>
              </Panel>
            )}

            {(
              <Panel id="data" current={current} name={SECTION.data.name} focusRef={panels}>
          <div className="s2-panel">
            <div className="s2-row s2-icon-row">
              <Icon name="folder" size={16} />
              <div className="s2-text">
                <b>{L.dataLibrary}</b>
                {platform.kind === "web" ? <small>{L.dataWhereWeb}</small> : <code>%APPDATA%\io.getkipple.app</code>}
              </div>
            </div>
            <div className="s2-row s2-icon-row">
              <Icon name="photo" size={16} />
              <div className="s2-text">
                <b>{L.dataMedia}</b>
                <small>{L.dataMediaDesc}</small>
              </div>
            </div>
            {platform.telegram && <BackupRow tg={platform.telegram} />}
            <div className="s2-row s2-icon-row danger">
              <Icon name="trash" size={16} />
              <div className="s2-text">
                <b>{L.wipe}</b>
                <small>{L.wipeDesc}</small>
              </div>
              <HoldToConfirm doneLabel={L.wipeDone} onHold={props.onWipe}>
                {L.wipeHold}
              </HoldToConfirm>
            </div>
          </div>
              </Panel>
            )}

            {sections.includes("privacy") && (
              <Panel id="privacy" current={current} name={SECTION.privacy.name} focusRef={panels}>
              <div className="s2-panel">
                {FEATURES.ai && (
                  <>
            <div className="s2-row">
              <div className="s2-text">
                <b>{L.aiTitle}</b>
                <small>{s.aiEnabled ? L.aiDesc : L.aiOff}</small>
              </div>
              <Switch
                label={L.aiTitle}
                checked={s.aiEnabled}
                onChange={(on) =>
                  on
                    ? s.aiConsentAt
                      ? setS({ ...s, aiEnabled: true })
                      : setAsking(true)
                    : // Turning AI off also takes back the consent, so turning it on again asks again.
                      setS({ ...s, aiEnabled: false, aiImages: false, aiConsentAt: undefined, aiAsked: true })
                }
              />
            </div>
            {s.aiEnabled && (
              <>
                <fieldset className="s2-row s2-choice">
                  <legend>{L.aiLanguage}</legend>
                  <label className="check">
                    <input type="radio" name="ai-lang" checked={s.aiLanguage === "ui"} onChange={() => setS({ ...s, aiLanguage: "ui" })} />
                    {L.aiLanguageUi}
                  </label>
                  <label className="check">
                    <input type="radio" name="ai-lang" checked={s.aiLanguage === "source"} onChange={() => setS({ ...s, aiLanguage: "source" })} />
                    {L.aiLanguageSource}
                  </label>
                  {s.aiLanguage !== props.settings.aiLanguage && <p className="hint">{L.aiLanguageNote}</p>}
                </fieldset>
                <fieldset className="s2-row s2-choice">
                  <legend>{L.aiModel}</legend>
                  {AI_MODELS.map((m) => (
                    <label key={m} className="check">
                      <input type="radio" name="ai-model" checked={model === m} onChange={() => setS({ ...s, aiModel: m })} />
                      <span>
                        <b>{L.aiModels[m].name}</b> · {L.aiModels[m].hint}
                      </span>
                    </label>
                  ))}
                  {model !== aiModelOf(props.settings.aiModel) && <p className="hint">{L.aiModelNote}</p>}
                  {props.retagCount > 0 && (
                    <div>
                      <button
                        className="secondary small"
                        onClick={() => {
                          if (confirm(L.retagConfirm(props.retagCount, L.aiModels[model].name, costEstimate(props.retagCount, model)))) props.onRetag(s, key.trim() || null);
                        }}
                      >
                        {L.retag}
                      </button>
                    </div>
                  )}
                </fieldset>
                <div className="s2-row">
                  <div className="s2-text">
                    <b>{L.aiImagesTitle}</b>
                    <small>{L.aiImages}</small>
                  </div>
                  <Switch label={L.aiImagesTitle} checked={s.aiImages} onChange={(on) => setS({ ...s, aiImages: on })} />
                </div>
              </>
            )}
            <div className="s2-row s2-key">
              <div className="s2-text">
                <b>
                  {L.apiKey} {props.hasKey && <Done label={L.keySaved} />}
                </b>
                <small>{L.ownKeyWhy}</small>
              </div>
              <div className="s2-key-input">
                <Icon name="lock" size={14} />
                <PasswordInput aria-label={L.apiKey} autoComplete="off" placeholder={props.hasKey ? L.keyKeep : "sk-ant-..."} value={key} onChange={setKey} />
                {props.hasKey && (
                  <button className="secondary small" onClick={() => confirm(L.forgetKeyConfirm) && props.onForgetKey()}>
                    {L.forgetKey}
                  </button>
                )}
              </div>
              <small className="s2-note">
                {platform.kind === "web" ? L.keyWhereWeb : L.keyWhereDesktop} {L.keyGet}{" "}
                <a href="#" onClick={(e) => (e.preventDefault(), platform.openUrl("https://console.anthropic.com/settings/keys"))}>
                  console.anthropic.com
                </a>
                {L.keyCost}
              </small>
            </div>
            {s.aiEnabled && (
              <div className="s2-row s2-foot">
                <Icon name="sparkle" size={15} />
                <span>
                  {L.aiModelLine(L.aiModels[model].name, L.aiModels[model].hint)}
                  {". "}
                  {props.hasKey ? L.aiViaOwnKey : L.aiViaBuiltin}
                  {!props.hasKey && used !== null && <> {L.builtinUsed(Math.round(used * 100))}</>}
                </span>
              </div>
            )}
                  </>
                )}
                {platform.canFetchLinks && (
                <div className="s2-row">
                  <div className="s2-text">
                    <b>{L.fetchLinksTitle}</b>
                    <small>
                      {L.fetchLinksDesc}
                      {platform.kind === "web" ? L.fetchLinksWeb : ""}
                    </small>
                  </div>
                  <Switch label={L.fetchLinksTitle} checked={s.fetchLinks} onChange={(on) => setS({ ...s, fetchLinks: on })} />
                </div>
                )}
                {telemetrySupported() && (
                  <>
                <div className="s2-row">
                  <div className="s2-text">
                    <b>{L.statsTitle}</b>
                    <small>{L.statsDesc}</small>
                  </div>
                  <Switch label={L.statsTitle} checked={s.telemetry} onChange={(on) => setS({ ...s, telemetry: on })} />
                </div>
                <div className="s2-row s2-stats">
                  <button className="link-btn" onClick={() => setShowPing(!showPing)}>
                    {showPing ? L.statsHide : L.statsShow}
                  </button>
                  {showPing && (
                    <pre className="s2-ping">
                      {`POST ${telemetryEndpoint()}\n`}
                      {JSON.stringify({ ...pingPreview(), v: props.version }, null, 2)}
                    </pre>
                  )}
                </div>
                  </>
                )}
              </div>
              </Panel>
            )}

            <Panel id="support" current={current} name={SECTION.support.name} focusRef={panels}>
              <SupportPanel />
            </Panel>
          </div>
        </div>

        <footer className="s2-buttons">
          <span className="spacer" />
          <button onClick={props.onClose} className="secondary">
            {T.common.cancel}
          </button>
          <button onClick={() => props.onSave(s, key.trim() || null)}>{T.common.save}</button>
        </footer>
      </div>
    </div>
    {asking && (
      <AiConsentDialog
        hasKey={props.hasKey}
        onAllow={() => (setS({ ...s, aiEnabled: true, aiConsentAt: new Date().toISOString(), aiAsked: true }), setAsking(false))}
        onDecline={() => (setS({ ...s, aiAsked: true }), setAsking(false))}
      />
    )}
    </>
  );
}

/** Same width as the phone rules in Settings.css. */
const PHONE = "(max-width: 640px)";

/** Opens an outbound link in the system browser; a middle click would open it inside the app window instead. */
function Out(props: { href: string; className?: string; onFail: (href: string) => void; children: React.ReactNode }) {
  return (
    <a
      className={props.className}
      href={props.href}
      onClick={(e) => {
        e.preventDefault();
        platform.openUrl(props.href).catch((err) => {
          console.warn("support link", err);
          props.onFail(props.href);
        });
      }}
      onAuxClick={(e) => e.preventDefault()}
    >
      {props.children}
    </a>
  );
}

function Mark(props: { mark: DonateService["mark"] }) {
  return (
    <svg viewBox={props.mark.viewBox} width={18} height={18} aria-hidden="true" style={{ color: props.mark.color }}>
      <path fill="currentColor" d={props.mark.d} />
    </svg>
  );
}

/** Settings → Support: thanks, the donation buttons, and free ways to help. */
function SupportPanel() {
  const G = T.settings.give;
  const l = lang();
  const [copied, setCopied] = useState(false);
  /** What went wrong last, with the address to copy by hand; cleared after a while. */
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 8000);
    return () => clearTimeout(t);
  }, [note]);
  const fail = (href: string) => setNote(G.openFailed(href.replace(/^mailto:/, "")));
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(SUPPORT_LINKS.site);
      setCopied(true);
      setNote(null);
    } catch (err) {
      console.warn("copy site link", err);
      setNote(G.copyFailed(SUPPORT_LINKS.site));
    }
  }
  const cards = [
    { icon: "send", title: G.tgTitle, action: <Out onFail={fail} href={SUPPORT_LINKS.telegram} className="s2-action">{G.tgAction} <Icon name="external" size={12} /></Out> },
    {
      icon: "copy",
      title: G.shareTitle,
      action: (
        <button type="button" className="link-btn s2-action" onClick={copyLink}>
          {copied ? G.copied : G.shareAction}
        </button>
      ),
    },
    { icon: "star", title: G.starTitle, action: <Out onFail={fail} href={SUPPORT_LINKS.github} className="s2-action">{G.starAction} <Icon name="external" size={12} /></Out> },
  ];
  return (
    <div className="s2-give">
      <div className="s2-thanks">
        <div>
          <b>{G.thanksTitle}</b>
          <p>{G.thanksText}</p>
        </div>
        <img src={supportMascot} alt="" width={96} height={96} />
      </div>
      <div className="s2-panel">
        <div className="s2-row s2-icon-row">
          <Icon name="heart" size={16} />
          <div className="s2-text">
            <b>{G.moneyTitle}</b>
          </div>
          <div className="s2-donate">
            {donateServices(l).map((d) => (
              <Out key={d.id} onFail={fail} href={d.url} className="s2-donate-btn">
                <Mark mark={d.mark} />
                <span>{d.id === "kofi" ? G.kofi : G.tribute}</span>
              </Out>
            ))}
          </div>
        </div>
        {cards.map((c) => (
          <div key={c.icon} className="s2-row s2-icon-row">
            <Icon name={c.icon} size={16} />
            <div className="s2-text">
              <b>{c.title}</b>
            </div>
            {c.action}
          </div>
        ))}
        <div className="s2-row s2-icon-row">
          <Icon name="bulb" size={16} />
          <div className="s2-text">
            <b>{G.bug}</b>
          </div>
          <Out onFail={fail} href={SUPPORT_LINKS.mail} className="s2-action">{G.bugAction}</Out>
        </div>
      </div>
      {/* Always there, so screen readers hear what changes in it. */}
      <p className={`s2-note${note ? "" : " s2-quiet"}`} role="status">
        {note ?? (copied ? G.copied : "")}
      </p>
    </div>
  );
}

type PanelRefs = React.MutableRefObject<Partial<Record<SettingsSection, HTMLDivElement | null>>>;

/**
 * One section's rows. Every section stays mounted and the others are only hidden, so a half-typed
 * Telegram key, its error and an open "Advanced" survive switching sections.
 */
function Panel(props: { id: SettingsSection; current: SettingsSection; name: string; focusRef: PanelRefs; children: React.ReactNode }) {
  return (
    <div
      ref={(el) => void (props.focusRef.current[props.id] = el)}
      className="s2-section"
      role="tabpanel"
      id={`s2-panel-${props.id}`}
      aria-labelledby={`s2-tab-${props.id}`}
      tabIndex={-1}
      hidden={props.id !== props.current}
    >
      <h3 className="s2-sec">{props.name}</h3>
      {props.children}
    </div>
  );
}

/**
 * The user's own api_id / api_hash from my.telegram.org. The app normally ships with its own key,
 * so this is only for when that one stops working (or for builds without it). Saved on its own,
 * straight into the OS credential store, separately from the dialog's Save button.
 */
function TelegramKey(props: { tg: TelegramApi }) {
  const { tg } = props;
  const L = T.settings;
  const [status, setStatus] = useState<TelegramStatus | null>(null);
  const [apiId, setApiId] = useState("");
  const [apiHash, setApiHash] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = () => tg.status().then(setStatus, () => undefined);
  useEffect(() => {
    void refresh();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function run(fn: () => Promise<void>, done: string | null) {
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      await fn();
      setNote(done);
      await refresh();
    } catch (e) {
      setError(telegramErrorText(e));
    } finally {
      setBusy(false);
    }
  }

  const noBuiltIn = status !== null && !status.builtInApi;

  return (
    <form
      className="tg-api"
      onSubmit={(e) => {
        e.preventDefault();
        void run(async () => (await tg.setApi(apiId, apiHash), setApiId(""), setApiHash("")), L.tgApiSaved);
      }}
    >
      <span className="s2-tg-title">
        <b>{L.tgApi}</b> {status?.customApi && <Done label={L.tgApiCustom} />}
      </span>
      <p className="hint">
        {noBuiltIn ? L.tgApiWhyNoBuiltIn : L.tgApiWhy} {L.tgApiHow1}
        <a href="#" onClick={(e) => (e.preventDefault(), platform.openUrl("https://my.telegram.org/apps"))}>
          my.telegram.org
        </a>
        {L.tgApiHow2}
      </p>
      <div className="row">
        <label>
          api_id
          <input inputMode="numeric" value={apiId} onChange={(e) => setApiId(e.target.value)} placeholder="1234567" />
        </label>
        <label>
          api_hash
          <input value={apiHash} onChange={(e) => setApiHash(e.target.value)} placeholder={L.tgApiHashPlaceholder} />
        </label>
      </div>
      <div className="dialog-buttons">
        {status?.customApi && status.builtInApi && (
          <button type="button" className="secondary small" disabled={busy} onClick={() => void run(() => tg.clearApi(), null)}>
            {L.tgApiReset}
          </button>
        )}
        <span className="spacer" />
        <button className="small" disabled={busy || !apiId.trim() || !apiHash.trim()}>
          {L.tgApiSave}
        </button>
      </div>
      {note && <p className="hint">{note}</p>}
      {error && <p className="error">{error}</p>}
    </form>
  );
}

/** The local backup of Saved Messages: how big it is and where (src-tauri telegram.rs, "Local backup"). */
function BackupRow({ tg }: { tg: NonNullable<typeof platform.telegram> }) {
  const L = T.settings;
  const [info, setInfo] = useState<{ dir: string; messages: number } | null>(null);
  useEffect(() => {
    tg.backupInfo().then(setInfo, () => setInfo(null));
  }, [tg]);
  if (!info) return null;
  return (
    <div className="s2-row s2-icon-row">
      <Icon name="lock" size={16} />
      <div className="s2-text">
        <b>{L.backupTitle}</b>
        <small>{L.backupDesc(info.messages)}</small>
      </div>
      <button className="link-btn" onClick={() => void tg.openBackup(info.dir).catch(() => undefined)}>
        {L.backupOpen}
      </button>
    </div>
  );
}
