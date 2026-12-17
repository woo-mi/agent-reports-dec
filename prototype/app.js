import { sidebarMarkup, initSidebar } from './sidebar.js?v=57244c2f';
import { desktopReportMarkup, initDesktopReport } from './desktop-report.js?v=4bd6bf5e';
import { mobileReportMarkup, initMobileReport } from './mobile-report.js?v=fe83b487';

const viewStorageKey = 'agent-reports-dec.prototype.view.v1';
const themeStorageKey = 'agent-reports-dec.prototype.theme.v1';
function storedPreference(key) { try { return localStorage.getItem(key); } catch { return null; } }
function savePreference(key, value) { try { localStorage.setItem(key, value); } catch {} }
const validView = value => ['desktop', 'mobile'].includes(value);
const initialParams = new URLSearchParams(location.search);
let currentView = initialParams.get('view') || storedPreference(viewStorageKey);
if (!validView(currentView)) currentView = matchMedia('(max-width: 600px)').matches ? 'mobile' : 'desktop';
document.body.dataset.view = currentView;

document.querySelector('#app-sidebar').innerHTML = sidebarMarkup();
initSidebar();

const report = document.querySelector('#report');
function renderReportView() {
  document.body.dataset.view = currentView;
  report.innerHTML = currentView === 'mobile' ? mobileReportMarkup() : desktopReportMarkup();
  if (currentView === 'mobile') initMobileReport();
  else initDesktopReport();
  report.setAttribute('aria-label', report.querySelector('h1')?.textContent || 'Agent report');
  for (const button of document.querySelectorAll('[data-report-device]')) {
    button.setAttribute('aria-pressed', String(button.dataset.reportDevice === currentView));
  }
}
renderReportView();
const widthOptions = [968, 880, 720, 640];
const weightOptions = [700, 600, 500, 400];
const mobileDefaults = { title: 32, heading: 22, metric: 20, metricWeight: 700, cardMetric: 26, subheadingWeight: 600, metricLabel: 12, sectionGap: 56, cardsGap: 24, link: 14 };
const controlDefault = (control, view = currentView) => view === 'mobile' ? (mobileDefaults[control.param] ?? control.defaultValue) : control.defaultValue;
const settingParam = param => currentView === 'mobile' ? `m_${param}` : param;
const typographyControls = [
  { param: 'title', variable: '--report-title-size', options: [24, 32, 36, 40, 44, 48], defaultValue: 40, unit: 'px' },
  { param: 'titleWeight', variable: '--report-title-weight', options: weightOptions, defaultValue: 600 },
  { param: 'metric', variable: '--report-metric-size', options: [20, 24, 28, 30, 32, 33, 34, 36, 40, 48], defaultValue: 33, unit: 'px' },
  { param: 'metricWeight', variable: '--report-metric-weight', options: weightOptions, defaultValue: 600 },
  { param: 'cardMetric', variable: '--report-card-metric-size', options: [24, 26, 32, 33, 40, 48], defaultValue: 33, unit: 'px' },
  { param: 'cardMetricWeight', variable: '--report-card-metric-weight', options: weightOptions, defaultValue: 600 },
  { param: 'kpiTitle', variable: '--report-kpi-title-size', options: [12, 14, 16, 18, 20, 24], defaultValue: 14, unit: 'px' },
  { param: 'kpiTitleWeight', variable: '--report-kpi-title-weight', options: weightOptions, defaultValue: 500 },
  { param: 'metricLabel', variable: '--report-metric-label-size', options: [12, 13, 14, 15, 16], defaultValue: 13, unit: 'px' },
  { param: 'heading', variable: '--report-heading-size', options: [20, 22, 24, 26, 28, 30, 32, 40], defaultValue: 28, unit: 'px' },
  { param: 'headingWeight', variable: '--report-heading-weight', options: weightOptions, defaultValue: 600 },
  { param: 'subheading', variable: '--report-subheading-size', options: [14, 16, 18, 20, 24], defaultValue: 16, unit: 'px' },
  { param: 'subheadingWeight', variable: '--report-subheading-weight', options: weightOptions, defaultValue: 600 },
  { param: 'label', variable: '--report-label-size', options: [12.4, 13.2, 14, 16], defaultValue: 14, unit: 'px' },
  { param: 'labelWeight', variable: '--report-label-weight', options: weightOptions, defaultValue: 600 },
  { param: 't', variable: '--report-body-size', options: [14, 15, 16, 18, 20, 22, 24], defaultValue: 15, unit: 'px' },
  { param: 'bodyWeight', variable: '--report-body-weight', options: weightOptions, defaultValue: 400 },
  { param: 'sectionGap', variable: '--report-section-gap', options: [24, 32, 40, 48, 56, 64, 72, 80, 88, 96], defaultValue: 64, unit: 'px' },
  { param: 'cardsGap', variable: '--report-cards-gap', options: [16, 24, 32, 40, 48, 56, 64, 72], defaultValue: 16, unit: 'px' },
  { param: 'link', variable: '--report-link-size', options: [12, 13, 14, 15, 16, 18, 20], defaultValue: 13, unit: 'px' },
  { param: 'linkGap', variable: '--report-link-gap', options: [4, 6, 8, 12], defaultValue: 8, unit: 'px' },
  { param: 'linkWeight', variable: '--report-link-weight', options: weightOptions, defaultValue: 400 },
];

