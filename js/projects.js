import { getLang, t } from './i18n.js';

// Real projects, details taken from each repo's README.
export const PROJECTS = [
  {
    id: 'skyprogression', name: 'skyprogression', lang: 'Java', kind: { en: 'API, site, mod', sl: 'API, stran, mod' },
    featured: true,
    hook: { en: 'Cloudflare API, website and mod · 47k API requests a month', sl: 'API na Cloudflare, stran in mod · 47k zahtev na mesec' },
    stack: ['Java', 'Fabric', 'TypeScript', 'Astro', 'React', 'Tailwind CSS', 'Cloudflare Workers', 'GitHub Actions'],
    tags: ['REST API'],
    live: 'https://skyprogression.dev', code: 'https://github.com/tianiste/SkyProgression',
    stats: [{ n: '~500', en: 'visits in 30 days', sl: 'obiskov v 30 dneh' }, { n: '47k', en: 'API requests in 30 days', sl: 'zahtev na API v 30 dneh' }],
    en: {
      title: 'SkyProgression',
      summary: 'A progression tool for Hypixel SkyBlock players: a Cloudflare Workers API, a website and a Minecraft mod, all running the same engine. It breaks every mining stat down by source, models your rate for each method and ranks upgrades by how much they raise it per coin.',
      points: ['Cloudflare Worker API holds the Hypixel key, caches profiles and prices, and rate-limits', 'skyprogression.dev (Astro) carries community guides and player lookups, computed by the same engine as the mod', 'Fabric mod in Java: stat breakdown, rates for 12 mining methods, an upgrade plan and a session tracker'],
    },
    sl: {
      title: 'SkyProgression',
      summary: 'Orodje za napredek igralcev Hypixel SkyBlocka: API na Cloudflare Workers, spletna stran in mod za Minecraft, vsi z istim jedrom. Vsako rudarsko statistiko razdeli po virih, izračuna hitrost za vsak način in razvrsti nadgradnje po tem, koliko jo dvignejo na kovanec.',
      points: ['API na Cloudflare Workers hrani Hypixel ključ, predpomni profile in cene ter omejuje zahteve', 'skyprogression.dev (Astro) gosti vodnike skupnosti in poizvedbe igralcev, izračunane z istim jedrom kot mod', 'Fabric mod v Javi: razčlenitev statistik, hitrosti za 12 načinov rudarjenja, načrt nadgradenj in sledenje seje'],
    },
  },
  {
    id: 'um-calendar', name: 'um-calendar', lang: 'Go', kind: { en: 'Web app, API', sl: 'Aplikacija, API' },
    featured: true,
    hook: { en: 'Timetable app and API for FOV students · 48k requests a month', sl: 'Urnik in API za študente FOV · 48k zahtev na mesec' },
    stack: ['Go', 'PostgreSQL', 'Docker', 'TypeScript', 'Cloudflare Workers', 'D1', 'Vue', 'Tailwind CSS', 'PWA', 'GitHub Actions'],
    tags: ['REST API', 'SQL', 'Azure', 'ASP.NET Core'],
    live: 'https://umcalendar.com', code: 'https://github.com/tianiste/um-calendar-backend-go',
    stats: [{ n: '48k', en: 'API requests in 30 days', sl: 'zahtev na API v 30 dneh' }, { n: '4', en: 'backends, Python to Go to the edge', sl: 'backendi, od Pythona do Go in roba' }],
    caseStudy: 'case/um-calendar.html',
    cmd: 'curl api.umcalendar.com/data/names',
    en: {
      title: 'UM Calendar',
      summary: 'The University of Maribor (FOV) timetable, made usable: a calendar app for students, and .ics feeds they can subscribe to from any calendar app.',
      points: ['API checks the timetable every hour and serves every programme as .ics, revalidating with ETags instead of downloading everything again', 'Rebuilt from Python to C# to Go with Postgres; when the Azure free tier ran out, I ported it to TypeScript to run free as a Cloudflare Worker with D1', 'Web app works offline, with a phone layout, swipe navigation, and English and Slovenian'],
    },
    sl: {
      title: 'UM Calendar',
      summary: 'Urnik Univerze v Mariboru (FOV), ki ga je mogoče uporabljati: koledarska aplikacija za študente in .ics viri, na katere se naročijo v katerikoli aplikaciji za koledar.',
      points: ['API vsako uro preveri urnik in vsak program ponudi kot .ics, pri čemer s pomočjo ETagov ne prenaša vsega znova', 'Prepisan iz Pythona v C#, nato v Go s Postgresom; ko je zmanjkalo brezplačnega paketa na Azure, sem ga prenesel v TypeScript, da brezplačno teče kot Cloudflare Worker z D1', 'Spletna aplikacija deluje brez povezave, s postavitvijo za telefon, potegi in v angleščini ter slovenščini'],
    },
  },
  {
    id: 'modpaddock', name: 'modpaddock', lang: 'Go', kind: { en: 'Web app', sl: 'Spletna aplikacija' },
    hook: { en: 'Daily crawler that merges dozens of mod sites into one catalog', sl: 'Dnevni pajek, ki desetine strani z modi združi v en katalog' },
    stack: ['Go', 'Cloudflare Pages'],
    live: 'https://modpaddock.pages.dev',
    en: {
      title: 'ModPaddock',
      summary: 'Assetto Corsa mods are spread across dozens of sites. ModPaddock checks them every day and puts the cars, tracks, skins and apps it finds into one catalog you can search and filter.',
      points: ['Daily checks across many mod sites, collected into one catalog', 'Shows each mod with the name, pictures, author and download link its source published', 'Credits and links back to every source, and hosts no mod files itself'],
    },
    sl: {
      title: 'ModPaddock',
      summary: 'Modi za Assetto Corsa so raztreseni po desetinah strani. ModPaddock jih vsak dan preveri in najdene avtomobile, proge, skine in aplikacije zbere v en katalog, ki ga lahko iščete in filtrirate.',
      points: ['Vsakodnevno preverjanje številnih strani z modi, zbrano v en katalog', 'Vsak mod prikaže z imenom, slikami, avtorjem in povezavo za prenos, kot jih je objavil vir', 'Vsak vir navede in nanj poveže, sam pa ne gosti nobenih datotek modov'],
    },
  },
  {
    id: 'ac-host', name: 'ac-host', lang: 'C#', kind: { en: 'Desktop app', sl: 'Namizna aplikacija' },
    hook: { en: 'One-click Assetto Corsa server host, no port forwarding', sl: 'Strežnik za Assetto Corsa z enim klikom, brez preusmerjanja vrat' },
    stack: ['C#', '.NET', 'Windows', 'AssettoServer', 'ZeroTier'],
    download: 'https://github.com/tianiste/ac-host/releases/latest', code: 'https://github.com/tianiste/ac-host',
    en: {
      title: 'AC Host',
      summary: 'Host an Assetto Corsa server for your friends in one click. Pick a track and cars, press Start and send them a join code. No port forwarding, no ini files.',
      points: ["Downloads and configures AssettoServer, and links your game's content instead of copying it", 'Built-in tunnel, so join codes work even when router ports are closed', 'Opens ports with UPnP and adds the firewall rule itself'],
    },
    sl: {
      title: 'AC Host',
      summary: 'Strežnik za Assetto Corsa za prijatelje z enim klikom. Izberete progo in avtomobile, pritisnete Start in jim pošljete kodo za pridružitev. Brez preusmerjanja vrat in brez ini datotek.',
      points: ['Prenese in nastavi AssettoServer ter vsebino igre poveže namesto kopira', 'Vgrajen tunel, zato kode za pridružitev delujejo tudi pri zaprtih vratih usmerjevalnika', 'Sam odpre vrata prek UPnP in doda pravilo v požarni zid'],
    },
  },
  {
    id: 'klassdeck', name: 'klassdeck', lang: 'TypeScript', kind: { en: 'Web app', sl: 'Spletna aplikacija' },
    hook: { en: 'OAuth 2.1 and MCP server that saves the quizzes your AI makes', sl: 'OAuth 2.1 in MCP strežnik, ki shrani kvize, ki jih ustvari tvoj AI' },
    stack: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Tailwind CSS', 'MCP', 'OAuth 2.1'],
    tags: ['SQL', 'Vercel'],
    live: 'https://klassdeck.vercel.app', code: 'https://github.com/tianiste/klassdeck',
    cmd: 'npm run smoke   # checks the whole MCP flow',
    en: {
      title: 'Klassdeck',
      summary: 'Students connect their own AI, like Claude or ChatGPT, through MCP, and the quizzes and flashcards it makes are saved to their account. Sharing with a class is next.',
      points: ['OAuth 2.1 authorization server for MCP clients, with login and consent screens', 'MCP endpoint with tools to create, extend, list and fetch study sets', 'Postgres with migrations; local development runs without Docker'],
    },
    sl: {
      title: 'Klassdeck',
      summary: 'Študenti prek MCP povežejo svoj AI, na primer Claude ali ChatGPT, kvizi in kartice, ki jih ustvari, pa se shranijo v njihov račun. Deljenje z razredom je naslednji korak.',
      points: ['OAuth 2.1 avtorizacijski strežnik za MCP odjemalce, z zaslonoma za prijavo in soglasje', 'MCP končna točka z orodji za ustvarjanje, dopolnjevanje, izpis in branje sklopov', 'Postgres z migracijami; lokalni razvoj deluje brez Dockerja'],
    },
  },
  {
    id: 'movie-track', name: 'movie-track', lang: 'TypeScript', kind: { en: 'Extension', sl: 'Razširitev' },
    hook: { en: 'Browser extension that syncs your watch history', sl: 'Razširitev, ki sinhronizira zgodovino gledanja' },
    stack: ['TypeScript', 'Chrome extension', 'Supabase'],
    live: 'https://tianiste.github.io/movie-track/', code: 'https://github.com/tianiste/movie-track',
    en: {
      title: 'MovieTrack',
      summary: 'A browser extension that remembers what you watched and where you stopped, across YouTube, anime and movie sites, and syncs it to your account.',
      points: ['Saves locally first, then syncs to Supabase after Google sign-in', 'Only watches the active tab that is playing sound', 'Export, cloud delete and filters; Chrome Web Store submission prepared'],
    },
    sl: {
      title: 'MovieTrack',
      summary: 'Razširitev za brskalnik, ki si zapomni, kaj ste gledali in kje ste ostali, na YouTubu ter straneh z animeji in filmi, ter to sinhronizira z vašim računom.',
      points: ['Najprej shranjuje lokalno, po prijavi z Googlom sinhronizira s Supabase', 'Spremlja samo aktivni zavihek, ki predvaja zvok', 'Izvoz, brisanje iz oblaka in filtri; oddaja v Chrome Web Store pripravljena'],
    },
  },
  {
    id: 'load-balancer', name: 'load-balancer', lang: 'Go', kind: { en: 'Systems', sl: 'Sistemi' },
    hook: { en: 'Round-robin HTTP load balancer with health checks', sl: 'Round-robin HTTP load balancer s preverjanjem zdravja' },
    stack: ['Go', 'net/http/httputil'],
    code: 'https://github.com/tianiste/load-balancer',
    cmd: 'go run main.go -port 3030 -backends "http://localhost:8080,http://localhost:8081"',
    en: {
      title: 'Load balancer',
      summary: 'A round-robin HTTP load balancer that keeps traffic away from backends that stop responding.',
      points: ['Reverse proxy built on the standard library', 'Atomic round-robin selection that skips unhealthy backends', 'Marks a backend down after repeated failures and checks it again over TCP'],
    },
    sl: {
      title: 'Load balancer',
      summary: 'HTTP load balancer po načelu round-robin, ki promet preusmeri stran od strežnikov, ki se nehajo odzivati.',
      points: ['Reverse proxy na osnovi standardne knjižnice', 'Atomično round-robin izbiranje, ki preskoči nedelujoče strežnike', 'Po ponavljajočih napakah strežnik označi kot nedelujoč in ga znova preveri prek TCP'],
    },
  },
  {
    id: 'caching-proxy', name: 'caching-proxy-cli', lang: 'Go', kind: { en: 'CLI', sl: 'CLI' },
    hook: { en: 'HTTP caching proxy, safe under concurrent requests', sl: 'HTTP caching proxy, varen pri sočasnih zahtevah' },
    stack: ['Go', 'sync.RWMutex'],
    code: 'https://github.com/tianiste/caching-proxy-cli',
    en: {
      title: 'Caching proxy',
      summary: 'A command-line tool that runs an HTTP caching proxy in front of any origin server.',
      points: ['Caches responses in memory, safe for concurrent requests', 'Adds an X-Cache: HIT or MISS header to every response', 'Forwards everything else to the origin untouched'],
    },
    sl: {
      title: 'Caching proxy',
      summary: 'Orodje za ukazno vrstico, ki pred poljubnim izvornim strežnikom zažene HTTP caching proxy.',
      points: ['Odgovore hrani v pomnilniku, varno za sočasne zahteve', 'Vsakemu odgovoru doda glavo X-Cache: HIT ali MISS', 'Vse ostalo nespremenjeno posreduje izvornemu strežniku'],
    },
  },
  {
    id: 'workout-tracker', name: 'workout-tracker-api', lang: 'Go', kind: { en: 'API', sl: 'API' },
    hook: { en: 'Go REST API: JWT, rotating refresh tokens, Docker', sl: 'Go REST API: JWT, rotirajoči osvežilni žetoni, Docker' },
    stack: ['Go', 'Gin', 'SQLite', 'Redis', 'JWT', 'Docker'],
    tags: ['REST API', 'SQL'],
    code: 'https://github.com/tianiste/workout-tracker-api',
    en: {
      title: 'Workout tracker API',
      summary: 'A REST API for logging workouts and exercises, built as separate repo, service and handler layers so each part can be tested on its own.',
      points: ['JWT access tokens with rotating refresh tokens, stored hashed', 'Workout reports and statistics, rate limited to 5 requests a second', 'Docker image runs as a non-root user, with no secrets baked in'],
    },
    sl: {
      title: 'Workout tracker API',
      summary: 'REST API za beleženje treningov in vaj, zgrajen v ločenih plasteh repo, service in handler, da je vsak del mogoče testirati posebej.',
      points: ['JWT dostopni žetoni z rotirajočimi osvežilnimi žetoni, shranjenimi zgoščeno', 'Poročila in statistika treningov, omejeno na 5 zahtev na sekundo', 'Docker slika teče kot uporabnik brez skrbniških pravic, brez skrivnosti v sliki'],
    },
  },
  {
    id: 'shell-go', name: 'shell-go', lang: 'Go', kind: { en: 'Systems', sl: 'Sistemi' },
    hook: { en: 'Unix shell: pipes, redirection, history, tab completion', sl: 'Lupina: cevi, preusmerjanje, zgodovina, dokončanje s Tab' },
    stack: ['Go'],
    code: 'https://github.com/tianiste/shell-go',
    cmd: 'go run ./app/*.go',
    en: {
      title: 'Go mini shell',
      summary: 'A small Unix-style shell with the parts you actually use every day.',
      points: ['Pipes, output redirection and external commands from PATH', 'History saved to and loaded from HISTFILE', 'Tab completion for commands and file names'],
    },
    sl: {
      title: 'Go mini shell',
      summary: 'Majhna lupina v slogu Unixa z deli, ki jih res uporabljate vsak dan.',
      points: ['Cevi, preusmerjanje izhoda in zunanji ukazi iz PATH', 'Zgodovina se shranjuje v HISTFILE in nalaga iz njega', 'Samodejno dokončanje ukazov in imen datotek s tipko Tab'],
    },
  },
  {
    id: 'print-cam', name: 'print-cam', lang: 'Go', kind: { en: 'Web app', sl: 'Spletna aplikacija' },
    hook: { en: 'WebRTC webcam stream for watching my 3D printer', sl: 'WebRTC prenos kamere za spremljanje 3D tiskalnika' },
    stack: ['Go', 'WebRTC', 'Vite'],
    code: 'https://github.com/tianiste/print-cam',
    en: {
      title: 'Print cam',
      summary: "Streams a webcam from my PC to the browser over WebRTC, so I can watch my 3D printer at a proper frame rate. The printer's own camera only manages a few frames a second.",
      points: ['Go server with a login in front of the stream', 'Vite frontend, served by the Go server in production', 'Built for one job and used every time a print runs'],
    },
    sl: {
      title: 'Print cam',
      summary: 'Prek WebRTC prenaša sliko spletne kamere z mojega računalnika v brskalnik, da lahko 3D tiskalnik spremljam z normalno hitrostjo sličic. Tiskalnikova kamera zmore le nekaj sličic na sekundo.',
      points: ['Go strežnik s prijavo pred prenosom', 'Vite vmesnik, ki ga v produkciji streže Go strežnik', 'Narejeno za eno opravilo in v uporabi ob vsakem tiskanju'],
    },
  },
  {
    id: 'patchwatch', name: 'deadlock-patchwatch', lang: 'Python', kind: { en: 'Web app', sl: 'Spletna aplikacija' },
    hook: { en: 'Every Deadlock hero buff and nerf, tagged automatically', sl: 'Vse okrepitve in oslabitve junakov, samodejno označene' },
    stack: ['Python', 'JavaScript', 'Steam News API', 'GitHub Actions', 'GitHub Pages'],
    live: 'https://tianiste.github.io/deadlock-patchwatch/', code: 'https://github.com/tianiste/deadlock-patchwatch',
    en: {
      title: 'Deadlock Patchwatch',
      summary: 'Every Deadlock hero buff and nerf from every official patch, with a running buff score for each hero and a win-rate tier list. Fan-made, not affiliated with Valve.',
      points: ['Pulls patch notes from the Steam News API and win rates from the community Deadlock API', 'Tags each hero change as a buff or a nerf automatically from its wording', 'Sortable hero table, per-hero history with a chart, and filterable patch notes'],
    },
    sl: {
      title: 'Deadlock Patchwatch',
      summary: 'Vse okrepitve in oslabitve junakov v Deadlocku iz vseh uradnih popravkov, s sprotno oceno za vsakega junaka in lestvico po deležu zmag. Neuradno, ni povezano z Valve.',
      points: ['Opombe popravkov pobere iz Steam News API, deleže zmag pa iz skupnostnega Deadlock API', 'Vsako spremembo junaka samodejno označi kot okrepitev ali oslabitev glede na besedilo', 'Razvrstljiva tabela junakov, zgodovina sprememb z grafom in filtrirane opombe popravkov'],
    },
  },
  {
    id: 'cenko', name: 'cenko', lang: 'Go', kind: { en: 'Hackathon win', sl: 'Zmaga na hackathonu' },
    featured: true,
    hook: { en: 'Won Best use of APIs at Dragonhack · I built the scraper', sl: 'Zmaga Best use of APIs na Dragonhacku · moj del: zajemalnik' },
    stack: ['Go', 'Python', 'Flutter', 'Cloudflare Workers'],
    live: 'https://cenko.app', code: 'https://github.com/lebaaar/cenko',
    en: {
      title: 'Cenko',
      summary: 'Every deal from the major Slovenian grocery stores in one app, with shared shopping lists and receipt scanning. Built by our team at Dragonhack 2026, where it won Best use of APIs.',
      points: ['My part: the deals scraper for Mercator, Spar, Lidl, Tuš and Tuš drogerija', 'Downloads store catalogues concurrently and keeps going when one store fails', 'Writes every product, with its picture and source link, to the database the app reads'],
    },
    sl: {
      title: 'Cenko',
      summary: 'Vse akcije večjih slovenskih trgovin v eni aplikaciji, z deljenimi nakupovalnimi seznami in skeniranjem računov. Izdelala naša ekipa na Dragonhacku 2026, kjer je zmagala v kategoriji Best use of APIs.',
      points: ['Moj del: zajemalnik akcij za Mercator, Spar, Lidl, Tuš in Tuš drogerijo', 'Kataloge trgovin prenaša sočasno in nadaljuje, ko ena trgovina odpove', 'Vsak izdelek s sliko in povezavo do vira zapiše v bazo, ki jo bere aplikacija'],
    },
  },
  {
    id: 'gym-tracker', name: 'gym-tracker', lang: 'TypeScript', kind: { en: 'Web app', sl: 'Spletna aplikacija' },
    hook: { en: 'Offline-first gym log that installs like an app', sl: 'Dnevnik treningov, ki deluje brez povezave' },
    stack: ['TypeScript', 'React', 'Vite', 'Tailwind CSS', 'PWA', 'PostgreSQL'],
    tags: ['SQL'],
    live: 'https://gymlog.tech',
    en: {
      title: 'Gym Tracker',
      summary: "A free gym tracker that runs in your phone's browser and installs to the home screen like an app, on Android and iPhone.",
      points: ['Saves every set as you type, on the phone first, so it works without a connection', 'Rest timer, last time\'s numbers one tap away, and new personal records after each workout', 'Weekly sets, a muscle body map, and an exercise search that forgives typos', 'In use by 4 people, with about 40 workouts and 360 sets logged so far'],
    },
    sl: {
      title: 'Gym Tracker',
      summary: 'Brezplačen dnevnik treningov, ki teče v brskalniku na telefonu in se kot aplikacija namesti na začetni zaslon, na Androidu in iPhonu.',
      points: ['Vsako serijo shrani sproti, najprej na telefon, zato deluje brez povezave', 'Časovnik počitka, številke od zadnjič z enim dotikom in novi osebni rekordi po vsakem treningu', 'Tedenske serije, zemljevid mišic in iskanje vaj, ki odpušča tipkarske napake', 'Uporabljajo ga 4 ljudje, doslej pa je zabeleženih okoli 40 treningov in 360 serij'],
    },
  },
  {
    id: 'blame-the-key', name: 'blame-the-key', lang: 'JavaScript', kind: { en: 'Video series', sl: 'Video serija' },
    hook: { en: 'Animated shorts rendered from script files', sl: 'Animirani videi, izrisani iz datotek s scenarijem' },
    stack: ['Node.js', 'HTML animation', 'Kokoro TTS'],
    live: 'https://www.youtube.com/@blamethekey', cta: 'watch',
    en: {
      title: 'Blame the Key',
      summary: 'Short animated videos about software architecture disasters, for YouTube Shorts, Instagram Reels and Facebook Reels.',
      points: ['Each reel is one script file; a Node tool renders the animation and voice into a video', 'Voice generated locally with the Kokoro text-to-speech model', 'Posts are scheduled to all three platforms from one place'],
    },
    sl: {
      title: 'Blame the Key',
      summary: 'Kratki animirani videi o katastrofah v programski arhitekturi, za YouTube Shorts, Instagram Reels in Facebook Reels.',
      points: ['Vsak video je ena datoteka s scenarijem; orodje v Nodu iz nje izriše animacijo in glas', 'Glas se ustvari lokalno z modelom za govor Kokoro', 'Objave so načrtovane na vse tri platforme z enega mesta'],
    },
  },
  {
    id: 'gigargb', name: 'gigargb', lang: 'Rust', kind: { en: 'Desktop app', sl: 'Namizna aplikacija' },
    hook: { en: 'Motherboard RGB over raw USB HID, no vendor software', sl: 'RGB matične plošče prek USB HID, brez programa proizvajalca' },
    stack: ['Rust', 'Tauri 2', 'USB HID'],
    code: 'https://github.com/tianiste/GigaRGB',
    en: {
      title: 'GigaRGB',
      summary: 'An RGB controller for my Gigabyte B450 motherboard that talks to its ITE IT8297 chip directly over USB HID, with no vendor software and no kernel driver.',
      points: ['Documented packet protocol and a pure, unit-tested Rust core', 'One device thread serializes all hardware access, behind an allowlist', 'Small Tauri 2 tray app; effects keep running in the controller after it closes'],
    },
    sl: {
      title: 'GigaRGB',
      summary: 'Upravljalnik RGB za mojo matično ploščo Gigabyte B450, ki se s čipom ITE IT8297 pogovarja neposredno prek USB HID, brez programa proizvajalca in brez gonilnika jedra.',
      points: ['Dokumentiran protokol paketov in čisto, s testi pokrito jedro v Rustu', 'Ena nit naprave zaporedno izvaja ves dostop do strojne opreme, za seznamom dovoljenih', 'Majhna Tauri 2 aplikacija v pladnju; učinki tečejo v krmilniku tudi, ko jo zaprete'],
    },
  },
  {
    id: 'avtoestetika', name: 'avtoestetika', lang: 'HTML', kind: { en: 'Client site', sl: 'Spletna stran za stranko' },
    hook: { en: 'Website for a local car detailing business', sl: 'Spletna stran za lokalno podjetje za nego vozil' },
    stack: ['HTML', 'CSS', 'JavaScript', 'GitHub Pages'],
    live: 'https://jslabe28.github.io/avtoestetika/index.html',
    en: {
      title: 'AvtoEstetika',
      summary: 'Website for a car detailing business in Žiri: services, a gallery of finished work, prices and booking.',
      points: ['Before and after slider for headlight restoration', 'Light and dark mode', 'Static site on GitHub Pages, so it loads fast and costs nothing to host'],
    },
    sl: {
      title: 'AvtoEstetika',
      summary: 'Spletna stran za podjetje za nego vozil v Žireh: storitve, galerija opravljenega dela, cenik in rezervacija.',
      points: ['Drsnik pred in po za obnovo žarometov', 'Svetli in temni način', 'Statična stran na GitHub Pages, zato se hitro naloži in gostovanje nič ne stane'],
    },
  },
];

