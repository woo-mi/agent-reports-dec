import { sidebarMarkup, initSidebar } from './sidebar.js?v=57244c2f';
import { desktopReportMarkup, initDesktopReport } from './desktop-report.js?v=a073cabb';
import { mobileReportMarkup, initMobileReport } from './mobile-report.js?v=94754a08';
import { initSavedDrafts } from './saved-drafts.js?v=73964e7d';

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
  document.querySelector('#report-width').closest('label').hidden = currentView === 'mobile';
}
renderReportView();
let draftManager = null;
const widthSelector = document.querySelector('#report-width');
const widthOptions = [968, 880, 720, 640];
const weightOptions = [700, 600, 500, 400];
const mobileDefaults = { title: 32, heading: 22, metric: 20, metricWeight: 700, cardMetric: 26, subheadingWeight: 500, metricLabel: 12, sectionGap: 56, cardsGap: 24, link: 14 };
const controlDefault = (control, view = currentView) => view === 'mobile' ? (mobileDefaults[control.param] ?? control.defaultValue) : control.defaultValue;
const settingParam = param => currentView === 'mobile' ? `m_${param}` : param;
const typographyControls = [
  { id: 'report-title-size', param: 'title', variable: '--report-title-size', options: [24, 32, 36, 40, 44, 48], defaultValue: 40, unit: 'px' },
  { id: 'report-title-weight', param: 'titleWeight', variable: '--report-title-weight', options: weightOptions, defaultValue: 600 },
  { id: 'report-metric-size', param: 'metric', variable: '--report-metric-size', options: [20, 24, 28, 30, 32, 33, 34, 36, 40, 48], defaultValue: 33, unit: 'px' },
  { id: 'report-metric-weight', param: 'metricWeight', variable: '--report-metric-weight', options: weightOptions, defaultValue: 600 },
  { id: 'report-card-metric-size', param: 'cardMetric', variable: '--report-card-metric-size', options: [24, 26, 32, 33, 40, 48], defaultValue: 33, unit: 'px' },
  { id: 'report-card-metric-weight', param: 'cardMetricWeight', variable: '--report-card-metric-weight', options: weightOptions, defaultValue: 600 },
  { id: 'report-kpi-title-size', param: 'kpiTitle', variable: '--report-kpi-title-size', options: [12, 14, 16, 18, 20, 24], defaultValue: 14, unit: 'px' },
  { id: 'report-kpi-title-weight', param: 'kpiTitleWeight', variable: '--report-kpi-title-weight', options: weightOptions, defaultValue: 500 },
  { id: 'report-metric-label-size', param: 'metricLabel', variable: '--report-metric-label-size', options: [12, 13, 14, 15, 16], defaultValue: 13, unit: 'px' },
  { id: 'report-heading-size', param: 'heading', variable: '--report-heading-size', options: [20, 22, 24, 26, 28, 30, 32, 40], defaultValue: 28, unit: 'px' },
  { id: 'report-heading-weight', param: 'headingWeight', variable: '--report-heading-weight', options: weightOptions, defaultValue: 600 },
  { id: 'report-subheading-size', param: 'subheading', variable: '--report-subheading-size', options: [14, 16, 18, 20, 24], defaultValue: 16, unit: 'px' },
  { id: 'report-subheading-weight', param: 'subheadingWeight', variable: '--report-subheading-weight', options: weightOptions, defaultValue: 600 },
  { id: 'report-label-size', param: 'label', variable: '--report-label-size', options: [12.4, 13.2, 14, 16], defaultValue: 14, unit: 'px' },
  { id: 'report-label-weight', param: 'labelWeight', variable: '--report-label-weight', options: weightOptions, defaultValue: 600 },
  { id: 'report-text-size', param: 't', variable: '--report-body-size', options: [14, 15, 16, 18, 20, 22, 24], defaultValue: 15, unit: 'px' },
  { id: 'report-body-weight', param: 'bodyWeight', variable: '--report-body-weight', options: weightOptions, defaultValue: 400 },
  { id: 'report-section-gap', param: 'sectionGap', variable: '--report-section-gap', options: [24, 32, 40, 48, 56, 64, 72, 80, 88, 96], defaultValue: 64, unit: 'px' },
  { id: 'report-cards-gap', param: 'cardsGap', variable: '--report-cards-gap', options: [16, 24, 32, 40, 48, 56, 64, 72], defaultValue: 16, unit: 'px' },
  { id: 'report-link-size', param: 'link', variable: '--report-link-size', options: [12, 13, 14, 15, 16, 18, 20], defaultValue: 13, unit: 'px' },
  { id: 'report-link-gap', param: 'linkGap', variable: '--report-link-gap', options: [4, 6, 8, 12], defaultValue: 8, unit: 'px' },
  { id: 'report-link-weight', param: 'linkWeight', variable: '--report-link-weight', options: weightOptions, defaultValue: 400 },
].map(control => ({ ...control, element: document.getElementById(control.id) }));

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
  { id: 'report-title-font', param: 'titleFont', variable: '--report-title-font', weightId: 'report-title-weight' },
  { id: 'report-heading-font', param: 'headingFont', variable: '--report-heading-font', weightId: 'report-heading-weight' },
].map(control => ({ ...control, element: document.getElementById(control.id), weightElement: document.getElementById(control.weightId) }));
const validFont = value => Object.hasOwn(fontFamilies, value) ? value : 'lora';
const toggleControls = [
  { id: 'report-labels', param: 'labels', defaultValue: 'off', stateSelector: '.labels-state' },
  { id: 'report-glyphs', param: 'glyphs', defaultValue: 'off', stateSelector: '.glyphs-state' },
  { id: 'report-main-dividers', param: 'mainDividers', defaultValue: 'on', stateSelector: '.main-dividers-state' },
  { id: 'report-sub-dividers', param: 'subDividers', defaultValue: 'on', stateSelector: '.sub-dividers-state' },
].map(control => ({ ...control, element: document.getElementById(control.id) }));

