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

  // The story on large screens: the step whose text has reached the middle of the screen is the active one.
  // The layout and all movement are in css/style.css; scrolling stays the browser's own.
  const evening = row.closest('.evening');
  const steps = [...row.querySelectorAll('.step')];
  const dots = [...row.querySelectorAll('.evening-nav button')];
  const reached = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) reached[isIntersecting ? 'add' : 'delete'](target);
    const active = Math.max(0, reached.size - 1);
    evening.dataset.step = active;
    dots.forEach((dot, i) => { if (i === active) dot.setAttribute('aria-current', 'step'); else dot.removeAttribute('aria-current'); });
    if (active === steps.length - 1) evening.classList.add('has-stone');
  }, { rootMargin: '9999999px 0px -50% 0px' }); // everything above the middle counts, however fast the scroll
  steps.forEach((step) => observer.observe(step));
  dots.forEach((dot, i) => dot.addEventListener('click', () => {
    const box = steps[i].getBoundingClientRect();
    scrollBy({ top: box.top + box.height / 2 - innerHeight / 2 + 1, behavior: 'smooth' });
  }));

  // Swipe row, for browsers without scroll-driven animations: same sizes as in css/style.css.
  if (!CSS.supports('animation-timeline: view(inline)')) {
    const swipes = matchMedia('(max-width: 73.6875em) and (prefers-reduced-motion: no-preference)');
    const items = [...row.querySelectorAll('li')];
    let frame = 0;
    const draw = () => {
      frame = 0;
      const view = row.getBoundingClientRect();
      const boxes = items.map((li) => li.getBoundingClientRect());
      items.forEach((li, i) => {
        const shown = Math.min(boxes[i].right, view.right) - Math.max(boxes[i].left, view.left);
        const part = Math.max(0, Math.min(1, shown / boxes[i].width));
        li.firstElementChild.style.transform = swipes.matches && part < 1 ? `scale(${0.94 + 0.06 * part})` : '';
      });
    };
    const queue = () => { frame ||= requestAnimationFrame(draw); };
    row.addEventListener('scroll', queue, { passive: true });
    swipes.addEventListener('change', queue);
    addEventListener('resize', queue);
    queue();
  }
}

// What will you start? Pick a goal, choose the minutes, see what a year adds up to.
const GOALS = {
  'Read': 'of reading',
  'Stretch': 'of stretching',
  'Write': 'of writing',
  'Study': 'of studying',
  'Learn a language': 'of learning a language',
  'Practice an instrument': 'of practice',
  'Meditate': 'of meditation',
};
const year = document.querySelector('.year');
if (year) {
  const slider = year.querySelector('input');
  const status = year.querySelector('[role="status"]');
  let goal = 'Read';
  let timer = 0;

  const show = () => {
    const total = slider.value * 260; // five days a week, 52 weeks
    const rest = total % 60;
    const part = (slider.value - slider.min) / (slider.max - slider.min);
    // The line fills to the middle of the thumb.
    slider.style.setProperty('--fill', `calc(14px + (100% - 28px) * ${part})`);
    slider.setAttribute('aria-valuetext', `${slider.value} minutes`);
    year.querySelector('.year-minutes').textContent = `${slider.value} min`;
    year.querySelector('.year-total').textContent = `${Math.floor(total / 60)} h${rest ? ` ${rest} min` : ''}`;
    year.querySelector('.year-goal').textContent = GOALS[goal];
  };
  // Screen readers hear the result once it has settled, not every step on the way.
  const announce = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      status.textContent = `${year.querySelector('.year-total').textContent.replace('h', 'hours').replace('min', 'minutes')} ${year.querySelector('.year-of').textContent}`;
    }, 600);
  };

  const buttons = [...document.querySelectorAll('.goals li')].map((li) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(...li.childNodes);
    li.append(button);
    li.classList.add('is-choice');
    const name = button.querySelector('.activity').textContent;
    button.setAttribute('aria-pressed', name === goal);
    button.addEventListener('click', () => {
      goal = name;
      for (const other of buttons) other.setAttribute('aria-pressed', other === button);
      slider.value = parseInt(button.querySelector('.minutes').textContent, 10);
      show();
      announce();
    });
    return button;
  });
  slider.addEventListener('input', show);
  slider.addEventListener('change', announce);
  show();
}

