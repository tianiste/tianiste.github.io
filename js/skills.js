import { t } from './i18n.js';
import { PROJECTS, hasTag } from './projects.js';

// Backend first and loudest; every item is backed by a project or a job on this page.
// `q` lists the project tags a click filters by; items with no project are plain text.
const GROUPS = [
  { key: 'skills.backend', tier: 'main', items: [
    { label: 'Go', q: ['go'], lead: true },
    { label: 'PostgreSQL', q: ['postgresql'] },
    { label: 'Redis', q: ['redis'] },
    { label: 'REST APIs', q: ['rest api'] },
    { label: 'SQL', q: ['sql', 'postgresql', 'sqlite', 'd1'] },
    { label: 'Docker', q: ['docker'] },
    { label: 'Gin', q: ['gin'] },
    { label: 'JWT and OAuth', q: ['jwt', 'oauth 2.1'] },
    { label: 'MCP servers', q: ['mcp'] },
    { label: 'CI/CD', q: ['github actions'] },
  ] },
  { key: 'skills.cloud', tier: 'mid', items: [
    { label: 'Cloudflare Workers', q: ['cloudflare workers'] },
    { label: 'D1', q: ['d1'] },
    { label: 'Azure', q: ['azure'] },
    { label: 'Supabase', q: ['supabase'] },
    { label: 'Vercel', q: ['vercel'] },
    { label: 'SQLite', q: ['sqlite'] },
    { label: 'MongoDB' },
  ] },
  { key: 'skills.languages', tier: 'mid', items: [
    { label: 'TypeScript', q: ['typescript'] },
    { label: 'Java', q: ['java'] },
    { label: 'C#', q: ['c#'] },
    { label: 'Python', q: ['python'] },
    { label: 'Rust', q: ['rust'] },
    { label: 'ASP.NET Core', q: ['asp.net core'] },
    { label: 'Spring Boot' },
  ] },
  { key: 'skills.systems', tier: 'mid', items: [
    { label: 'Modbus' }, { label: 'IEC-104' },
    { label: 'USB HID', q: ['usb hid'] },
    { label: 'WebRTC', q: ['webrtc'] },
  ] },
  { key: 'skills.frontend', tier: 'low', items: [
    { label: 'React', q: ['react'] }, { label: 'Next.js', q: ['next.js'] }, { label: 'Vue', q: ['vue'] },
    { label: 'Astro', q: ['astro'] }, { label: 'Tailwind CSS', q: ['tailwind css'] }, { label: 'PWAs', q: ['pwa'] },
    { label: 'Tauri', q: ['tauri 2'] }, { label: 'Three.js' },
  ] },
  { key: 'skills.tools', tier: 'low', items: [{ label: 'Neovim' }, { label: 'Git' }, { label: 'Claude Code' }] },
];

const root = document.querySelector('[data-skills]');
if (root) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  const pick = (item) => {
    document.dispatchEvent(new CustomEvent('picker:filter', { detail: 'tag:' + item.q.join(',') }));
    const work = document.getElementById('work');
    work.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
    if (matchMedia('(pointer: fine)').matches) setTimeout(() => document.getElementById('picker-input')?.focus({ preventScroll: true }), reduce.matches ? 0 : 600);
  };

  const render = () => {
    root.replaceChildren();
    for (const g of GROUPS) {
      const block = el('div', `skills-group tier-${g.tier}`);
      block.append(el('h3', 'skills-title', t(g.key)));
      const ul = el('ul', 'skills-list');
      for (const item of g.items) {
        const li = el('li');
        const n = item.q ? PROJECTS.filter((p) => hasTag(p, item.q)).length : 0;
        if (n) {
          const b = el('button', 'skill' + (item.lead ? ' skill-lead' : ''), item.label);
          b.type = 'button';
          b.title = t(n === 1 ? 'skills.showOne' : 'skills.show').replace('{n}', n);
          b.setAttribute('aria-label', `${item.label}: ${b.title}`);
          b.addEventListener('click', () => pick(item));
          li.append(b);
        } else {
          li.append(el('span', 'skill skill-plain', item.label));
        }
        ul.append(li);
      }
      block.append(ul);
      root.append(block);
    }
  };
  document.addEventListener('langchange', render);
  render();
}
