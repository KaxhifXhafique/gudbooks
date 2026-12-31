(() => {
const S = window.SHOP, $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const KEY = 'gudbooks-cart', byId = Object.fromEntries(S.books.map(b => [b.id, b]));
let mem = [];
const get = () => { try { mem = JSON.parse(localStorage.getItem(KEY)) || [] } catch (e) {} return Array.isArray(mem) ? mem.filter(i => Object.hasOwn(byId, i)) : [] };
const set = a => { mem = a; try { localStorage.setItem(KEY, JSON.stringify(a)) } catch (e) {} paint() };
const money = n => S.currency + n.toFixed(2);
const paint = () => {
  const c = get(); $$('.badge').forEach(b => b.textContent = c.length);
  $$('[data-add]').forEach(b => { const on = c.includes(b.dataset.add); b.classList.toggle('in', on); if (b.dataset.label) b.textContent = on ? "View cart" : b.dataset.label; b.setAttribute("aria-pressed", on) });
  cart(c);
};
const drawer = $("#drawer"), over = $("#overlay"); let last;
const show = on => { drawer.classList.toggle("open", on); over.classList.toggle("open", on); if (on) { last = document.activeElement; $("#dx").focus() } else last?.focus() };
$("#dx").onclick = over.onclick = () => show(false);
$("#openCart").onclick = e => { if (!$("#rows")) { e.preventDefault(); show(true) } };
const tog = (b, p) => b.addEventListener("click", () => b.setAttribute("aria-expanded", p.classList.toggle("open")));
tog($("#burger"), $("#nav")); tog($(".dd-btn"), $(".dd"));
$("#sbtn").onclick = () => { const o = $("#sbar").classList.toggle("open"); $("#sbtn").setAttribute("aria-expanded", o); if (o) $("#hq").focus() };
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { if (drawer.classList.contains("open")) show(false); $("#sbar").classList.remove("open"); $(".dd").classList.remove("open") }
  if (e.key === "Tab" && drawer.classList.contains("open")) { const f = $$("a,button", drawer), a = f[0], z = f.at(-1); if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() } }
});
const hero = $("[data-slider]");
if (hero) { const s = $$(".slide", hero), d = $$(".dots button", hero); let i = 0, tm; const go = n => { i = n % s.length; s.forEach((x, k) => x.classList.toggle("on", k === i)); d.forEach((x, k) => x.classList.toggle("on", k === i)) };
  const run = () => { clearInterval(tm); if (!matchMedia("(prefers-reduced-motion:reduce)").matches) tm = setInterval(() => go(i + 1), 5000) };
  d.forEach((b, k) => b.onclick = () => { go(k); run() }); hero.onmouseenter = () => clearInterval(tm); hero.onmouseleave = run; run() }
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'), r = e.target.closest('[data-remove]'), n = e.target.closest('[data-now]');
  if (a) { const c = get(), id = a.dataset.add; if (!c.includes(id)) set([...c, id]); show(true) }
  if (r) set(get().filter(i => i !== r.dataset.remove));
  if (n) { const c = get(); if (!c.includes(n.dataset.now)) set([...c, n.dataset.now]); location.href = '/cart/' }
});
function cart(c) {
  const mk = () => c.map(id => {
    const b = byId[id], d = document.createElement('div'); d.className = 'row';
    const i = new Image(); i.src = b.cover; i.alt = '';
    const m = document.createElement('div'), a = document.createElement('a'), br = document.createElement('br'), x = document.createElement('button');
    a.href = '/book/' + id + '/'; a.textContent = b.title; x.type = 'button'; x.dataset.remove = id; x.textContent = 'Remove'; x.setAttribute('aria-label', 'Remove ' + b.title);
    m.append(a, br, x); const p = document.createElement('b'); p.textContent = money(b.price); d.append(i, m, p); return d;
  });
  const sum = money(c.reduce((s, i) => s + byId[i].price, 0)), e = document.createElement("p"); e.className = "none"; e.textContent = "Your cart is empty.";
  $("#drows").replaceChildren(...(c.length ? mk() : [e])); $("#dtotal").textContent = sum; $(".d-foot").hidden = !c.length;
  const box = $("#rows"); if (!box) return; box.replaceChildren(...mk());
  $('#empty').hidden = c.length > 0; $('#full').hidden = !c.length;
  $('#total').textContent = money(c.reduce((s, i) => s + byId[i].price, 0));
}
const form = $('#order');
if (form) form.addEventListener('submit', async e => {
  e.preventDefault(); const f = new FormData(form), v = k => (f.get(k) || '').toString().trim(), err = $('#err'), c = get(); err.hidden = true;
  const fail = m => { err.textContent = m; err.hidden = false };
  if (!c.length) return fail('Your cart is empty.');
  if (!v('name')) return fail('Please write your name.');
  if (v('phone').replace(/\D/g, '').length < 10) return fail('Please write your full WhatsApp number.');
  const d = new Date(), no = 'GB-' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  const msg = ['Hello GudBooks, I want to order these PDF books.', '', 'Order: ' + no, ...c.map((i, n) => (n + 1) + '. ' + byId[i].title + ' - ' + money(byId[i].price)), 'Total: ' + money(c.reduce((s, i) => s + byId[i].price, 0)), '', 'Name: ' + v('name'), 'WhatsApp: ' + v('phone'), v('email') ? 'Email: ' + v('email') : null, v('pay') ? 'Payment: ' + v('pay') : null, v('note') ? 'Note: ' + v('note') : null].filter(x => x !== null).join('\n');
  if (!S.whatsapp) return fail('Ordering is not open yet. Please check back soon.');
  const url = 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent(msg);
  $('#sent').hidden = false; $('#sent a').href = url;
  if (!window.open(url, '_blank')) location.href = url;
});
const list = $('#list');
if (list) {
  const cards = $$('.card', list), q = $('#q'), cat = $('#cat'), sort = $('#sort'), none = $('#none'), n = $('#n');
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const run = () => {
    const words = norm(q ? q.value : '').split(/\s+/).filter(Boolean), k = cat ? cat.value : ''; let shown = 0;
    const o = [...cards].sort((a, b) => ({ low: a.dataset.p - b.dataset.p, high: b.dataset.p - a.dataset.p, az: a.dataset.t.localeCompare(b.dataset.t) })[sort.value] || 0);
    o.forEach(c => { const ok = (!k || c.dataset.c === k) && words.every(w => norm(c.dataset.s).includes(w)); c.hidden = !ok; shown += ok; list.append(c) });
    none.hidden = shown > 0; n.textContent = shown + (shown === 1 ? ' book' : ' books');
  };
  const u = new URLSearchParams(location.search); if (q && u.get('q')) q.value = u.get('q');
  [q, cat, sort].forEach(x => x && x.addEventListener('input', run));
  if (q) q.form.addEventListener('submit', e => { e.preventDefault(); run() });
  run();
}
paint(); addEventListener('storage', paint); addEventListener('pageshow', paint);
})();