const fontFamilies = {
  inter: 'Inter, Arial, sans-serif',
  lora: 'Lora, Georgia, serif',
  'instrument-serif': '"Instrument Serif", Georgia, serif',
  'source-serif-4': '"Source Serif 4", Georgia, serif',
  newsreader: '"Newsreader", Georgia, serif',
  literata: '"Literata", Georgia, serif',
  'ibm-plex-serif': '"IBM Plex Serif", Georgia, serif',
};
const fontControls = [
  { param: 'titleFont', variable: '--report-title-font', weightVariable: '--report-title-weight' },
  { param: 'headingFont', variable: '--report-heading-font', weightVariable: '--report-heading-weight' },
];
const validFont = value => Object.hasOwn(fontFamilies, value) ? value : 'lora';
const toggleControls = [
  { param: 'labels', defaultValue: 'off' },
  { param: 'glyphs', defaultValue: 'off' },
  { param: 'mainDividers', defaultValue: 'on' },
  { param: 'subDividers', defaultValue: 'on' },
];

function validOption(value, options, fallback) {
  const number = Number(value);
  return options.includes(number) ? number : fallback;
}

const choiceControls = [
  { param: 'linkArrow', attribute: 'linkArrow', options: ['on', 'off'], defaultValue: 'on' },
  { param: 'linkUnderline', attribute: 'linkUnderline', options: ['hover', 'always'], defaultValue: 'hover' },
];

// Preserve settings in shared links without exposing editing controls.
function applyPrototypeSettings() {
  const params = new URLSearchParams(location.search);
  const width = validOption(params.get('w'), widthOptions, 640);
  document.getElementById('desktop-width-label').textContent = String(width);
  document.querySelector('[data-report-device="desktop"]').setAttribute('aria-label', `Desktop preview, ${width} pixels`);
  report.style.setProperty('--content-width', `${currentView === 'mobile' ? 390 : width}px`);
  for (const control of typographyControls) {
    const value = validOption(params.get(settingParam(control.param)), control.options, controlDefault(control));
    report.style.setProperty(control.variable, `${value}${control.unit || ''}`);
    if (control.param === 'metric') report.dataset.metricSize = value;
    if (control.param === 'cardMetric') report.dataset.cardMetricSize = value;
  }
  for (const control of fontControls) {
    const value = validFont(params.get(settingParam(control.param)));
    report.style.setProperty(control.variable, fontFamilies[value]);
    report.dataset[control.param] = value;
    if (value === 'instrument-serif') report.style.setProperty(control.weightVariable, '400');
  }
  for (const control of toggleControls) {
    const value = params.get(settingParam(control.param));
    report.dataset[control.param] = ['on', 'off'].includes(value) ? value : control.defaultValue;
  }
  for (const control of choiceControls) {
    const value = params.get(settingParam(control.param));
    report.dataset[control.attribute] = control.options.includes(value) ? value : control.defaultValue;
  }
}
window.addEventListener('popstate', () => {
  const view = new URLSearchParams(location.search).get('view');
  if (validView(view) && view !== currentView) {
    currentView = view;
    renderReportView();
    window.dispatchEvent(new Event('prototype-view-change'));
  }
  applyPrototypeSettings();
});
applyPrototypeSettings();

