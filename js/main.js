/* Bakebrewz v3 — own code. Motion system: Lenis + GSAP (ScrollTrigger, Draggable). */
gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin);

/* ---------- smooth scroll ---------- */
const lenis = new Lenis({ duration: 1.2, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); closeMenu(); lenis.scrollTo(target, { offset: -20 }); }
  });
});

/* ---------- header state ---------- */
const header = document.getElementById('siteHeader');
lenis.on('scroll', ({ scroll }) => header.classList.toggle('scrolled', scroll > 60));

/* ---------- menu overlay ---------- */
const overlay = document.getElementById('menuOverlay');
function closeMenu() { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true'); }
document.getElementById('menuBtn').addEventListener('click', () => { overlay.classList.add('open'); overlay.setAttribute('aria-hidden', 'false'); });
document.getElementById('menuClose').addEventListener('click', closeMenu);

/* ---------- hero: build repeating word rows (own implementation) ---------- */
document.querySelectorAll('.hero-title .row').forEach(rowEl => {
  const text = rowEl.dataset.word;
  for (let i = 0; i < 5; i++) {
    const s = document.createElement('span');
    s.className = 'copy ' + (i === 2 ? 'fill' : 'outline');
    s.textContent = text;
    if (i !== 2) s.setAttribute('aria-hidden', 'true');
    rowEl.appendChild(s);
  }
});
/* label: split into chars */
const label = document.getElementById('heroLabel');
label.innerHTML = label.textContent.split('').map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`).join('');

/* ---------- hero intro ---------- */
const path = document.getElementById('heroPath');
const pathLen = path.getTotalLength();
gsap.set(path, { strokeDasharray: pathLen, strokeDashoffset: pathLen });
const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
document.querySelectorAll('.hero-title .row').forEach((row, ri) => {
  const dir = ri % 2 ? 1 : -1;
  gsap.set(row.querySelectorAll('.outline'), { x: i => (i < 2 ? -1 : 1) * 320 * dir, opacity: 0 });
  gsap.set(row.querySelector('.fill'), { yPercent: 60, opacity: 0 });
  intro.to(row.querySelector('.fill'), { yPercent: 0, opacity: 1, duration: 0.9, ease: 'power4.out' }, 0.2 + ri * 0.14)
       .to(row.querySelectorAll('.outline'), { x: 0, opacity: 1, duration: 1.1, ease: 'power4.out', stagger: 0.06 }, 0.3 + ri * 0.14);
});
intro.from('.hero-label .ch', { yPercent: 120, opacity: 0, duration: 0.6, stagger: 0.028, ease: 'back.out(2)' }, 0.1)
     .to(path, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut' }, 0.2)
     .to('.float', { opacity: 1, scale: 1, duration: 1.1, ease: 'elastic.out(1, 0.55)', stagger: 0.12,
        startAt: { scale: 0.4 } }, 1.0)
     .from('.hero .ticket-btn', { y: 60, opacity: 0, duration: 0.7, ease: 'back.out(1.8)' }, 1.4);

/* hero scroll-away scrub: rows drift sideways in alternating directions */
const scrubTl = gsap.timeline({
  scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=80vh', scrub: 0.6 }
});
document.querySelectorAll('.hero-title .row').forEach((row, ri) => {
  scrubTl.to(row, { xPercent: ri % 2 ? 6 : -6, ease: 'none' }, 0);
});
scrubTl.to('.hero .ticket-btn', { yPercent: 40, opacity: 0, ease: 'none' }, 0)
       .to('.hero-label', { yPercent: -60, opacity: 0, ease: 'none' }, 0);

/* gentle float loop + parallax */
document.querySelectorAll('.float').forEach((el, i) => {
  gsap.to(el, { y: i % 2 ? 14 : -14, duration: 2.6 + i * 0.3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to(el, { yPercent: -parseFloat(el.dataset.speed) * 2.2, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.5 } });
});
gsap.to('.disc .e2', { y: -26, ease: 'none',
  scrollTrigger: { trigger: '.local', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
gsap.to('.disc .e3', { y: -18, ease: 'none',
  scrollTrigger: { trigger: '.local', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
gsap.fromTo('#conceptImg', { scale: 1.18 }, { scale: 1, ease: 'none',
  scrollTrigger: { trigger: '.concept', start: 'top bottom', end: 'center center', scrub: 0.5 } });

/* ---------- reveals ---------- */
document.querySelectorAll('.reveal').forEach(el => {
  gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 86%' } });
});
gsap.from('.town', { scale: 0, opacity: 0, duration: 0.7, ease: 'back.out(2.2)', stagger: 0.1,
  scrollTrigger: { trigger: '.local', start: 'top 65%' } });

/* local marquee content */
document.querySelectorAll('.marquee-track').forEach(track => {
  track.innerHTML = '<span>Fresh · Local · Daily · </span>'.repeat(6);
});

/* ---------- carousels ---------- */
document.querySelectorAll('.carousel').forEach(car => {
  const track = car.querySelector('.track');
  const bar = car.querySelector('.progress i');
  const max = () => Math.min(0, car.clientWidth - track.scrollWidth);
  const setBar = x => { bar.style.width = (12 + 88 * Math.abs(x / (max() || 1))) + '%'; };
  const drag = Draggable.create(track, {
    type: 'x', bounds: { minX: max(), maxX: 0 }, inertia: true, edgeResistance: 0.75,
    onDrag() { setBar(this.x); }, onThrowUpdate() { setBar(this.x); }
  })[0];
  window.addEventListener('resize', () => drag.applyBounds({ minX: max(), maxX: 0 }));
});

/* ---------- values tabs ---------- */
const TABS = [
  { img: 'assets/img/baker.jpg', title: 'Baked fresh daily',
    text: 'Breads, croissants and bakes come out of the oven in small batches through the day — never day-old, never rushed. When a batch sells out, the next one is already proofing.' },
  { img: 'assets/img/cake.jpg', title: 'Made to order',
    text: 'Celebration cakes and cupcake boxes are made for your occasion — your flavour, your message, your date. Order ahead on WhatsApp and pick up fresh from the counter.' },
  { img: 'assets/img/brew.jpg', title: 'Brewed right',
    text: 'Coffee and cold brews are made to order, one cup at a time, to sit right next to whatever came out of the oven. The signature sandwich plus a fresh brew is the house ritual.' }
];
const tabImg = document.getElementById('tabImg'), tabTitle = document.getElementById('tabTitle'), tabText = document.getElementById('tabText');
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const d = TABS[+btn.dataset.tab];
    gsap.timeline()
      .to([tabImg, tabTitle, tabText], { opacity: 0, y: 14, duration: 0.28, ease: 'power2.in', stagger: 0.04,
          onComplete() { tabImg.src = d.img; tabTitle.textContent = d.title; tabText.textContent = d.text; } })
      .to([tabImg, tabTitle, tabText], { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05 });
  });
});

/* ---------- order box ---------- */
const box = [];
const orderBar = document.getElementById('orderBar'), orderText = document.getElementById('orderText'),
      orderSend = document.getElementById('orderSend');
function renderBox() {
  orderText.textContent = box.length ? `Your box: ${box.length} item${box.length > 1 ? 's' : ''}` : 'Your box is empty';
  orderSend.href = 'https://wa.me/919163532292?text=' + encodeURIComponent("Hi Bakebrewz! I'd like to order: " + box.join(', '));
  orderBar.classList.toggle('show', box.length > 0);
}
document.querySelectorAll('.add').forEach(btn => {
  btn.addEventListener('click', () => {
    box.push(btn.dataset.name);
    btn.classList.add('added'); btn.textContent = 'Added ✓';
    gsap.fromTo(btn, { scale: 0.94 }, { scale: 1, duration: 0.45, ease: 'elastic.out(1,0.5)' });
    setTimeout(() => { btn.classList.remove('added'); btn.textContent = 'Add +'; }, 1400);
    renderBox();
  });
});
document.getElementById('bagBtn').addEventListener('click', () => {
  if (box.length) window.open(orderSend.href, '_blank');
  else lenis.scrollTo('#menu');
});
renderBox();
