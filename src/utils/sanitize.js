import { defaultContent } from '../data/defaultContent.js';

const SAFE_DATA_IMAGE_RE = /^data:image\/(webp|png|jpeg|jpg|gif);base64,/i;

export function sanitizeImageSrc(src) {
  if (!src || typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('blob:') ||
    SAFE_DATA_IMAGE_RE.test(trimmed)
  ) {
    return trimmed;
  }
  return '';
}

export function sanitizeCssUrl(url) {
  const safe = sanitizeImageSrc(url);
  if (!safe) return '';
  return safe.replace(/["'\\()\r\n]/g, '');
}

export function sanitizeHref(url) {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  ) {
    return trimmed;
  }
  return '#';
}

export function normalizeArray(val, fallback = []) {
  if (val === undefined || val === null) return fallback;
  if (Array.isArray(val)) return val.filter((item) => item !== null && item !== undefined);
  if (typeof val === 'object') {
    return Object.values(val).filter((item) => item !== null && item !== undefined);
  }
  return fallback;
}

/**
 * Menggabungkan urutan tab preset dengan kategori custom unik dari item portofolio.
 * Deduplikasi dilakukan secara case-insensitive dan mengabaikan 'Semua'.
 */
export function syncPortfolioTabs(presetTabs = [], items = []) {
  const seen = new Set(['semua']);
  const result = [];
  for (const t of [...(presetTabs || []), ...(items || []).map((i) => i?.tab)]) {
    const clean = typeof t === 'string' ? t.trim() : '';
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
}

/**
 * Merge data server dengan defaultContent secara aman:
 * - Data yang sudah disimpan client tidak pernah dikembalikan ke default,
 *   termasuk bila client sengaja menghapus seluruh item pada suatu list.
 * - Bagian resmi terkunci (navbar, logo, teks footer brand, keunggulan)
 *   selalu memakai konfigurasi bawaan PaperInk.
 * - Section baru yang belum ada di server otomatis terisi default tanpa
 *   menyentuh data yang sudah diubah client.
 */
export function deepMergeContent(dbData) {
  if (!dbData || typeof dbData !== 'object') {
    return structuredClone(defaultContent);
  }

  const d = defaultContent;
  const hasSection = (key) =>
    Object.prototype.hasOwnProperty.call(dbData, key) &&
    dbData[key] !== null &&
    typeof dbData[key] === 'object';

  const heroSaved = hasSection('hero');
  const productsSaved = hasSection('products');
  const portfolioSaved = hasSection('portfolio');
  const statsSaved = hasSection('stats');
  const faqSaved = hasSection('faq');
  const footerSaved = hasSection('footer');

  const productsRaw = dbData.products || {};
  const portfolioRaw = dbData.portfolio || {};

  const pickList = (sectionSaved, rawVal, fallback) =>
    sectionSaved ? normalizeArray(rawVal, []) : normalizeArray(rawVal, fallback);

  const mergedPortfolioItems = pickList(portfolioSaved, portfolioRaw.items, d.portfolio.items).map((item, idx) => ({
    ...item,
    id: item.id || `port-${idx + 1}`,
    tab: typeof item.tab === 'string' ? item.tab.trim() : '',
  }));

  const mergedPortfolioTabs = pickList(portfolioSaved, portfolioRaw.tabs, d.portfolio.tabs).filter(
    (t) => typeof t === 'string' && t.trim() !== '' && t.trim().toLowerCase() !== 'semua'
  );

  return {
    site: {
      ...d.site,
      ...(dbData.site || {}),
      logoLight: d.site.logoLight,
      logoDark: d.site.logoDark,
      logoText: d.site.logoText,
    },
    sections: {
      ...d.sections,
      ...(dbData.sections || {}),
      values: true,
    },
    navbar: structuredClone(d.navbar),
    hero: {
      ...d.hero,
      ...(dbData.hero || {}),
      slides: pickList(heroSaved, dbData.hero?.slides, d.hero.slides),
    },
    values: structuredClone(d.values),
    products: {
      ...d.products,
      ...productsRaw,
      items: pickList(productsSaved, productsRaw.items, d.products.items).map((item, idx) => ({
        ...item,
        id: item.id || `prod-${idx + 1}`,
        slides: normalizeArray(item.slides, []).map((s, sIdx) => ({
          ...s,
          id: s.id || `prod-${idx + 1}-s${sIdx + 1}`,
        })),
      })),
    },
    portfolio: {
      ...d.portfolio,
      ...portfolioRaw,
      tabs: mergedPortfolioTabs,
      items: mergedPortfolioItems,
      igCard: { ...d.portfolio.igCard, ...(portfolioRaw.igCard || {}) },
    },
    stats: {
      ...d.stats,
      ...(dbData.stats || {}),
      ticker: pickList(statsSaved, dbData.stats?.ticker, d.stats.ticker),
    },
    faq: {
      ...d.faq,
      ...(dbData.faq || {}),
      items: pickList(faqSaved, dbData.faq?.items, d.faq.items),
    },
    ctaBanner: {
      ...d.ctaBanner,
      ...(dbData.ctaBanner || {}),
    },
    footer: {
      ...d.footer,
      ...(dbData.footer || {}),
      logoText: d.footer.logoText,
      channels: pickList(footerSaved, dbData.footer?.channels, d.footer.channels),
      hours: pickList(footerSaved, dbData.footer?.hours, d.footer.hours),
    },
  };
}

export function uid(prefix = 'item') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
