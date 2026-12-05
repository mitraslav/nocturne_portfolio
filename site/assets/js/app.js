'use strict';
const data = window.PORTFOLIO || { artworks: [], projects: [] };
const translations = window.TRANSLATIONS;
let language = 'en'; // Always open in English, regardless of browser settings.
let currentFilter = 'all';
let direction = ['#development','#web'].includes(location.hash) ? 'development' : 'art';
let currentArtwork = null;
const t = key => translations[language][key] ?? translations.en[key] ?? key;
const localized = value => typeof value === 'string' ? value : (value?.[language] ?? value?.en ?? '');
const categories = () => ({ oil: t('oil'), pastel: t('pastel'), digital: t('digital'), drawing: t('drawing') });
const profilePhoto = document.querySelector('#profile-photo');
const portraitPlaceholder = document.querySelector('#portrait-placeholder');
const grid = document.querySelector('#art-grid');
const dialog = document.querySelector('#art-dialog');
const light = document.querySelector('#light');
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function safeLink(value) {
  try { const url = new URL(value, location.href); return ['http:', 'https:'].includes(url.protocol) ? url.href : null; }
  catch { return null; }
}
if (data.profile?.photo) {
  profilePhoto.addEventListener('load', () => { profilePhoto.hidden = false; portraitPlaceholder.hidden = true; });
  profilePhoto.addEventListener('error', () => { profilePhoto.hidden = true; portraitPlaceholder.hidden = false; });
  profilePhoto.src = data.profile.photo;
}
// Project the original photo into a canvas-shaped viewport. Source pixels are unchanged.
const photoObserver = new ResizeObserver(entries => entries.forEach(({target,contentRect}) => {
  const h = target._projection, w = contentRect.width;
  if (!h || !w) return;
  const [a,b,c,d,e,f,g,k] = h;
  target.querySelector('img').style.transform = `matrix3d(${a},${d},0,${g/w},${b},${e},0,${k/w},0,0,1,0,${c*w},${f*w},0,1)`;
}));
function artworkView(work) {
  const frame = el('div','artwork-viewport');
  frame.style.aspectRatio = work.ratio || 1;
  const image = el('img'); image.src = work.image;
  image.alt = localized(work.alt) || localized(work.title);
  if (work.projection) {
    frame.classList.add('projected-photo'); frame._projection = work.projection;
    photoObserver.observe(frame);
  }
  frame.append(image);
  const surround = el('div', 'gallery-frame');
  surround.style.setProperty('--art-ratio', work.ratio || 1);
  surround.append(frame); return surround;
}
function removePhotoObservers(parent) {
  parent.querySelectorAll('.projected-photo').forEach(frame => photoObserver.unobserve(frame));
}
function updateArtwork(work) {
  const mount = document.querySelector('#dialog-artwork');
  removePhotoObservers(mount); mount.replaceChildren(artworkView(work));
  document.querySelector('#dialog-title').textContent = localized(work.title);
  document.querySelector('#dialog-category').textContent = categories()[work.category] || t('work');
  document.querySelector('#dialog-description').textContent = localized(work.description);
  document.querySelector('#dialog-link').hidden = true;
}
function openArt(work) { currentArtwork = work; updateArtwork(work); dialog.showModal(); }
function renderGallery() {
  removePhotoObservers(grid); grid.replaceChildren();
  const works = (data.artworks || []).filter(work => currentFilter === 'all' || work.category === currentFilter);
  if (works.length) works.forEach(work => {
    const card = el('article', 'art-card');
    const button = el('button', 'art-image'); button.type = 'button';
    button.setAttribute('aria-label', t('view') + localized(work.title));
    button.append(artworkView(work)); button.addEventListener('click', () => openArt(work));
    const caption = el('div', 'art-caption');
    caption.append(el('h3', '', localized(work.title)), el('span', '', work.year || ''));
    card.append(button, caption, el('p', 'empty-caption', categories()[work.category] || '')); grid.append(card);
  });
  else Object.entries(categories()).filter(([key]) => currentFilter === 'all' || key === currentFilter).forEach(([key, label], index) => {
    const card = el('article', 'art-card'); const frame = el('div', 'empty-frame ' + key); frame.setAttribute('aria-hidden', 'true');
    frame.append(el('span', '', ['I', 'II', 'III'][index]));
    const caption = el('div', 'art-caption'); caption.append(el('h3', '', label), el('span', '', t('soon')));
    card.append(frame, caption, el('p', 'empty-caption', t('empty'))); grid.append(card);
  });
  document.querySelector('#gallery-status').textContent = works.length ? t('shown').replace('{n}', works.length) : t('noWorks').replace('{category}', currentFilter === 'all' ? t('all') : categories()[currentFilter]);
  document.querySelector('.gallery-note').hidden = (data.artworks || []).length > 0;
}
function renderProjects() {
  const projects = document.querySelector('#projects'); projects.replaceChildren();
  (data.projects || []).forEach(project => {
    const card = el('article', 'project'); const visual = el('div', 'project-visual'); visual.setAttribute('aria-hidden', 'true');
    const mini = el('div', 'mini-browser'); mini.append(el('div', 'mini-toolbar', '● ● ●'));
    const page = el('div', 'mini-page'); const title = el('p'); title.innerHTML = t('hero'); page.append(title);
    const monogram = el('div', 'mini-monogram', 'S'); page.append(monogram); mini.append(page); visual.append(mini);
    const content = el('div', 'project-content');
    content.append(el('p', 'eyebrow', localized(project.category)), el('h3', '', localized(project.title)), el('p', '', localized(project.description)));
    const tags = el('div', 'tags'); (project.tags || []).forEach(tag => tags.append(el('span', '', tag))); content.append(tags);
    const links = el('div', 'project-links');
    [['demo', 'openSite'], ['repository', 'code']].forEach(([field, key]) => {
      if (project[field] && safeLink(project[field])) {
        const link = el('a', 'text-link', t(key)); link.href = safeLink(project[field]); link.target = '_blank'; link.rel = 'noopener noreferrer'; links.append(link);
      }
    });
    if (project.kind === 'pagecraft') {
      const launch = el('button', 'text-link', localized(project.openLabel)); launch.type = 'button';
      launch.addEventListener('click', () => openPagecraft(project)); links.append(launch);
      visual.replaceChildren(); visual.classList.add('pagecraft-project-visual');
      const label = el('p', 'pagecraft-brand', 'PAGECRAFT');
      const sheets = el('div','pagecraft-sheets');
      for (let i=0;i<2;i++) { const sheet=el('div','pagecraft-sheet'); sheet.append(el('span','','✦')); for(let j=0;j<7;j++) sheet.append(el('i')); sheets.append(sheet); }
      visual.append(label,sheets,el('p','pagecraft-preview-label',localized(project.previewLabel)));
    }
    if (project.kind === 'eyetracking') {
      const launch=el('a','text-link',window.RESEARCH_COPY[language].open); launch.href='#research'; links.append(launch);
      visual.replaceChildren(); visual.classList.add('research-preview');
      visual.append(el('span','eyebrow','UX RESEARCH'),el('span','research-eye','◉'),el('strong','','2 × 2'),el('span','','Local / Global · Top / Bottom'));
      card.classList.add('research-card'); card.addEventListener('click',event=>{if(!event.target.closest('a,button')) location.hash='research';});
    }
    if (!links.children.length) links.append(el('p', 'subtle', t(project.kind === 'medical' ? 'projectPending' : 'here')));
    if (project.kind === 'medical') { visual.replaceChildren(el('p','medical-project-label','MedDiagnostic')); visual.append(el('p','subtle','Django · PostgreSQL'));  visual.append(el('p','subtle',t('projectPending'))); visual.classList.add('medical-visual'); }
    if (project.screenshots?.length) {
      visual.replaceChildren(); visual.removeAttribute('aria-hidden'); visual.classList.add('screenshot-visual');
      const frame = el('div', 'site-screenshot');
      const img = el('img'); img.loading = 'lazy'; frame.append(img);
      const choices = el('div', 'screenshot-choices');
      const buttons = project.screenshots.map((shot, i) => {
        const button = el('button', '', localized(shot.label)); button.type = 'button';
        button.addEventListener('click', () => select(i)); choices.append(button); return button;
      });
      function select(index) {
        const shot = project.screenshots[index]; img.src = shot.src;
        img.alt = 'MedDiagnostic — ' + localized(shot.label);
        buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
      }
      select(0); visual.append(frame, choices);
    }
    content.append(links); card.append(visual, content); projects.append(card);
  });
}
function setLight(on) {
  document.body.classList.toggle('warm', on);
  light.setAttribute('aria-pressed', String(on)); light.setAttribute('aria-label', t(on ? 'lightOff' : 'lightOn'));
  light.title = t(on ? 'lightOff' : 'lightOn');
}
function setLanguage(next) {
  if (!Object.hasOwn(translations, next)) return;
  language = next; document.documentElement.lang = next;
  document.title = t('title'); document.querySelector('meta[name="description"]').content = t('meta');
  document.querySelectorAll('[data-i18n]').forEach(node => { node.innerHTML = t(node.dataset.i18n); });
  ['aria-label', 'alt'].forEach(attribute => document.querySelectorAll('[data-i18n-' + attribute + ']').forEach(node => node.setAttribute(attribute, t(node.getAttribute('data-i18n-' + attribute)))));
  document.querySelectorAll('[data-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === next)));
  profilePhoto.alt = localized(data.profile?.photoAlt) || t('portrait');
  setLight(document.body.classList.contains('warm')); renderGallery(); renderProjects();
  applyDirection();
  if (window.renderResearch) window.renderResearch();
  if (dialog.open && currentArtwork) updateArtwork(currentArtwork);
}
function applyDirection() {
  const dev = direction === 'development';
  document.body.dataset.direction = direction;
  document.querySelector('#gallery').hidden = dev;
  document.querySelector('#web').hidden = !dev;
  document.querySelector('.creative-section').hidden = dev;
  document.querySelector('.manifesto').hidden = dev;
  const education = document.querySelector('#education');
  education.parentNode.insertBefore(education, document.querySelector(dev ? '.contact' : '.creative-section'));
  for (const [base, alternate] of [['role','devRole'],['lead','devLead'],['enter','devEnter'],['author','devAuthor']]) {
    document.querySelector('[data-i18n="' + base + '"]').textContent = t(dev ? alternate : base);
  }
  document.querySelector('.hero-actions .button').href = dev ? '#web' : '#gallery';
  document.querySelectorAll('[data-direction]').forEach(button => {
    const selected = button.dataset.direction === direction;
    button.setAttribute('aria-selected', String(selected)); button.tabIndex = selected ? 0 : -1;
  });
}
function selectDirection(next, updateURL = true) {
  direction = next; applyDirection();
  if (updateURL) history.pushState(null, '', '#' + next);
}
document.querySelectorAll('[data-direction]').forEach(button => {
  button.addEventListener('click', () => selectDirection(button.dataset.direction));
  button.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 'art' : event.key === 'End' ? 'development' : direction === 'art' ? 'development' : 'art';
    selectDirection(next); document.querySelector('#tab-' + next).focus();
  });
});
function directionFromHash() {
  if (['#development','#web'].includes(location.hash)) selectDirection('development', false);
  else if (['','#','#art','#gallery'].includes(location.hash)) selectDirection('art', false);
}
window.addEventListener('hashchange', directionFromHash);
window.addEventListener('popstate', directionFromHash);
// Reveal a hidden section before the browser follows an in-page link.
document.querySelectorAll('a[href="#gallery"],a[href="#web"]').forEach(link => link.addEventListener('click', () => selectDirection(link.getAttribute('href') === '#web' ? 'development' : 'art', false)));
document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.lang)));
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  currentFilter = button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(other => { const active = other === button; other.classList.toggle('active', active); other.setAttribute('aria-pressed', String(active)); });
  renderGallery();
}));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
light.addEventListener('click', () => { const on = !document.body.classList.contains('warm'); setLight(on); try { localStorage.setItem('portfolio-warm', String(on)); } catch {} });
document.querySelector('#print').addEventListener('click', () => window.print());
document.querySelector('#year').textContent = new Date().getFullYear();
try { setLight(localStorage.getItem('portfolio-warm') === 'true'); } catch {}
setLanguage('en');