// Everything below is movement. The looks, the distances and the "less motion" rules are in css/style.css.
const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');
if (hero) {
  // Header: after the hero it stays at the top, leaves on the way down and comes back on the way up.
  let last = scrollY;
  const stick = (on) => {
    header.style.transition = 'none'; // changing place is not a movement
    header.classList.toggle('is-stuck', on);
    header.classList.toggle('is-hidden', on);
    header.getBoundingClientRect();
    header.style.transition = '';
  };
  const moveHeader = () => {
    const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight));
    const stuck = header.classList.contains('is-stuck');
    if (y < 100) {
      if (stuck) stick(false);
    } else if (Math.abs(y - last) < 6) {
      return;
    } else {
      const past = y > hero.offsetHeight - 60;
      if (past && !stuck) stick(true);
      // Never away while the keyboard is in it.
      header.classList.toggle('is-hidden', header.classList.contains('is-stuck') && (!past || y > last) && !header.querySelector(':focus-visible'));
      if (!past && stuck) setTimeout(() => {
        if (header.classList.contains('is-hidden') && scrollY <= hero.offsetHeight - 60) stick(false);
      }, 300);
    }
    last = y;
  };
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  // Browsers without scroll-driven animations: the hero, the phones in their trays and the last stone.
  const inView = new Set();
  const drift = () => {
    for (const el of inView) {
      const box = el.getBoundingClientRect();
      const part = (from, to) => Math.max(0, Math.min(1, (from - box.top) / (from - to)));
      let px;
      if (el === hero) px = 60 * part(Math.min(0, innerHeight - box.height), -box.height);
      else if (el.matches('.tile')) px = 24 * (1 - part(innerHeight, -box.height));
      else px = -20 * (1 - part(innerHeight, Math.min(innerHeight - box.height, innerHeight - 1)));
      el.style.setProperty('--drift', `${px.toFixed(1)}px`);
    }
  };
  let frame = 0;
  const queue = () => { frame ||= requestAnimationFrame(() => { frame = 0; moveHeader(); drift(); }); };
  if (!CSS.supports('animation-timeline: view()')) {
    const watcher = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) inView[isIntersecting ? 'add' : 'delete'](target);
      queue();
    }, { rootMargin: '200px' }); // in place before they show
    for (const el of [hero, ...document.querySelectorAll('.tile, .closing')]) watcher.observe(el);
  }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  queue();

  // Small looks like nothing: the stones arrive once, and the sessions count up with them.
  const wideStones = document.querySelector('.count-wide');
  const rows = [...document.querySelectorAll('.count-list li')];
  const wide = matchMedia('(min-width: 73.75em)');
  const countUp = (num, wait) => {
    const start = performance.now() + wait;
    const step = (now) => {
      const part = Math.max(0, Math.min(1, (now - start) / 700));
      if (part === 1) { num.removeAttribute('data-now'); return; }
      num.dataset.now = Math.round(num.textContent * (1 - (1 - part) ** 3));
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const enter = (el, wait) => {
    entrances.unobserve(el);
    if (!el.classList.contains('will-enter')) return;
    el.style.setProperty('--wait', `${wait}ms`);
    el.classList.replace('will-enter', 'enters');
    const num = el.querySelector('.num');
    if (num) countUp(num, wait);
  };
  const entrances = new IntersectionObserver((entries) => {
    const arrived = entries.filter((entry) => entry.intersectionRatio >= .5).map((entry) => entry.target);
    if (wide.matches) {
      if (arrived.includes(wideStones)) [wideStones, ...rows].forEach((el, i) => enter(el, i && [0, 120, 200, 320][i - 1]));
    } else {
      arrived.forEach((el, i) => enter(el, i * 120));
    }
  }, { threshold: .5, rootMargin: '9999999px 0px -8% 0px' }); // what is already above counts as arrived
  for (const el of [wideStones, ...rows]) {
    if (el.getBoundingClientRect().top <= innerHeight) continue; // in view already: leave it alone
    const text = el.querySelector('p');
    const sessions = text && /^\d+(?= sessions)/.exec(text.textContent);
    if (sessions) {
      // The real number stays in the page for screen readers; the counting one is drawn over it.
      const num = document.createElement('span');
      num.className = 'num';
      num.textContent = sessions[0];
      num.dataset.now = 0;
      text.firstChild.splitText(sessions[0].length);
      text.firstChild.replaceWith(num);
    }
    el.classList.add('will-enter');
    entrances.observe(el);
  }
  // The other layout: show everything as it is.
  wide.addEventListener('change', () => [wideStones, ...rows].forEach((el) => {
    el.classList.remove('will-enter', 'enters');
    el.querySelector('.num')?.removeAttribute('data-now');
  }));

  // Trays turn a little toward the mouse.
  for (const tile of document.querySelectorAll('.tile')) {
    const turn = (x, y) => { tile.style.setProperty('--x', x.toFixed(2)); tile.style.setProperty('--y', y.toFixed(2)); };
    tile.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const box = tile.getBoundingClientRect();
      tile.classList.add('is-tilted');
      turn(Math.max(-1, Math.min(1, (event.clientX - box.left) / box.width * 2 - 1)), Math.max(-1, Math.min(1, (event.clientY - box.top) / box.height * 2 - 1)));
    });
    tile.addEventListener('pointerleave', () => { tile.classList.remove('is-tilted'); turn(0, 0); });
  }
}
