import { reportMarkup, activityRows, activityRowsMarkup, sourceRowCount } from './report.js?v=acc30f38';
import { sidebarMarkup, initSidebar } from './sidebar.js?v=c53ab233';

document.querySelector('#app-sidebar').innerHTML = sidebarMarkup();
document.querySelector('#report').innerHTML = reportMarkup();
initSidebar();

// Fresh report views begin above the title, preserving the full top spacing.
// Keep section links and back/forward navigation at their intended positions.
const reportNavigation = performance.getEntriesByType('navigation')[0];
if (!location.hash && reportNavigation?.type !== 'back_forward') {
  window.addEventListener('pageshow', event => {
    if (event.persisted || location.hash) return;
    requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }));
  }, { once: true });
}

const report = document.querySelector('#report');
const widthSelector = document.querySelector('#report-width');
const glyphToggle = document.querySelector('#report-glyphs');
const labelsToggle = document.querySelector('#report-labels');
const dividerControls = [
  { id: 'report-main-dividers', param: 'mainDividers', stateSelector: '.main-dividers-state' },
  { id: 'report-sub-dividers', param: 'subDividers', stateSelector: '.sub-dividers-state' },
].map(control => ({ ...control, element: document.getElementById(control.id) }));
const widthOptions = [968, 880, 720, 640];
const defaultContentWidth = 640;
const lengthButtons = [...document.querySelectorAll('.report-length-control [data-report-view]')];
const lengthSections = [...report.querySelectorAll('[data-report-length]')];
const lengthOptions = ['email', 'short', 'mid', 'long'];
const reportVariants = [...report.querySelectorAll('[data-report-copy], [data-report-modes]')];
let reportLength = 'long';

function renderReportLength(value) {
  reportLength = lengthOptions.includes(value) ? value : 'long';
  const sectionType = reportLength === 'email' ? 'email' : 'full';
  for (const section of lengthSections) section.hidden = section.dataset.reportLength !== sectionType;
  for (const variant of reportVariants) {
    const copyMatches = !variant.dataset.reportCopy || variant.dataset.reportCopy === reportLength;
    const modeMatches = !variant.dataset.reportModes || variant.dataset.reportModes.trim().split(/\s+/).includes(reportLength);
    variant.hidden = !copyMatches || !modeMatches;
  }
  for (const button of lengthButtons) button.setAttribute('aria-pressed', String(button.dataset.reportView === reportLength));
  report.dataset.length = reportLength;
}