function validOption(value, options, fallback) {
  const number = Number(value);
  return options.includes(number) ? number : fallback;
}

const choiceControls = [
  { id: 'report-link-arrow', param: 'linkArrow', attribute: 'linkArrow', options: ['on', 'off'], defaultValue: 'on' },
  { id: 'report-link-underline', param: 'linkUnderline', attribute: 'linkUnderline', options: ['hover', 'always'], defaultValue: 'hover' },
].map(control => ({ ...control, element: document.getElementById(control.id) }));

function applyChoices(url) {
  for (const control of choiceControls) {
    const value = control.options.includes(control.element.value) ? control.element.value : control.defaultValue;
    control.element.value = value;
    report.dataset[control.attribute] = value;
    if (url) url.searchParams.set(settingParam(control.param), value);
  }

}

function applyPrototypeSettings(updateUrl = false) {
  const width = validOption(widthSelector.value, widthOptions, 640);
  widthSelector.value = String(width);
  report.style.setProperty('--content-width', `${currentView === 'mobile' ? 390 : width}px`);
  for (const control of fontControls) {
    const value = validFont(control.element.value);
    const regularOnly = value === 'instrument-serif';
    control.element.value = value;
    for (const option of control.weightElement.options) {
      option.disabled = regularOnly && option.value !== '400';
      option.hidden = option.disabled;
    }
    control.weightElement.disabled = regularOnly;
    if (regularOnly) control.weightElement.value = '400';
    report.style.setProperty(control.variable, fontFamilies[value]);
    report.dataset[control.param] = value;
  }
  for (const control of typographyControls) {
    const value = validOption(control.element.value, control.options, controlDefault(control));
    control.element.value = String(value);
    report.style.setProperty(control.variable, `${value}${control.unit || ''}`);
  }
  const url = new URL(location.href);
  if (currentView === 'desktop') url.searchParams.set('w', width);
  url.searchParams.set('view', currentView);
  for (const control of typographyControls) url.searchParams.set(settingParam(control.param), control.element.value);
  for (const control of fontControls) url.searchParams.set(settingParam(control.param), control.element.value);
  for (const control of toggleControls) {
    const value = control.element.getAttribute('aria-checked') === 'true' ? 'on' : 'off';
    report.dataset[control.param] = value;
    control.element.querySelector(control.stateSelector).textContent = value === 'on' ? 'On' : 'Off';
    url.searchParams.set(settingParam(control.param), value);
  }
  report.dataset.metricSize = document.querySelector('#report-metric-size').value;
  report.dataset.cardMetricSize = document.querySelector('#report-card-metric-size').value;
  applyChoices(url);
  if (updateUrl) history.replaceState(null, '', url);

  draftManager?.refresh();
}

function restorePrototypeSettings() {
  const params = new URLSearchParams(location.search);
  widthSelector.value = String(validOption(params.get('w'), widthOptions, 640));
  for (const control of typographyControls) {
    control.element.value = String(validOption(params.get(settingParam(control.param)), control.options, controlDefault(control)));
  }
  for (const control of choiceControls) control.element.value = params.get(settingParam(control.param)) || control.defaultValue;
  for (const control of fontControls) control.element.value = validFont(params.get(settingParam(control.param)));
  for (const control of toggleControls) {
    const value = params.get(settingParam(control.param));
    control.element.setAttribute('aria-checked', String((value === 'on' || value === 'off' ? value : control.defaultValue) === 'on'));
  }
  applyPrototypeSettings();
}

widthSelector.addEventListener('change', () => applyPrototypeSettings(true));
for (const control of typographyControls) control.element.addEventListener('change', () => applyPrototypeSettings(true));
for (const control of choiceControls) control.element.addEventListener('change', () => applyPrototypeSettings(true));
for (const control of fontControls) control.element.addEventListener('change', () => applyPrototypeSettings(true));
for (const control of toggleControls) control.element.addEventListener('click', () => {
  control.element.setAttribute('aria-checked', String(control.element.getAttribute('aria-checked') !== 'true'));
  applyPrototypeSettings(true);
});
window.addEventListener('popstate', () => {
  const view = new URLSearchParams(location.search).get('view');
  if (validView(view) && view !== currentView) { currentView = view; renderReportView(); window.dispatchEvent(new Event('prototype-view-change')); }
  restorePrototypeSettings();
});
restorePrototypeSettings();

