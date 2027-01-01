// Locale and internationalization configuration.
//
// The engine ships diagnostic catalogs in English, Japanese and French
// (en/ja/fr). The website is English-first; this module records the three
// locales, the translated landing copy for ja and fr under /ja/ and /fr/, and
// the hreflang alternates every page emits.
//
// Plan for the rest of the site: page body content remains English until a
// translation is reviewed; hreflang alternates are emitted only for the
// landing pages that exist in each locale, and every other page declares its
// English canonical as the x-default. New locales or translated routes are
// added here and in the page source, never by duplicating layouts.

export const DEFAULT_LOCALE = "en";

export const LOCALES = [
  {
    id: "en",
    label: "English",
    htmlLang: "en",
    dir: "ltr",
    route: "/",
    ogLocale: "en_US",
  },
  {
    id: "ja",
    label: "日本語",
    htmlLang: "ja",
    dir: "ltr",
    route: "/ja/",
    ogLocale: "ja_JP",
  },
  {
    id: "fr",
    label: "Français",
    htmlLang: "fr",
    dir: "ltr",
    route: "/fr/",
    ogLocale: "fr_FR",
  },
];

export const LOCALES_BY_ID = Object.fromEntries(
  LOCALES.map((locale) => [locale.id, locale])
);

/** The locale of a route, or the default locale. */
export function localeForPath(pathname) {
  const match = String(pathname || "/").match(/^\/(ja|fr)\//);
  return match ? LOCALES_BY_ID[match[1]] : LOCALES_BY_ID[DEFAULT_LOCALE];
}

/** The landing pages that exist in every configured locale. */
const TRANSLATED_LANDING_ROUTES = new Set(LOCALES.map((locale) => locale.route));

/**
 * hreflang alternates for a route.
 *
 * The landing pages (`/`, `/ja/`, `/fr/`) point at each other and at the
 * English default. Every other page is English-only today and declares its
 * English canonical as the x-default.
 */
export function hreflangAlternates(pathname) {
  const route = String(pathname || "/").endsWith("/")
    ? String(pathname || "/")
    : `${pathname}/`;
  const site = "https://www.selagraph.org";
  if (!TRANSLATED_LANDING_ROUTES.has(route)) {
    const href = `${site}${route === "/" ? "/" : route}`;
    return [
      { hreflang: "en", href },
      { hreflang: "x-default", href },
    ];
  }
  return [
    ...LOCALES.map((locale) => ({
      hreflang: locale.htmlLang,
      href: `${site}${locale.route}`,
    })),
    { hreflang: "x-default", href: `${site}/` },
  ];
}

/** The translated landing copy for each locale. */
export const TRANSLATIONS = {
  en: {
    htmlLang: "en",
    kicker:
      "2027 · A model-authoring language for standards, regulated content and AI-ready knowledge",
    title:
      "Write standards, policies and models once, as one typed graph — project every output.",
    lede:
      "Selagraph is a model graph authoring language. For standards editors, regulated manufacturers, knowledge engineers, security teams and AI agent builders: write prose and typed model nodes on one readable text surface, import the vocabulary as a model, check the document with assertions, and project the same graph to HTML, PDF, SVG, JSON, JSON-LD, YAML, XML and CSV — without re-authoring.",
    ctaStart: "Get started",
    ctaPlayground: "Try the playground",
    ctaUseCases: "See use cases",
    learnTitle: "Learn",
    learnBody:
      "A guided path through the documents, the playground and the samples.",
    learnCta: "Open the guided path",
    docsNote:
      "The edition-5 specification series is published as Edition 1.0 (revision 2027-01-01) at selagraph.org/docs.",
  },
  ja: {
    htmlLang: "ja",
    kicker: "2027 · 標準、規制コンテンツ、AI 対応ナレッジのためのモデル記述言語",
    title:
      "基準書も、規程も、モデルも。ひとつの型付きグラフとして書き、あらゆる出力へ投影する。",
    lede:
      "Selagraph はモデルグラフ記述言語です。読みやすいテキストの上で散文と型付きモデルノードを書き、語彙をモデルとして読み込み、アサーションで検証し、同じグラフを HTML、PDF、SVG、JSON、JSON-LD、YAML、XML、CSV へ投影します。",
    ctaStart: "はじめる",
    ctaPlayground: "プレイグラウンドで試す",
    ctaUseCases: "ユースケースを見る",
    learnTitle: "学ぶ",
    learnBody:
      "ドキュメント、プレイグラウンド、サンプルを通じて段階的に学べるガイドです。",
    learnCta: "ガイド付きパスを開く",
    docsNote:
      "第 5 版の仕様シリーズは Edition 1.0（2027-01-01 改訂、公開済み）として selagraph.org/docs で公開されています。英語版が正本です。",
  },
  fr: {
    htmlLang: "fr",
    kicker:
      "2027 · un langage d’autorat de modèles pour les normes, les contenus réglementés et les connaissances prêtes pour l’IA",
    title:
      "Écrivez normes, politiques et modèles une fois, comme un graphe typé — projetez chaque sortie.",
    lede:
      "Selagraph est un langage d’autorat de graphes de modèles. Rédigez la prose et des nœuds de modèle typés dans une même surface lisible, importez le vocabulaire comme modèle, vérifiez le document par assertions et projetez le même graphe vers HTML, PDF, SVG, JSON, JSON-LD, YAML, XML et CSV.",
    ctaStart: "Commencer",
    ctaPlayground: "Essayer le playground",
    ctaUseCases: "Voir les cas d’usage",
    learnTitle: "Apprendre",
    learnBody:
      "Un parcours guidé à travers la documentation, le playground et les exemples.",
    learnCta: "Ouvrir le parcours guidé",
    docsNote:
      "La série de spécifications de l’édition 5 est publiée en Edition 1.0 (révision 2027-01-01) sur selagraph.org/docs. La version anglaise fait référence.",
  },
};
