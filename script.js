// Header: scroll state and mobile navigation.
const header = document.querySelector('header');
const bar = header.firstElementChild;
const menu = header.querySelector('button');
const mobileNav = header.lastElementChild;
let menuOpen = false;
function updateHeader() {
  const scrolled = window.scrollY > 20;
  const solid = scrolled || menuOpen;
  header.classList.toggle('border-transparent', !solid);
  for (const cls of ['border-border/60', 'bg-background/80', 'backdrop-blur-md']) header.classList.toggle(cls, solid);
  bar.classList.toggle('h-16', scrolled);
  bar.classList.toggle('h-20', !scrolled);
  mobileNav.classList.toggle('grid-rows-[1fr]', menuOpen);
  mobileNav.classList.toggle('grid-rows-[0fr]', !menuOpen);
  menu.setAttribute('aria-expanded', String(menuOpen));
  menu.querySelector('path').setAttribute('d', menuOpen ? 'm18 6-12 12M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16');
}
menu.addEventListener('click', () => { menuOpen = !menuOpen; updateHeader(); });
mobileNav.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', () => { menuOpen = false; updateHeader(); }));
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();
// Reveal animations.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
} else document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
// FAQ: one expanded item at a time, with the first open initially.
const faqButtons = [...document.querySelectorAll('main button[aria-expanded]')];
function toggleFaq(button, open) {
  button.setAttribute('aria-expanded', String(open));
  const panel = button.nextElementSibling;
  panel.classList.toggle('grid-rows-[1fr]', open);
  panel.classList.toggle('grid-rows-[0fr]', !open);
  button.querySelector('path').setAttribute('d', open ? 'M5 12h14' : 'M12 5v14M5 12h14');
}
faqButtons.forEach(button => button.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') !== 'true';
  faqButtons.forEach(b => toggleFaq(b, b === button && open));
}));
// Keep the copyright year dynamic, as in the original.
const copyright = document.querySelector('footer').lastElementChild;
copyright.textContent = copyright.textContent.replace(/©\s*\d{4}/, '© ' + new Date().getFullYear());

// Visual navigation state and accessible mobile menu.
document.body.classList.add('motion-ready');
menu.setAttribute('aria-label', 'Abrir menu');
menu.addEventListener('click', () => menu.setAttribute('aria-label', menuOpen ? 'Fechar menu' : 'Abrir menu'));
function syncMobileMenu() { mobileNav.inert = !menuOpen; menu.setAttribute('aria-label', menuOpen ? 'Fechar menu' : 'Abrir menu'); }
syncMobileMenu();
menu.addEventListener('click', syncMobileMenu);
mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menuOpen = false; updateHeader(); syncMobileMenu(); }));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && menuOpen) { menuOpen = false; updateHeader(); syncMobileMenu(); menu.focus(); } });
window.matchMedia('(min-width: 1024px)').addEventListener('change', event => { if (event.matches) { menuOpen = false; updateHeader(); syncMobileMenu(); } });
const navLinks = [...header.querySelectorAll('nav a[href^="#"]')];
const navSections = [...document.querySelectorAll('main section[id]')].filter(s => navLinks.some(a => a.hash === '#' + s.id));
function highlightNavigation() {
  let current = navSections[0];
  for (const section of navSections) if (section.getBoundingClientRect().top <= 140) current = section;
  navLinks.forEach(a => { if (current && a.hash === '#' + current.id) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
}
let navFrame = 0;
window.addEventListener('scroll', () => { if (!navFrame) navFrame = requestAnimationFrame(() => { highlightNavigation(); navFrame = 0; }); }, { passive: true });
highlightNavigation();
