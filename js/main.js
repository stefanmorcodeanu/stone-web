// The only place to set links. Leave a value empty ('') while there is none:
// the store buttons then say "Coming soon", and the footer link stays out.
const CONFIG = {
  APP_STORE_URL: '',
  PLAY_STORE_URL: '',
  CONTACT_EMAIL: '',
  TERMS_URL: '',
};

const STORES = {
  ios: { url: CONFIG.APP_STORE_URL, get: 'Download for iPhone', also: 'Also on iPhone', soon: 'Coming soon on the App Store' },
  android: { url: CONFIG.PLAY_STORE_URL, get: 'Get it on Google Play', also: 'Also on Android', soon: 'Coming soon on Google Play' },
};
const device = document.documentElement.dataset.device; // 'ios', 'android' or 'desktop', set in <head>

// Makes `el` a link to the store, or quiet text while there is no link.
function setStore(el, store, label) {
  const next = document.createElement(store.url ? 'a' : 'span');
  next.className = el.className;
  next.classList.toggle('is-soon', !store.url);
  if (el.dataset.store) next.dataset.store = el.dataset.store;
  if (store.url) {
    next.href = store.url;
    next.append(...label);
  } else {
    next.textContent = store.soon;
  }
  el.replaceWith(next);
  return next;
}

function text(value, className) {
  const span = document.createElement('span');
  span.textContent = value;
  if (className) span.className = className;
  return span;
}

for (const group of document.querySelectorAll('.stores')) {
  for (const el of group.querySelectorAll('[data-store]')) {
    const id = el.dataset.store;
    const store = STORES[id];
    const second = device !== 'desktop' && device !== id;
    const next = setStore(el, store, second ? [text(store.also, 'to-1179'), text(store.get, 'from-1180')] : [text(store.get)]);
    if (id === device) group.prepend(next); // the visitor's own store comes first, for the keyboard too
  }
}

// Phones: plan buttons open that phone's store. Computers: they keep going to #download.
if (device !== 'desktop') {
  for (const el of document.querySelectorAll('.plan-button')) setStore(el, STORES[device], [text(el.textContent)]);
}

function addFooterLink(label, href) {
  const li = document.createElement('li');
  const a = document.createElement('a');
  a.href = href;
  a.textContent = label;
  li.append(a);
  document.querySelector('.site-footer ul').append(li);
}
if (CONFIG.TERMS_URL) addFooterLink('Terms', CONFIG.TERMS_URL);
if (CONFIG.CONTACT_EMAIL) addFooterLink('Contact', `mailto:${CONFIG.CONTACT_EMAIL}`);

// Menu. <dialog> keeps focus inside and closes on Escape. New browsers open it from the HTML alone
// (command="show-modal"); this covers the others.
const menu = document.getElementById('menu');
const menuButton = document.querySelector('.menu-button');
menuButton.addEventListener('click', () => { if (!menu.open) menu.showModal(); });
menu.addEventListener('click', (event) => {
  // A link, the close button, or the page behind the panel.
  if (event.target === menu || event.target.closest('a, button')) menu.close();
});
matchMedia('(min-width: 56.25em)').addEventListener('change', () => menu.close());

// One evening: arrow keys move one phone at a time.
const row = document.querySelector('.evening-row');
if (row) {
  const scrolls = () => row.scrollWidth > row.clientWidth + 1;
  const update = () => { if (scrolls()) row.tabIndex = 0; else row.removeAttribute('tabindex'); };
  new ResizeObserver(update).observe(row);
  row.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step || !scrolls() || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const [first, second] = row.querySelectorAll('li');
    row.scrollBy({ left: step * (second.offsetLeft - first.offsetLeft) });
  });
}
