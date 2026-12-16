import { getLang } from './i18n.js';

// From Tian's LinkedIn. Newest first, like `git log`.
const ENTRIES = [
  {
    when: { en: 'Nov 2026', sl: 'nov. 2026' },
    role: { en: 'AdaHack: zDoma', sl: 'AdaHack: zDoma' },
    org: { en: 'Team of four, health-tech challenge from IXTLAN TEAM', sl: 'Ekipa štirih, zdravstveni izziv podjetja IXTLAN TEAM' },
    points: {
      en: ['About 1 in 10 heart failure patients is back in hospital within 30 days, often because the warning signs go unnoticed at home', 'We built zDoma to catch them early: slow weight gain, missed pills, prescriptions that never get picked up', 'Split the work early, built through the night and pitched a working prototype to the judges'],
      sl: ['Približno vsak deseti bolnik s srčnim popuščanjem se v 30 dneh vrne v bolnišnico, pogosto zato, ker opozorilni znaki doma ostanejo neopaženi', 'Izdelali smo zDoma, ki jih ujame zgodaj: počasno pridobivanje teže, izpuščene tablete, recepte, ki jih nihče ne prevzame', 'Delo smo si razdelili zgodaj, gradili skozi noč in žiriji predstavili delujoč prototip'],
    },
  },
  {
    when: { en: 'Jun – Sep 2026', sl: 'jun. – sep. 2026' },
    role: { en: 'Backend developer, internship', sl: 'Backend razvijalec, praksa' },
    org: 'NGEN', place: { en: 'Žirovnica, on-site', sl: 'Žirovnica, na lokaciji' },
    stack: ['Go', 'PostgreSQL', 'Modbus', 'IEC-104', 'Gitea Actions', 'OSV-Scanner'],
    points: {
      en: ['Built backend services in Go for a microservice platform in the energy sector', 'Worked with industrial and energy protocols, Modbus and IEC-104', 'Set up CI/CD pipelines with Gitea Actions and added security scanning with OSV-Scanner', 'Helped plan larger technical changes to the system'],
      sl: ['Razvijal backend storitve v Go za mikrostoritveno platformo v energetiki', 'Delal z industrijskimi in energetskimi protokoli, Modbus in IEC-104', 'Postavil CI/CD cevovode z Gitea Actions in dodal varnostno preverjanje z OSV-Scanner', 'Pomagal načrtovati večje tehnične spremembe sistema'],
    },
  },
  {
    when: { en: 'Apr 2026', sl: 'apr. 2026' }, badge: { en: 'Best use of APIs', sl: 'Best use of APIs' },
    role: { en: 'Dragonhack: Cenko', sl: 'Dragonhack: Cenko' },
    org: { en: 'Team project, now live at cenko.app', sl: 'Ekipni projekt, zdaj v živo na cenko.app' },
    stack: ['Go', 'Python', 'Concurrency', 'Web scraping'],
    points: {
      en: ["Won Best use of APIs with Cenko, an app that puts every deal from Slovenia's major grocery chains in one place", 'Owned the data side: wrote the scraper that collects deals from Mercator, Spar, Lidl, Tuš and Tuš drogerija', 'Built it to hold up: catalogues download concurrently, one failing store never stops the rest, and every product lands in the database with its picture and source link', 'Kept building after the weekend; Cenko is now a live app'],
      sl: ['Z aplikacijo Cenko, ki zbere vse akcije večjih slovenskih trgovskih verig na enem mestu, smo osvojili nagrado Best use of APIs', 'Prevzel sem podatkovni del: napisal zajemalnik akcij za Mercator, Spar, Lidl, Tuš in Tuš drogerijo', 'Narejen je robustno: katalogi se prenašajo sočasno, ena trgovina, ki odpove, ne ustavi ostalih, vsak izdelek pa pride v bazo s sliko in povezavo do vira', 'Z delom sem nadaljeval tudi po hackathonu; Cenko je zdaj aplikacija v živo'],
    },
  },
  {
    when: { en: 'Oct 2024 – 2027', sl: 'okt. 2024 – 2027' }, now: true,
    role: { en: 'BSc, Organization and Management of Information Systems', sl: 'Univerzitetni študij, Organizacija in management informacijskih sistemov' },
    org: { en: 'University of Maribor, FOV', sl: 'Univerza v Mariboru, FOV' }, place: { en: 'Kranj', sl: 'Kranj' },
    points: {
      en: ['Built UM Calendar for the faculty timetable, live at umcalendar.com', 'Group project for a real client, MAOP: shortening how long support tickets take to resolve'],
      sl: ['Izdelal UM Calendar za urnik fakultete, v živo na umcalendar.com', 'Skupinski projekt za pravo stranko, MAOP: krajši čas obravnave zahtevkov za podporo'],
    },
  },
  {
    when: { en: 'Nov – Dec 2022', sl: 'nov. – dec. 2022' },
    role: { en: 'IT intern, high school internship', sl: 'IT praktikant, dijaška praksa' },
    org: 'Alpina d.o.o.', place: { en: 'Žiri, on-site', sl: 'Žiri, na lokaciji' },
    stack: ['SQL'],
    points: {
      en: ['Wrote SQL queries for data work and reporting on real company data', 'Helped with backend tasks and application support alongside the IT team'],
      sl: ['Pisal SQL poizvedbe za obdelavo podatkov in poročila na resničnih podatkih podjetja', 'Pomagal pri backend nalogah in podpori aplikacijam skupaj z IT ekipo'],
    },
  },
  {
    when: { en: '2021 – 2024', sl: '2021 – 2024' },
    role: { en: 'Computer science technician', sl: 'Tehnik računalništva' },
    org: { en: 'Technical School Kranj', sl: 'Srednja tehniška šola Kranj' }, place: { en: 'Kranj', sl: 'Kranj' },
    stack: ['Python', 'MySQL'],
    points: { en: [], sl: [] },
  },
];

const root = document.querySelector('[data-experience]');
if (root) {
  const render = () => {
    const lang = getLang();
    const pick = (v) => (typeof v === 'string' ? v : v[lang]);
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    root.replaceChildren();
    for (const x of ENTRIES) {
      const li = el('li', 'log-entry');
      const head = el('div', 'log-head');
      head.append(el('span', 'log-when', pick(x.when)));
      if (x.now) head.append(el('span', 'log-now', lang === 'sl' ? '(zdaj)' : '(now)'));
      if (x.badge) head.append(el('span', 'log-badge', pick(x.badge)));
      li.append(head);
      const h = el('h3', 'log-role');
      h.append(document.createTextNode(pick(x.role)), el('span', 'log-org', pick(x.org)));
      li.append(h);
      if (x.place) li.append(el('p', 'log-place', pick(x.place)));
      const pts = x.points[lang];
      if (pts.length) { const ul = el('ul', 'log-points'); pts.forEach((p) => ul.append(el('li', null, p))); li.append(ul); }
      if (x.stack) { const ul = el('ul', 'pv-stack'); x.stack.forEach((s) => ul.append(el('li', null, s))); li.append(ul); }
      root.append(li);
    }
  };
  document.addEventListener('langchange', render);
  render();
}
