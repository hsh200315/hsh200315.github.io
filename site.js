const sidebar = document.querySelector('.sidebar');
const nav = document.querySelector('nav');
const navLinks = [...nav.querySelectorAll('a')];
const sections = navLinks.map(link => document.querySelector(link.hash));
const theme = document.querySelector('.theme');
const languages = document.querySelectorAll('[data-language]');
const filters = document.querySelectorAll('[data-filter]');

function remember(key, value) {
  try { localStorage.setItem(key, value); }
  catch { /* Private browsing may block storage. */ }
}

function updateLabels() {
  const ko = root.lang === 'ko';
  document.title = ko ? '한상훈 | 성균관대학교 Visual Computing Lab' : 'SangHoon Han | Visual Computing Lab, SKKU';
  document.querySelector('#about').ariaLabel = ko ? '소개' : 'About';
  nav.ariaLabel = ko ? '섹션' : 'Sections';
  theme.ariaLabel = ko ? '다크 모드' : 'Dark mode';
  theme.ariaPressed = String(root.dataset.theme === 'dark');
  for (const button of languages) {
    button.ariaPressed = String(button.dataset.language === root.lang);
  }
  for (const button of document.querySelectorAll('.close')) {
    button.ariaLabel = ko ? '닫기' : 'Close';
  }
  document.querySelector('.filters').ariaLabel = ko ? '프로젝트' : 'Projects';
  document.querySelector('#project-title').textContent = filters[1].ariaPressed === 'true'
    ? (ko ? '전체 프로젝트' : 'All Projects')
    : (ko ? '주요 프로젝트' : 'Featured Projects');
}

for (const button of languages) {
  button.addEventListener('click', () => {
    if (root.lang === button.dataset.language) return;
    const target = document.getElementById(location.hash.slice(1));
    const before = target?.getBoundingClientRect().top;
    root.lang = button.dataset.language;
    remember('language', root.lang);
    const url = new URL(location.href);
    url.searchParams.set('lang', root.lang);
    history.replaceState(null, '', url);
    updateLabels();
    if (target && Math.abs(before) < 120) {
      window.scrollBy({ top: target.getBoundingClientRect().top - before, behavior: 'instant' });
    }
  });
}
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  remember('theme', root.dataset.theme);
  updateLabels();
});
updateLabels();

for (const button of filters) {
  button.addEventListener('click', () => {
    document.querySelector('#other-projects').classList.toggle('expanded', button.dataset.filter === 'all');
    for (const filter of filters) filter.ariaPressed = String(button === filter);
    updateLabels();
  });
}

for (const button of document.querySelectorAll('[data-dialog]')) {
  const dialog = document.getElementById(button.dataset.dialog);
  button.addEventListener('click', () => {
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}
document.querySelector('#project-count').textContent = String(document.querySelectorAll('[data-project]').length).padStart(2, '0');
document.querySelector('#pub-count').textContent = String(document.querySelectorAll('.publication').length).padStart(2, '0');

// On shorter screens the profile can scroll up far enough to keep all links accessible.
function updateLayout() {
  const inset = parseFloat(getComputedStyle(root).getPropertyValue('--top'));
  const offset = Math.min(inset, innerHeight - sidebar.offsetHeight - inset);
  root.style.setProperty('--offset', offset + 'px');
  updateSection();
}

function updateSection() {
  const limit = Math.max(innerHeight * .23, 115);
  const last = window.scrollY + innerHeight >= root.scrollHeight - 3;
  const current = last ? sections.length - 1 : Math.max(0,
    sections.findLastIndex(section => section.getBoundingClientRect().top <= limit));
  for (const [i, link] of navLinks.entries()) {
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
new ResizeObserver(updateLayout).observe(sidebar);
new ResizeObserver(updateSection).observe(document.querySelector('main'));
window.addEventListener('resize', updateLayout);
window.addEventListener('scroll', updateSection, { passive: true });
window.addEventListener('pageshow', updateLayout);
updateLayout();
