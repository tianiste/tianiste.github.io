import { getLang } from './i18n.js';

// Long-form pages keep one <article> per language instead of a key per sentence.
const show = () => {
  const lang = getLang();
  document.querySelectorAll('[data-only-lang]').forEach((el) => { el.hidden = el.dataset.onlyLang !== lang; });
  document.title = lang === 'sl' ? 'UM Calendar, študija primera: Tian Istenič' : 'UM Calendar case study: Tian Istenič';
};
document.addEventListener('langchange', show);
show();