// Three backend projects with real users first, then the rest of the shipped work,
// then the smaller builds. Each group must stay contiguous in ORDER.
const ORDER = ['um-calendar', 'cenko', 'skyprogression', 'ac-host', 'modpaddock', 'klassdeck', 'gym-tracker', 'movie-track', 'patchwatch', 'avtoestetika', 'blame-the-key', 'workout-tracker', 'load-balancer', 'caching-proxy', 'shell-go', 'gigargb', 'print-cam'];
PROJECTS.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
const groupOf = (p) => (p.featured ? 'featured' : p.live || p.download ? 'live' : 'code');
const GROUP_LABEL = { featured: 'work.groupFeatured', live: 'work.groupLive', code: 'work.groupCode' };

// Exact tag match for 'tag:a,b' queries (used by the skills list).
export const tagsOf = (p) => [p.lang, ...p.stack, ...(p.tags || [])].map((x) => x.toLowerCase());
export const hasTag = (p, wanted) => { const own = tagsOf(p); return wanted.some((w) => own.includes(w.toLowerCase())); };

const LANG_COLOR = { Go: '#79dac8', TypeScript: '#80a0ff', HTML: '#de935f', Python: '#e3c78a', Java: '#ff5189', 'C#': '#ae81ff', Rust: '#f09479', JavaScript: '#c6c684' };