let toastTimeout;
function toast(message) {
  const node = document.querySelector('#toast');
  node.textContent = message;
  node.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { node.hidden = true; }, 2500);
}
const more = document.querySelector('#report-more');
const actionMenu = document.querySelector('#report-actions-menu');
function closeActions(restoreFocus = false) {
  actionMenu.hidden = true;
  more.setAttribute('aria-expanded', 'false');
  if (restoreFocus) more.focus();
}
async function copyReportLink() {
  closeActions();
  try {
    await navigator.clipboard.writeText(location.href.split('#')[0]);
    toast('Report link copied');
  } catch {
    toast('Copy the report link from your address bar');
  }
}
document.querySelector('#share-report').addEventListener('click', copyReportLink);
document.querySelector('#copy-link').addEventListener('click', copyReportLink);
document.querySelector('#print-report').addEventListener('click', () => { closeActions(); window.print(); });
more.addEventListener('click', () => {
  const opening = actionMenu.hidden;
  actionMenu.hidden = !opening;
  more.setAttribute('aria-expanded', String(opening));
  if (opening) actionMenu.querySelector('button').focus();
});
document.addEventListener('pointerdown', event => {
  if (!actionMenu.contains(event.target) && !more.contains(event.target)) closeActions();
});
more.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    actionMenu.hidden = false;
    more.setAttribute('aria-expanded', 'true');
    actionMenu.querySelector('button').focus();
  }
});
actionMenu.addEventListener('keydown', event => {
  if (event.key === 'Escape') { event.preventDefault(); closeActions(true); return; }
  const items = [...actionMenu.querySelectorAll('button')];
  const current = items.indexOf(document.activeElement);
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    items[(current + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
  }
});
actionMenu.addEventListener('focusout', event => {
  if (event.relatedTarget && !actionMenu.contains(event.relatedTarget) && event.relatedTarget !== more) closeActions();
});

for (const button of document.querySelectorAll('[data-report-device]')) {
  button.addEventListener('click', () => {
    if (button.dataset.reportDevice === currentView) return;
    currentView = button.dataset.reportDevice;
    savePreference(viewStorageKey, currentView);
    const url = new URL(location.href);
    url.searchParams.set('view', currentView);
    url.hash = '';
    history.replaceState(null, '', url);
    closeActions();
    renderReportView();
    applyPrototypeSettings();
    window.dispatchEvent(new Event('prototype-view-change'));
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
}

const themeToggle = document.getElementById('theme-toggle');
function applyTheme(theme, persist = false) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.body.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
  themeToggle.setAttribute('aria-pressed', String(next === 'dark'));
  themeToggle.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  for (const icon of themeToggle.querySelectorAll('[data-theme-icon]')) {
    icon.toggleAttribute('hidden', icon.dataset.themeIcon !== next);
  }
  for (const button of document.querySelectorAll('.owl-profile-theme-options button')) {
    const selected = button.getAttribute('aria-label') === `${next === 'dark' ? 'Dark' : 'Light'} theme`;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  }
  if (persist) savePreference(themeStorageKey, next);
}
applyTheme(storedPreference(themeStorageKey));
themeToggle.addEventListener('click', () => applyTheme(document.body.dataset.theme === 'dark' ? 'light' : 'dark', true));
for (const [label, theme] of [['Light theme', 'light'], ['Dark theme', 'dark']]) {
  const button = document.querySelector(`.owl-profile-theme-options [aria-label="${label}"]`);
  if (!button) continue;
  button.disabled = false;
  button.removeAttribute('aria-disabled');
  button.addEventListener('click', () => applyTheme(theme, true));
}