function normalizeDraftSettings(raw = {}) {
  const settings = {
    view: validView(raw.view) ? raw.view : currentView,
    w: String(validOption(raw.w, widthOptions, 640)),
  };
  for (const control of typographyControls) settings[control.param] = String(validOption(raw[control.param], control.options, controlDefault(control, settings.view)));
  for (const control of choiceControls) settings[control.param] = control.options.includes(raw[control.param]) ? raw[control.param] : control.defaultValue;
  for (const control of toggleControls) settings[control.param] = ['on', 'off'].includes(raw[control.param]) ? raw[control.param] : control.defaultValue;
  for (const control of fontControls) {
    settings[control.param] = validFont(raw[control.param]);
    if (settings[control.param] === 'instrument-serif') {
      const weight = typographyControls.find(item => item.id === control.weightId);
      settings[weight.param] = '400';
    }
  }
  return settings;
}

function captureDraftSettings() {
  const settings = { view: currentView, w: widthSelector.value };
  for (const control of [...typographyControls, ...choiceControls, ...fontControls]) settings[control.param] = control.element.value;
  for (const control of toggleControls) settings[control.param] = report.dataset[control.param];
  return normalizeDraftSettings(settings);
}

function restoreDraftSettings(raw) {
  const settings = normalizeDraftSettings(raw);
  if (settings.view !== currentView) { currentView = settings.view; renderReportView(); window.dispatchEvent(new Event('prototype-view-change')); }
  savePreference(viewStorageKey, currentView);
  widthSelector.value = settings.w;
  for (const control of [...typographyControls, ...choiceControls, ...fontControls]) control.element.value = settings[control.param];
  for (const control of toggleControls) control.element.setAttribute('aria-checked', String(settings[control.param] === 'on'));
  const url = new URL(location.href);
  url.hash = '';
  history.replaceState(null, '', url);
  applyPrototypeSettings(true);
}

const typographyToggle = document.querySelector('#typography-toggle');
const typographyPanel = document.querySelector('#typography-panel');

function closeTypography(restoreFocus = false) {
  typographyPanel.hidden = true;
  typographyToggle.setAttribute('aria-expanded', 'false');
  if (restoreFocus) typographyToggle.focus({ preventScroll: true });
}

function openTypography(focusFirst = false) {
  closeActions();
  typographyPanel.hidden = false;
  typographyToggle.setAttribute('aria-expanded', 'true');
  if (focusFirst) typographyControls[0].element.focus({ preventScroll: true });
}

typographyToggle.addEventListener('click', event => {
  if (typographyPanel.hidden) openTypography(event.detail === 0);
  else closeTypography();
});
typographyToggle.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    openTypography(true);
  }
});
document.querySelector('#typography-close').addEventListener('click', () => closeTypography(true));
document.querySelector('#typography-reset').addEventListener('click', () => {
  for (const control of typographyControls) control.element.value = String(controlDefault(control));
  for (const control of choiceControls) control.element.value = control.defaultValue;
  for (const control of fontControls) control.element.value = 'lora';
  for (const control of toggleControls) control.element.setAttribute('aria-checked', String(control.defaultValue === 'on'));
  applyPrototypeSettings(true);
});
document.addEventListener('pointerdown', event => {
  if (!typographyPanel.hidden && !typographyPanel.contains(event.target) && !typographyToggle.contains(event.target)) closeTypography();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !typographyPanel.hidden) {
    event.preventDefault();
    closeTypography(true);
  }
});
function closeTypographyOnFocusOut(event) {
  const next = event.relatedTarget;
  if (!typographyPanel.hidden && next && !typographyPanel.contains(next) && !typographyToggle.contains(next)) closeTypography();
}
typographyPanel.addEventListener('focusout', closeTypographyOnFocusOut);
typographyToggle.addEventListener('focusout', closeTypographyOnFocusOut);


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

draftManager = initSavedDrafts({ capture: captureDraftSettings, restore: restoreDraftSettings, notify: toast });

for (const button of document.querySelectorAll('[data-report-device]')) {
  button.addEventListener('click', () => {
    if (button.dataset.reportDevice === currentView) return;
    applyPrototypeSettings(true);
    currentView = button.dataset.reportDevice;
    savePreference(viewStorageKey, currentView);
    const url = new URL(location.href);
    url.searchParams.set('view', currentView);
    url.hash = '';
    history.replaceState(null, '', url);
    closeTypography();
    closeActions();
    renderReportView();
    restorePrototypeSettings();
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
  themeToggle.textContent = next === 'dark' ? 'Dark' : 'Light';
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
