import { t } from './i18n.js';

const btn = document.querySelector('[data-copy]');
const status = document.querySelector('.copied');
if (btn && status) {
  let timer;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      status.textContent = t('contact.copied');
    } catch {
      status.textContent = t('contact.copyFailed');
    }
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; }, 2500);
  });
}
