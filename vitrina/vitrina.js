'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Счётчик заходов, тот же, что в /les/. На странице /voron/ его быть не должно: в её ссылках пароли вайфая.
const COUNT = location.hostname === 'vladislavvest.github.io' && !/[?&]proba/.test(location.search) && !navigator.webdriver;
function count(name, page) {
  if (!COUNT) return;
  try {
    const q = new URLSearchParams({ p: name, t: page || name, rnd: Math.random().toString(36).slice(2, 8) });
    if (page) {
      const from = (location.search.match(/[?&]ot=([a-z0-9-]{1,20})/) || [])[1];
      const ref = from || (document.referrer ? new URL(document.referrer).hostname : '');
      if (ref) q.set('r', ref);
    } else q.set('e', 'true');
    const url = 'https://vestimo.goatcounter.com/count?' + q;
    if (!(navigator.sendBeacon && navigator.sendBeacon(url))) new Image().src = url;
  } catch (e) {}
}
count('/', 'Витрина');

// Кнопки «Скачать»: по умолчанию ведут на страницу выпуска, а когда GitHub ответил, сразу на сам файл.
async function latest(a) {
  const repo = a.dataset.repo, key = 'vypusk-' + repo;
  try {
    let url = sessionStorage.getItem(key);
    if (!url) {
      const r = await fetch(`https://api.github.com/repos/VladislavVest/${repo}/releases/latest`);
      if (!r.ok) return;
      const file = (await r.json()).assets.find(f => /\.(apk|exe)$/i.test(f.name));
      if (!file) return;
      url = file.browser_download_url; sessionStorage.setItem(key, url);
    }
    if (url.startsWith('https://github.com/VladislavVest/')) { a.href = url; a.dataset.file = '1'; }
  } catch (e) {}
}
const downloads = $$('[data-repo]');
if ('IntersectionObserver' in window) {
  const eye = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { eye.unobserve(x.target); latest(x.target); } }), { rootMargin: '600px' });
  downloads.forEach(a => eye.observe(a));
} else downloads.forEach(latest);

let hide;
function toast(text) {
  const t = $('#toast'); t.hidden = false; t.textContent = text;
  clearTimeout(hide); hide = setTimeout(() => t.hidden = true, 9000);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-n]'); if (!a) return;
  count(a.dataset.n);
  if (!a.dataset.file) return;
  if (/\.exe$/i.test(a.href)) toast('Файл скачивается. Если Windows насторожится, нажми «Подробнее», потом «Выполнить в любом случае».');
  else if (/Android/i.test(navigator.userAgent)) toast('Файл скачивается. Открой его, разреши установку и вернись назад.');
  else toast('Это файл для телефона. Открой эту страницу на Android, так проще.');
});

function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

// Тыквы-дела
const beds = $$('.row button');
beds.forEach(b => {
  const img = b.querySelector('img'), whole = img.getAttribute('src'), burst = whole.replace('.webp', '-hlop.webp');
  b.addEventListener('pointerenter', () => { new Image().src = burst; }, { once: true });
  b.onclick = () => {
    const done = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', done); img.src = done ? burst : whole; replay(img, 'hlop');
    const left = beds.filter(x => x.getAttribute('aria-pressed') !== 'true').length;
    $('#dela').textContent = ['Все дела сделаны. Можно пить чай', 'Осталось одно', 'Осталось два', 'Три дела на сегодня. Лопни любую'][left];
  };
});

// Ворон из Crowbox говорит свои фразы из приложения
const KAR = ['Скриншот без папки как ворон без гнезда. Грустно и сквозит', 'Кар. Это было глубокомысленное кар',
  'Вчера я нашёл блестящую крышечку. Это был лучший вторник в моей жизни', 'Ворон ворону скрин не выклюет',
  'Секретная папка? Я вообще в другую сторону смотрел', 'Каждый промокод мечтает быть использованным вовремя',
  'Иногда я притворяюсь веткой. Никто не догадывается', 'Чтобы найти скрин, надо сначала его потерять',
  'Кар-кар-кар значит «где мой сыр»', 'Я не ворую. Я собираю коллекцию чужих вещей'];
let said = 0;
$('#voron').onclick = e => { $('#kar').textContent = KAR[said++ % KAR.length]; replay(e.currentTarget, 'hop'); };

