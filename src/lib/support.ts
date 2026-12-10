import type { Lang } from "../i18n";

/** The other ways to help, shown in Settings → Support. Outbound links only, opened in the browser. */
export const SUPPORT_LINKS = {
  telegram: "https://t.me/tamekipple",
  github: "https://github.com/getkipple/kipple",
  site: "https://getkipple.io",
  mail: "mailto:hello@getkipple.io",
} as const;

export type DonateService = {
  id: "kofi" | "tribute";
  url: string;
  /** Brand mark from Simple Icons (CC0), drawn inline: nothing is loaded from the service. */
  mark: { viewBox: string; color: string; d: string };
};

const KOFI: DonateService = {
  id: "kofi",
  url: "https://ko-fi.com/tamekipple",
  mark: { viewBox: "0 0 24 24", color: "#FF6433", d: "M11.351 2.715c-2.7 0-4.986.025-6.83.26C2.078 3.285 0 5.154 0 8.61c0 3.506.182 6.13 1.585 8.493 1.584 2.701 4.233 4.182 7.662 4.182h.83c4.209 0 6.494-2.234 7.637-4a9.5 9.5 0 0 0 1.091-2.338C21.792 14.688 24 12.22 24 9.208v-.415c0-3.247-2.13-5.507-5.792-5.87-1.558-.156-2.65-.208-6.857-.208m0 1.947c4.208 0 5.09.052 6.571.182 2.624.311 4.13 1.584 4.13 4v.39c0 2.156-1.792 3.844-3.87 3.844h-.935l-.156.649c-.208 1.013-.597 1.818-1.039 2.546-.909 1.428-2.545 3.064-5.922 3.064h-.805c-2.571 0-4.831-.883-6.078-3.195-1.09-2-1.298-4.155-1.298-7.506 0-2.181.857-3.402 3.012-3.714 1.533-.233 3.559-.26 6.39-.26m6.547 2.287c-.416 0-.65.234-.65.546v2.935c0 .311.234.545.65.545 1.324 0 2.051-.754 2.051-2s-.727-2.026-2.052-2.026m-10.39.182c-1.818 0-3.013 1.48-3.013 3.142 0 1.533.858 2.857 1.949 3.897.727.701 1.87 1.429 2.649 1.896a1.47 1.47 0 0 0 1.507 0c.78-.467 1.922-1.195 2.623-1.896 1.117-1.039 1.974-2.364 1.974-3.897 0-1.662-1.247-3.142-3.039-3.142-1.065 0-1.792.545-2.338 1.298-.493-.753-1.246-1.298-2.312-1.298" },
};
/** Tribute is a Telegram service with no icon of its own, so it gets the Telegram plane (same as the site). */
const TRIBUTE: DonateService = {
  id: "tribute",
  url: "https://web.tribute.tg/d/Vmw",
  mark: { viewBox: "3.6 4.8 15.8 15.8", color: "#26A5E4", d: "M16.906 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" },
};

/** Donation services in the order the site shows them: Tribute first in Russian (it takes Russian cards). */
export const donateServices = (lang: Lang): DonateService[] => (lang === "ru" ? [TRIBUTE, KOFI] : [KOFI, TRIBUTE]);