function lengthForHash(fallback) {
  if (!location.hash) return fallback;
  let id;
  try { id = decodeURIComponent(location.hash.slice(1)); } catch { return fallback; }
  const sectionType = document.getElementById(id)?.closest('[data-report-length]')?.dataset.reportLength;
  if (sectionType === 'email') return 'email';
  if (sectionType === 'full') return ['short', 'mid'].includes(fallback) ? fallback : 'long';
  return fallback;
}
const weightOptions = [700, 600, 500, 400];
const typographyControls = [
  { id: 'report-title-size', param: 'title', variable: '--report-title-size', options: [32, 36, 40, 44, 48], defaultValue: 48, unit: 'px' },
  { id: 'report-title-weight', param: 'titleWeight', variable: '--report-title-weight', options: weightOptions, defaultValue: 700 },
  { id: 'report-metric-size', param: 'metric', variable: '--report-metric-size', options: [28, 30, 32, 34, 36, 40, 48], defaultValue: 32, unit: 'px' },
  { id: 'report-metric-weight', param: 'metricWeight', variable: '--report-metric-weight', options: weightOptions, defaultValue: 500 },
  { id: 'report-kpi-title-size', param: 'kpiTitle', variable: '--report-kpi-title-size', options: [12, 14, 16, 18, 20, 24], defaultValue: 14, unit: 'px' },
  { id: 'report-kpi-title-weight', param: 'kpiTitleWeight', variable: '--report-kpi-title-weight', options: weightOptions, defaultValue: 600 },
  { id: 'report-kpi-size', param: 'kpi', variable: '--report-kpi-size', options: [32, 48], defaultValue: 32, unit: 'px' },
  { id: 'report-kpi-weight', param: 'kpiWeight', variable: '--report-kpi-weight', options: weightOptions, defaultValue: 500 },
  { id: 'report-heading-size', param: 'heading', variable: '--report-heading-size', options: [24, 26, 28, 30, 32], defaultValue: 30, unit: 'px' },
  { id: 'report-heading-weight', param: 'headingWeight', variable: '--report-heading-weight', options: weightOptions, defaultValue: 500 },
  { id: 'report-insight-title-size', param: 'insightTitle', variable: '--report-insight-title-size', options: [14, 16, 18, 20, 24], defaultValue: 18, unit: 'px' },
  { id: 'report-insight-title-weight', param: 'insightTitleWeight', variable: '--report-insight-title-weight', options: weightOptions, defaultValue: 500 },
  { id: 'report-label-size', param: 'label', variable: '--report-label-size', options: [12.4, 13.2, 14, 16], defaultValue: 14, unit: 'px' },
  { id: 'report-label-weight', param: 'labelWeight', variable: '--report-label-weight', options: weightOptions, defaultValue: 600 },
  { id: 'report-text-size', param: 't', variable: '--report-body-size', options: [14, 16, 18, 20, 22, 24], defaultValue: 18, unit: 'px' },
  { id: 'report-body-weight', param: 'bodyWeight', variable: '--report-body-weight', options: weightOptions, defaultValue: 400 },
  { id: 'report-link-size', param: 'link', variable: '--report-link-size', options: [12, 13, 14, 16, 18, 20], defaultValue: 14, unit: 'px' },
  { id: 'report-link-weight', param: 'linkWeight', variable: '--report-link-weight', options: weightOptions, defaultValue: 400 },
].map(control => ({ ...control, element: document.getElementById(control.id) }));
const fontFamilies = {
  inter: 'Inter, Arial, sans-serif',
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
const defaultHeadingFont = 'literata';
const validFont = value => Object.hasOwn(fontFamilies, value) ? value : defaultHeadingFont;

function validOption(value, options, fallback) {
  const number = Number(value);
  return options.includes(number) ? number : fallback;
}

const draftStorageKey = 'agent-reports-dec.saved-drafts.v1';
const draftList = document.getElementById('typography-drafts');
const draftHint = document.getElementById('typography-drafts-hint');
let savedDrafts = readSavedDrafts();

function normalizeDraftSettings(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const settings = {
    w: String(validOption(raw.w, widthOptions, defaultContentWidth)),
    length: lengthOptions.includes(raw.length) ? raw.length : 'long',
    glyphs: raw.glyphs === 'off' ? 'off' : 'on',
    labels: raw.labels === 'on' ? 'on' : 'off',
    mainDividers: raw.mainDividers === 'off' ? 'off' : 'on',
    subDividers: raw.subDividers === 'off' ? 'off' : 'on',
  };
  for (const control of typographyControls) settings[control.param] = String(validOption(raw[control.param], control.options, control.defaultValue));
  for (const control of fontControls) {
    settings[control.param] = validFont(raw[control.param]);
    if (settings[control.param] === 'instrument-serif') {
      const weight = typographyControls.find(item => item.id === control.weightId);
      settings[weight.param] = '400';
    }
  }
  return settings;
}

function currentDraftSettings() {
  const settings = { w: widthSelector.value, length: reportLength, glyphs: report.dataset.glyphs, labels: report.dataset.labels };
  for (const control of dividerControls) settings[control.param] = report.dataset[control.param];
  for (const control of [...typographyControls, ...fontControls]) settings[control.param] = control.element.value;
  return normalizeDraftSettings(settings);
}

function readSavedDrafts() {
  const empty = { version: 1, nextNumber: 1, drafts: [] };
  try {
    const data = JSON.parse(localStorage.getItem(draftStorageKey) || 'null');
    if (data?.version !== 1 || !Array.isArray(data.drafts)) return empty;
    const ids = new Set();
    const drafts = data.drafts.flatMap(draft => {
      if (!Number.isSafeInteger(draft?.id) || draft.id < 1 || ids.has(draft.id)) return [];
      const settings = normalizeDraftSettings(draft.settings);
      if (!settings) return [];
      ids.add(draft.id);
      return [{ id: draft.id, settings }];
    });
    const nextNumber = Math.max(Number.isSafeInteger(data.nextNumber) ? data.nextNumber : 1, ...drafts.map(draft => draft.id + 1), 1);
    return { version: 1, nextNumber, drafts };
  } catch {
    return empty;
  }
}

function persistSavedDrafts(next, failureMessage) {
  try {
    localStorage.setItem(draftStorageKey, JSON.stringify(next));
    savedDrafts = next;
    renderSavedDrafts();
    return true;
  } catch {
    toast(failureMessage);
    return false;
  }
}

function renderSavedDrafts() {
  const focusedLabel = draftList.contains(document.activeElement) ? document.activeElement.getAttribute('aria-label') : null;
  const current = JSON.stringify(currentDraftSettings());
  draftList.replaceChildren();
  for (const draft of savedDrafts.drafts) {
    const name = `Draft ${draft.id}`;
    const tag = document.createElement('span');
    tag.className = 'typography-draft';
    const load = document.createElement('button');
    load.type = 'button';
    load.className = 'typography-draft-apply';
    load.dataset.draftId = String(draft.id);
    load.textContent = name;
    load.setAttribute('aria-label', `Load ${name}`);
    load.setAttribute('aria-pressed', String(JSON.stringify(draft.settings) === current));
    load.title = `${draft.settings.length[0].toUpperCase()}${draft.settings.length.slice(1)} · ${draft.settings.w}px wide · ${draft.settings.t}px body`;
    load.addEventListener('click', () => loadSavedDraft(draft.id));
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'typography-draft-remove';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Remove ${name}`);
    remove.addEventListener('click', () => removeSavedDraft(draft.id));
    tag.append(load, remove);
    draftList.append(tag);
  }
  draftList.hidden = savedDrafts.drafts.length === 0;
  draftHint.hidden = draftList.hidden;
  if (focusedLabel) {
    const target = [...draftList.querySelectorAll('button')].find(button => button.getAttribute('aria-label') === focusedLabel);
    (target || document.getElementById('typography-save-draft')).focus({ preventScroll: true });
  }
}

function saveCurrentDraft() {
  savedDrafts = readSavedDrafts();
  const settings = currentDraftSettings();
  const existing = savedDrafts.drafts.find(draft => JSON.stringify(draft.settings) === JSON.stringify(settings));
  if (existing) {
    renderSavedDrafts();
    toast(`These settings are already saved as Draft ${existing.id}`);
    return;
  }
  const id = savedDrafts.nextNumber;
  const next = { version: 1, nextNumber: id + 1, drafts: [...savedDrafts.drafts, { id, settings }] };
  if (persistSavedDrafts(next, 'Couldn’t save this draft in this browser. Please try again.')) toast(`Draft ${id} saved`);
}

function loadSavedDraft(id) {
  savedDrafts = readSavedDrafts();
  const draft = savedDrafts.drafts.find(item => item.id === id);
  if (!draft) {
    renderSavedDrafts();
    toast('This draft is no longer available');
    return;
  }
  const settings = draft.settings;
  const lengthChanged = reportLength !== settings.length;
  widthSelector.value = settings.w;
  for (const control of [...typographyControls, ...fontControls]) control.element.value = settings[control.param];
  glyphToggle.setAttribute('aria-checked', String(settings.glyphs === 'on'));
  labelsToggle.setAttribute('aria-checked', String(settings.labels === 'on'));
  for (const control of dividerControls) control.element.setAttribute('aria-checked', String(settings[control.param] === 'on'));
  renderReportLength(settings.length);
  const url = new URL(location.href);
  url.hash = '';
  history.replaceState(null, '', url);
  applyReportVersion(true);
  draftList.querySelector(`[data-draft-id="${id}"]`)?.focus({ preventScroll: true });
  if (lengthChanged) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  toast(`Draft ${id} loaded`);
}

function removeSavedDraft(id) {
  savedDrafts = readSavedDrafts();
  const next = { ...savedDrafts, drafts: savedDrafts.drafts.filter(draft => draft.id !== id) };
  if (persistSavedDrafts(next, 'Couldn’t remove this draft. Please try again.')) {
    document.getElementById('typography-save-draft').focus({ preventScroll: true });
    toast(`Draft ${id} removed`);
  }
}

document.getElementById('typography-save-draft').addEventListener('click', saveCurrentDraft);
window.addEventListener('storage', event => {
  if (event.key !== draftStorageKey && event.key !== null) return;
  savedDrafts = readSavedDrafts();
  renderSavedDrafts();
});

function applyReportVersion(updateUrl = false) {
  const width = validOption(widthSelector.value, widthOptions, defaultContentWidth);
  widthSelector.value = String(width);
  report.style.setProperty('--content-width', `${width}px`);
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
    const value = validOption(control.element.value, control.options, control.defaultValue);
    control.element.value = String(value);
    report.style.setProperty(control.variable, `${value}${control.unit || ''}`);
  }
  report.dataset.kpiSize = document.getElementById('report-kpi-size').value;
  report.dataset.kpiTitleSize = document.getElementById('report-kpi-title-size').value;
  report.dataset.metricSize = document.getElementById('report-metric-size').value;
  const glyphs = glyphToggle.getAttribute('aria-checked') === 'false' ? 'off' : 'on';
  report.dataset.glyphs = glyphs;
  glyphToggle.querySelector('.glyphs-state').textContent = glyphs === 'on' ? 'On' : 'Off';
  const labels = labelsToggle.getAttribute('aria-checked') === 'true' ? 'on' : 'off';
  report.dataset.labels = labels;
  labelsToggle.querySelector('.labels-state').textContent = labels === 'on' ? 'On' : 'Off';
  for (const control of dividerControls) {
    const value = control.element.getAttribute('aria-checked') === 'false' ? 'off' : 'on';
    report.dataset[control.param] = value;
    control.element.querySelector(control.stateSelector).textContent = value === 'on' ? 'On' : 'Off';
  }
  const url = new URL(location.href);
  url.searchParams.set('glyphs', glyphs);
  url.searchParams.set('labels', labels);
  for (const control of dividerControls) url.searchParams.set(control.param, report.dataset[control.param]);
  url.searchParams.set('w', width);
  url.searchParams.set('length', reportLength);
  for (const control of typographyControls) url.searchParams.set(control.param, control.element.value);
  for (const control of fontControls) url.searchParams.set(control.param, control.element.value);
  if (updateUrl) history.replaceState(null, '', url);
  for (const link of report.querySelectorAll('a[data-report-view]')) {
    const linkUrl = new URL(url);
    linkUrl.hash = '';
    linkUrl.searchParams.set('length', link.dataset.reportView);
    link.href = linkUrl.href;
  }
  renderSavedDrafts();
}

function restoreReportVersion() {
  const params = new URLSearchParams(location.search);
  widthSelector.value = String(validOption(params.get('w'), widthOptions, defaultContentWidth));
  const requestedLength = lengthOptions.includes(params.get('length')) ? params.get('length') : 'long';
  renderReportLength(lengthForHash(requestedLength));
  if (reportLength !== requestedLength) {
    const url = new URL(location.href);
    url.searchParams.set('length', reportLength);
    history.replaceState(null, '', url);
  }
  for (const control of typographyControls) {
    control.element.value = String(validOption(params.get(control.param), control.options, control.defaultValue));
  }
  for (const control of fontControls) control.element.value = validFont(params.get(control.param));
  glyphToggle.setAttribute('aria-checked', String(params.get('glyphs') !== 'off'));
  labelsToggle.setAttribute('aria-checked', String(params.get('labels') === 'on'));
  for (const control of dividerControls) control.element.setAttribute('aria-checked', String(params.get(control.param) !== 'off'));
  applyReportVersion();
}

widthSelector.addEventListener('change', () => applyReportVersion(true));
glyphToggle.addEventListener('click', () => {
  glyphToggle.setAttribute('aria-checked', String(glyphToggle.getAttribute('aria-checked') !== 'true'));
  applyReportVersion(true);
});
labelsToggle.addEventListener('click', () => {
  labelsToggle.setAttribute('aria-checked', String(labelsToggle.getAttribute('aria-checked') !== 'true'));
  applyReportVersion(true);
});
for (const control of dividerControls) control.element.addEventListener('click', () => {
  control.element.setAttribute('aria-checked', String(control.element.getAttribute('aria-checked') !== 'true'));
  applyReportVersion(true);
});
for (const control of typographyControls) control.element.addEventListener('change', () => applyReportVersion(true));
for (const control of fontControls) control.element.addEventListener('change', () => applyReportVersion(true));
window.addEventListener('popstate', restoreReportVersion);
restoreReportVersion();

function switchReportLength(value) {
  if (!lengthOptions.includes(value)) return;
  renderReportLength(value);
  const url = new URL(location.href);
  url.hash = '';
  history.replaceState(null, '', url);
  applyReportVersion(true);
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

document.addEventListener('click', event => {
  const control = event.target.closest('[data-report-view]');
  if (!control || (!report.contains(control) && !control.closest('.report-length-control'))) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const restoreFocus = report.contains(control);
  switchReportLength(control.dataset.reportView);
  if (restoreFocus) report.focus({ preventScroll: true });
});
window.addEventListener('hashchange', () => {
  const targetLength = lengthForHash(reportLength);
  if (targetLength !== reportLength) {
    renderReportLength(targetLength);
    applyReportVersion(true);
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    target?.scrollIntoView({ block: 'start' });
  }
});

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
  for (const control of typographyControls) control.element.value = String(control.defaultValue);
  for (const control of fontControls) control.element.value = defaultHeadingFont;
  glyphToggle.setAttribute('aria-checked', 'true');
  labelsToggle.setAttribute('aria-checked', 'false');
  for (const control of dividerControls) control.element.setAttribute('aria-checked', 'true');
  applyReportVersion(true);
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

let currentPage=0;
const pageSize=document.querySelector('#activity-page-size');
if(pageSize)pageSize.innerHTML='<option value="5">5</option><option value="10" selected>10</option>';
const availability=document.createElement('p');
availability.className='activity-availability';
availability.textContent=`${activityRows.length} of ${sourceRowCount} source rows are available in this preview.`;
document.querySelector('.activity-pagination')?.after(availability);
document.querySelector('#activity-next')?.removeAttribute('title');
function refreshActivity(){const selector=document.querySelector('#activity-page-size');const size=Number(selector?.value)||10;const pages=Math.max(1,Math.ceil(activityRows.length/size));currentPage=Math.min(currentPage,pages-1);const start=currentPage*size;const visible=activityRows.slice(start,start+size);document.querySelector('#activity-table-body').innerHTML=activityRowsMarkup(visible);const range=document.querySelector('#activity-range');if(range)range.textContent=`Showing ${start+1}–${Math.min(start+size,activityRows.length)} of ${activityRows.length} available rows`;const previous=document.querySelector('#activity-prev');const next=document.querySelector('#activity-next');if(previous)previous.disabled=currentPage===0;if(next)next.disabled=currentPage===pages-1}
document.querySelector('#activity-page-size')?.addEventListener('change',()=>{currentPage=0;refreshActivity()});
document.querySelector('#activity-prev')?.addEventListener('click',()=>{currentPage--;refreshActivity()});
document.querySelector('#activity-next')?.addEventListener('click',()=>{currentPage++;refreshActivity()});
if(document.querySelector('#activity-table-body'))refreshActivity();

document.querySelector('a[href="#zero-activity-rows"]')?.addEventListener('click',event=>{event.preventDefault();const rowIndex=activityRows.findIndex(row=>row.customer==='avtal'&&row.role==='Admin');currentPage=Math.floor(rowIndex/(Number(pageSize?.value)||10));refreshActivity();document.querySelector('#zero-activity-rows')?.scrollIntoView({block:'center'});history.replaceState(null,'','#zero-activity-rows')});