// Карл моргает и дышит сам (css), изредка машет, а на касание говорит свои фразы из KAR-L
const KARL = [['Кар! Эль потом, сначала интернет', 'mashet'],
  ['Умею чинить интернет и грызть печенье. С печеньем пока выходит лучше', 'ura'],
  ['Пакет с пакетами, Карл! А в нём ещё пакет!', 'plechi'],
  ['Под каской у меня мысли. Иногда сухарик', 'mashet'],
  ['Понедельник, Карл! Опять! Он же был на прошлой неделе', 'plechi'],
  ['Гладить ворона можно бесплатно и без регистрации', 'ura'],
  ['Каску ношу для солидности. Голова у меня и так крепкая', 'mashet'],
  ['Чай остыл, Карл! Я же только на минуточку отошёл', 'plechi'],
  ['Блестящее люблю. Фольга от шоколадки тоже драгоценность', 'ura'],
  ['Интернет пропал, Карл! Интернет!', 'mashet']];
const karl = $('#karlik'), kukla = karl.querySelector('.kukla'), poza = karl.querySelector('.poza'), pozy = {};
let skazal = 0, back, seen = false;
const mashet = () => { replay(kukla, 'mashet'); };
kukla.addEventListener('animationend', e => { if (e.animationName === 'mashet') kukla.classList.remove('mashet'); });
function stay() { poza.hidden = true; kukla.hidden = false; }
function load() { for (const n of ['ura', 'plechi']) if (!pozy[n]) { const i = pozy[n] = new Image(); i.src = `vitrina/karl-${n}.webp`; } }
karl.onclick = () => {
  const [text, move] = KARL[skazal++ % KARL.length], pic = pozy[move];
  $('#slovo').textContent = text; clearTimeout(back); stay(); replay(karl, 'hop');
  if (pic && pic.complete && pic.naturalWidth) { poza.src = pic.src; poza.hidden = false; kukla.hidden = true; back = setTimeout(stay, 2600); } else mashet();
};
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => { const first = e.isIntersecting && !seen; seen = e.isIntersecting; if (first) { load(); setTimeout(mashet, 500); } }, { threshold: .5 }).observe(karl);
  setInterval(() => { if (seen && !document.hidden && !kukla.hidden) mashet(); }, 7000);
}

// Тыква в шапке: касание тушит огонь, ещё одно зажигает
let gorit = true, veter = 0;
$('#ogon').onclick = e => {
  gorit = !gorit; e.currentTarget.setAttribute('aria-pressed', gorit); $('.bird').classList.toggle('pogas', !gorit);
};

// Искры от тыквы и порывы ветра, только пока шапка на экране
if (!calm) (() => {
  const c = $('#iskry'), x = c.getContext('2d'), top = $('.top'), bird = $('.bird'); let W, H, box, on = false, was = 0, sled = 0, duet = -1e5;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2), t = top.getBoundingClientRect(), b = bird.getBoundingClientRect();
    W = t.width; H = t.height; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    box = { x: b.left - t.left + b.width * .52, y: b.top - t.top + b.height * .78, w: b.width * .22 };
  };
  const born = s => Object.assign(s, { x: box.x + (Math.random() * 2 - 1) * box.w, y: box.y, v: 14 + Math.random() * 26, r: .7 + Math.random() * 1.5, a: 0, t: 5 + Math.random() * 6, p: Math.random() * 6 });
  size(); addEventListener('resize', size);
  const all = Array.from({ length: 22 }, () => { const s = born({}); s.a = Math.random() * s.t; s.y -= s.v * s.a; return s; });
  const draw = now => {
    if (!on) return;
    if (!sled) sled = now + 4500;
    if (now > sled) { sled = now + 9000 + Math.random() * 9000; replay($('.poryv'), 'duet'); duet = now; }
    const k = (now - duet) / 3600; veter = k > 0 && k < 1 ? Math.sin(Math.PI * k) * 95 : 0;
    const dt = Math.min((now - was) / 1000, .05); was = now; x.clearRect(0, 0, W, H);
    for (const s of all) {
      if ((s.a += dt) > s.t) { if (!gorit) { s.a = s.t; continue; } born(s); }
      s.y -= s.v * dt; s.x += (Math.sin(s.a * 1.3 + s.p) * 9 + veter) * dt;
      x.globalAlpha = Math.sin(Math.PI * s.a / s.t) * .85; x.fillStyle = '#ffb04a';
      x.beginPath(); x.arc(s.x, s.y, s.r, 0, 7); x.fill();
    }
    requestAnimationFrame(draw);
  };
  new IntersectionObserver(([e]) => { const was0 = on; on = e.isIntersecting; if (on && !was0) { was = performance.now(); requestAnimationFrame(draw); } }).observe(top);
})();
