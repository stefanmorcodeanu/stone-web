// The only place to set links. Leave a value empty ('') while there is none:
// the store buttons then open a small "Coming soon", and the footer link stays out.
const CONFIG = {
  APP_STORE_URL: '',
  PLAY_STORE_URL: '',
  CONTACT_EMAIL: '',
  TERMS_URL: '',
};

const STORES = { ios: CONFIG.APP_STORE_URL, android: CONFIG.PLAY_STORE_URL };
const device = document.documentElement.dataset.device; // 'ios', 'android' or 'desktop', set in <head>

// Same look and words, as a link to the store or, while there is no link, a button that says "Coming soon".
function setStore(el, id) {
  const next = document.createElement(STORES[id] ? 'a' : 'button');
  next.className = el.className;
  next.append(...el.childNodes);
  if (el.dataset.store) next.dataset.store = id;
  if (el.hasAttribute('aria-label')) next.setAttribute('aria-label', el.getAttribute('aria-label'));
  if (STORES[id]) {
    next.href = STORES[id];
  } else {
    next.type = 'button';
    next.setAttribute('popovertarget', `soon-${id}`);
  }
  el.replaceWith(next);
}
for (const el of document.querySelectorAll('.store')) if (STORES[el.dataset.store]) setStore(el, el.dataset.store);

if (device !== 'desktop') {
  // The visitor's own store comes first, for the keyboard too.
  for (const group of document.querySelectorAll('.stores')) group.prepend(group.querySelector(`[data-store="${device}"]`));
  // Phones: plan buttons open that phone's store. Computers: they keep going to #download.
  for (const el of document.querySelectorAll('.plan-button')) setStore(el, device);
}

// Put "Coming soon" above the button that opens it, or below when there is no room.
document.addEventListener('click', (event) => {
  const button = event.target.closest('[popovertarget]');
  if (!button) return;
  const soon = document.getElementById(button.getAttribute('popovertarget'));
  const box = button.getBoundingClientRect();
  const below = box.top < 90;
  const half = Math.min(150, innerWidth / 2);
  soon.classList.add('is-placed');
  soon.classList.toggle('is-below', below);
  soon.style.left = `${scrollX + Math.max(half, Math.min(innerWidth - half, box.left + box.width / 2))}px`;
  soon.style.top = `${scrollY + (below ? box.bottom + 10 : box.top - 10)}px`;
}, true);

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