const root = document.querySelector('[data-projects]');
if (root) init(root);

function init(root) {
  const input = root.querySelector('.picker-input');
  const list = root.querySelector('.picker-list');
  const count = root.querySelector('.picker-count');
  const preview = root.querySelector('.picker-preview');
  const actions = root.querySelector('.picker-actions');
  const stacked = matchMedia('(max-width: 860px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let shown = PROJECTS.slice();
  let active = 0;

  const matches = (p, q) => {
    if (!q) return true;
    if (q.toLowerCase().startsWith('tag:')) return hasTag(p, q.slice(4).split(',').map((x) => x.trim()).filter(Boolean));
    const text = [p.name, p.lang, p.hook.en, p.hook.sl, p.sl.title, p.kind.en, p.kind.sl, p.en.title, p.en.summary, p.sl.summary, ...p.stack].join(' ').toLowerCase();
    return q.toLowerCase().split(/\s+/).every((w) => text.includes(w));
  };

  function renderList() {
    const lang = getLang();
    const q = input.value.trim();
    shown = PROJECTS.filter((p) => matches(p, q));
    if (active >= shown.length) active = 0;
    count.textContent = `${shown.length} / ${PROJECTS.length}`;
    list.replaceChildren();
    if (!shown.length) {
      const li = document.createElement('li');
      li.className = 'picker-empty';
      li.textContent = t('work.empty').replace('{q}', q);
      list.append(li);
      preview.replaceChildren();
      actions.replaceChildren();
      return;
    }
    let lastGroup = null;
    shown.forEach((p, i) => {
      if (groupOf(p) !== lastGroup) {
        lastGroup = groupOf(p);
        const h = document.createElement('li');
        h.className = 'picker-group';
        h.setAttribute('role', 'presentation');
        h.textContent = t(GROUP_LABEL[lastGroup]);
        list.append(h);
      }
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.id = `proj-${p.id}`;
      li.className = 'picker-item' + (p.featured ? ' is-featured' : '');
      li.setAttribute('aria-selected', String(i === active));
      li.innerHTML = `<span class="caret" aria-hidden="true">${i === active ? '›' : ''}</span><span class="dot" style="background:${LANG_COLOR[p.lang] || '#bdbdbd'}" aria-hidden="true"></span><span class="txt"><span class="nm"></span><span class="hk"></span></span>`;
      li.querySelector('.nm').textContent = p[lang].title;
      li.querySelector('.hk').textContent = p.hook[lang];
      li.addEventListener('click', () => {
        active = i; renderList();
        if (stacked.matches) preview.closest('.pane').scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
        else input.focus();
      });
      list.append(li);
    });
    input.setAttribute('aria-activedescendant', `proj-${shown[active].id}`);
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    renderPreview(shown[active], lang);
  }

  function renderPreview(p, lang) {
    const c = p[lang];
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const frag = document.createDocumentFragment();
    const out = p.live || p.download;
    if (out) {
      const live = el('p', 'pv-live');
      const a = el('a', null, new URL(out).host.replace(/^www\./, '') + new URL(out).pathname.replace(/index\.html$/, '').replace(/\/$/, ''));
      a.href = out; a.rel = 'noopener'; a.target = '_blank';
      live.append(el('span', 'pv-live-dot'), document.createTextNode(t(p.cta === 'watch' ? 'work.watchAt' : p.live ? 'work.liveAt' : 'work.downloadAt') + ' '), a);
      frag.append(live);
    }
    const h = el('h3', 'pv-title', c.title);
    frag.append(h, el('p', 'pv-summary', c.summary));
    if (p.stats) {
      const st = el('dl', 'pv-stats');
      p.stats.forEach((x) => { const d = el('div'); d.append(el('dt', null, x[lang]), el('dd', null, x.n)); st.append(d); });
      frag.append(st, el('p', 'pv-source', t('work.statsSource')));
    }
    const ul = el('ul', 'pv-points');
    c.points.forEach((pt) => ul.append(el('li', null, pt)));
    frag.append(ul);
    if (p.cmd) {
      const pre = el('pre', 'pv-cmd');
      const code = el('code');
      code.append(el('span', 'pv-prompt', '$ '), document.createTextNode(p.cmd));
      pre.append(code);
      frag.append(pre);
    }
    const stack = el('ul', 'pv-stack');
    stack.setAttribute('aria-label', t('work.stack'));
    p.stack.forEach((s) => stack.append(el('li', null, s)));
    frag.append(stack);
    const links = el('div', 'pv-links');
    if (p.caseStudy) { const a = el('a', 'btn btn-ghost', t('work.case')); a.href = p.caseStudy; a.target = '_blank'; links.append(a); }
    if (p.download) { const a = el('a', 'btn', t('work.download')); a.href = p.download; a.rel = 'noopener'; a.target = '_blank'; links.append(a); }
    if (p.live) { const a = el('a', 'btn', t(p.cta === 'watch' ? 'work.watch' : 'work.live')); a.href = p.live; a.rel = 'noopener'; a.target = '_blank'; links.append(a); }
    if (p.code) { const a = el('a', 'link', t('work.code')); a.href = p.code; a.rel = 'noopener'; a.target = '_blank'; links.append(a); }
    else links.append(el('span', 'pv-private', t('work.private')));
    preview.replaceChildren(frag);
    preview.scrollTop = 0;
    actions.replaceChildren(links);
  }

  input.addEventListener('input', () => { active = 0; renderList(); });
  input.addEventListener('keydown', (e) => {
    const down = e.key === 'ArrowDown' || (e.ctrlKey && e.key === 'n');
    const up = e.key === 'ArrowUp' || (e.ctrlKey && e.key === 'p');
    if ((down || up) && shown.length) {
      e.preventDefault();
      active = (active + (down ? 1 : -1) + shown.length) % shown.length;
      renderList();
    } else if (e.key === 'Enter' && shown[active]) {
      e.preventDefault();
      const p = shown[active];
      window.open(p.live || p.download || p.code, '_blank', 'noopener');
    } else if (e.key === 'Escape') {
      input.value = ''; renderList();
    }
  });
  document.addEventListener('langchange', renderList);
  // the skills list asks for a filter, e.g. 'tag:react'
  document.addEventListener('picker:filter', (e) => { input.value = e.detail; active = 0; renderList(); });
  renderList();
}
