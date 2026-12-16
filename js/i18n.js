const STRINGS = {
  en: {
    'nav.work': 'work',
    'nav.exp': 'experience',
    'exp.title': 'Experience',
    'contact.title': 'Available now for a backend internship or student job.',
    'contact.body': 'Based in Žiri, Slovenia. Open to on-site or hybrid work.',
    'contact.copy': 'Copy email',
    'contact.copied': 'Copied',
    'contact.copyFailed': 'Copy didn\'t work. Select the address instead.',
    'nav.contact': 'contact',
    'hero.title': "I build the parts of the web you don't see.",
    'hero.status': 'Available now: internship or student job',
    'hero.body': 'Go backend developer and student at FOV Maribor. Interned at NGEN, won Best use of APIs at Dragonhack, and runs apps people actually use.',
    'hero.mail': 'Email me',
    'hero.load3d': 'Load the 3D desk',
    'hero.cta': 'See the work',
    'hero.hint': 'Drag to look around · scroll to sit down',
    'work.title': 'Projects',
    'work.intro': 'Shipped work first. Type to filter, use the arrow keys, press Enter to open.',
    'work.filter': 'Filter projects',
    'work.placeholder': 'go, api, web…',
    'work.results': 'Results',
    'work.preview': 'Preview',
    'work.live': 'Open live site',
    'work.code': 'View code',
    'work.private': 'Code is private',
    'work.stack': 'Built with',
    'work.empty': 'Nothing matches “{q}”. Try go, api or web.',
    'work.groupLive': '// shipped, try them',
    'work.download': 'Download',
    'work.case': 'Read the case study',
    'case.back': 'Back to projects',
    'case.diagram': 'The current system. The faculty site is only asked about what may have changed, and at most one calendar a minute.',
    'case.code': 'The code',
    'case.v4': 'v4, live',
    'case.app': 'the app',
    'case.open': 'Open UM Calendar',
    'case.contact': 'Get in touch',
    'work.statsSource': 'Cloudflare analytics, Nov to Dec 2026',
    'work.watch': 'Watch the videos',
    'work.watchAt': 'Watch at',
    'work.downloadAt': 'Download from',
    'work.groupCode': '// code',
    'work.liveAt': 'Live at',
  },
  sl: {
    'nav.work': 'projekti',
    'nav.exp': 'izkušnje',
    'exp.title': 'Izkušnje',
    'contact.title': 'Takoj na voljo za backend prakso ali študentsko delo.',
    'contact.body': 'Živim v Žireh. Odprt za delo na lokaciji ali hibridno.',
    'contact.copy': 'Kopiraj e-naslov',
    'contact.copied': 'Kopirano',
    'contact.copyFailed': 'Kopiranje ni uspelo. Naslov raje označi.',
    'nav.contact': 'kontakt',
    'hero.title': 'Gradim dele spleta, ki jih ne vidite.',
    'hero.status': 'Na voljo takoj: praksa ali študentsko delo',
    'hero.body': 'Backend razvijalec v Go in študent FOV Maribor. Praksa pri NGEN, nagrada Best use of APIs na Dragonhacku in aplikacije, ki jih ljudje res uporabljajo.',
    'hero.mail': 'Piši mi',
    'hero.load3d': 'Naloži 3D mizo',
    'hero.cta': 'Poglej projekte',
    'hero.hint': 'Povleci za razgled · drsi, da se usedeš',
    'work.title': 'Projekti',
    'work.intro': 'Najprej izdano delo. Tipkaj za filter, premikaj se s puščicami, Enter odpre.',
    'work.filter': 'Filtriraj projekte',
    'work.placeholder': 'go, api, web…',
    'work.results': 'Rezultati',
    'work.preview': 'Predogled',
    'work.live': 'Odpri stran',
    'work.code': 'Poglej kodo',
    'work.private': 'Koda je zasebna',
    'work.stack': 'Narejeno z',
    'work.empty': 'Nič se ne ujema z »{q}«. Poskusi go, api ali web.',
    'work.groupLive': '// izdano, preizkusi',
    'work.download': 'Prenesi',
    'work.case': 'Preberi študijo primera',
    'case.back': 'Nazaj na projekte',
    'case.diagram': 'Trenutni sistem. Fakultetni strežnik vprašamo le, kaj se je morda spremenilo, in največ en koledar na minuto.',
    'case.code': 'Koda',
    'case.v4': 'v4, v živo',
    'case.app': 'aplikacija',
    'case.open': 'Odpri UM Calendar',
    'case.contact': 'Piši mi',
    'work.statsSource': 'Analitika Cloudflare, nov. do dec. 2026',
    'work.watch': 'Poglej videe',
    'work.watchAt': 'Glej na',
    'work.downloadAt': 'Prenos z',
    'work.groupCode': '// koda',
    'work.liveAt': 'V živo na',
  },
};

let current = 'en';
export const getLang = () => current;
export const t = (key) => (STRINGS[current] && STRINGS[current][key]) || STRINGS.en[key] || key;

function apply(lang) {
  current = STRINGS[lang] ? lang : 'en';
  document.documentElement.lang = current;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll('[data-i18n-label]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nLabel)); });
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === current)));
  try { localStorage.setItem('lang', current); } catch {}
  document.dispatchEvent(new CustomEvent('langchange', { detail: current }));
}

document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => apply(b.dataset.lang)));
let saved = null;
try { saved = localStorage.getItem('lang'); } catch {}
apply(saved || ((navigator.language || '').startsWith('sl') ? 'sl' : 'en'));
