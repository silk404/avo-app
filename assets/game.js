// The visitor's own level bar. Same rule as the App: moving past level n takes 100 + 50 x (n - 1) XP.
// Nothing is saved or sent: it lives only while the page is open.
const Game = (() => {
  const seen = new Set(); let xp = 0, streak = 0, timer;
  const $ = (s) => document.querySelector(s);
  const level = (total) => { let n = 1, left = total, need = 100; while (left >= need) { left -= need; n++; need = 100 + 50 * (n - 1) } return { n, left, need } };
  const pop = (el) => { if (!el) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop') };
  function draw() {
    const l = level(xp);
    if ($('#h-lvl')) { $('#h-lvl').textContent = l.n; $('#h-fill').style.width = 100 * l.left / l.need + '%'; $('#h-xp').textContent = xp }
    if ($('#h-flame')) $('#h-flame').textContent = streak;
    document.dispatchEvent(new CustomEvent('xp', { detail: { xp, ...l } }));
  }
  function say(text) {
    const t = $('.toast'); if (!t) return;
    t.querySelector('span').textContent = text; t.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 3800);
  }
  /** Points once per key, so a repeat never adds up (the App works the same way). */
  function earn(key, points, text) {
    if (seen.has(key)) return false; seen.add(key);
    const before = level(xp).n; xp += points; draw(); pop($('#c-xp'));
    const now = level(xp).n;
    if (now > before) { pop($('#c-lvl')); say(`Level ${now}. ${text || ''}`.trim()) } else if (text) say(`+${points} XP. ${text}`);
    return true;
  }
  const flame = (ok) => { streak = ok ? streak + 1 : 0; draw(); pop($('#c-flame')) };
  return { earn, flame, say, level, get xp() { return xp } };
})();
/** Tabs with arrow keys. onpick(index) runs on every choice, and once at the start with first = true. */
function tabs(list, onpick) {
  const all = [...list.querySelectorAll('[role=tab]')];
  const pick = (i, first) => { all.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1 }); onpick(i, !!first) };
  all.forEach((b, i) => {
    b.addEventListener('click', () => pick(i));
    b.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const n = (i + d + all.length) % all.length; all[n].focus(); pick(n);
    });
  });
  pick(0, true);
}
