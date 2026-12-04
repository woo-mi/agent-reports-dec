import { reportMarkup, activityRows, activityRowsMarkup, sourceRowCount } from './report.js?v=b0c8faa0';
import { sidebarMarkup, initSidebar } from './sidebar.js?v=c53ab233';

document.querySelector('#app-sidebar').innerHTML = sidebarMarkup();
document.querySelector('#report').innerHTML = reportMarkup();

// Number labels, option A: each label under an executive summary number names
// the metric, and the comparison figure says whose it is. The original labels
// stay in the page so the panel can switch between them.
const metricLabelsA = [
  ['Admin weekly return', 'Explorers: 59.82%'],
  ['of 38 customers,', 'inactive in both roles'],
  ['Yahoo Explorer return', 'Zoro: 25.00%'],
];
document.querySelectorAll('#report .insight-metric').forEach((metric, index) => {
  const original = metric.querySelector(':scope > p:not(.executive-value)');
  if (!original || !metricLabelsA[index]) return;
  original.classList.add('metric-label-original');
  const labelA = document.createElement('p');
  labelA.className = 'metric-label-a';
  labelA.innerHTML = metricLabelsA[index].map(line => `<span class="metric-label-line">${line}</span>`).join('');
  original.after(labelA);
});

// Number labels, option B: the numbers move into the description sentences,
// so the figure on the right repeats one the reader has just read. Long
// report only; the shorter lengths keep their own copy.
const descriptionsB = [
  'There are fewer Admins, but <strong>66.67%</strong> of those active this month returned in the last 7 days, versus <strong>59.82%</strong> of Explorers. Explorer habits are the bigger opportunity because their active user base is nearly ten times larger.',
  '<strong>14 of 38</strong> customers had no activity in either role and need a check for onboarding, access, or tracking gaps. Explorers were active at 24 customers over 30 days, Admins at 21.',
  'Only <strong>25.52%</strong> of Yahoo’s monthly active Explorers and <strong>25.00%</strong> of Zoro’s returned in the last 7 days, compared with 84.47% at Nykaa. Yahoo’s 286-user base makes it the larger recovery opportunity.',
];
document.querySelectorAll('#report .insight-copy').forEach((copy, index) => {
  const original = copy.querySelector(':scope > p[data-report-modes]');
  if (!original || !descriptionsB[index]) return;
  const descriptionB = document.createElement('p');
  descriptionB.className = 'insight-description-b';
  descriptionB.innerHTML = descriptionsB[index];
  original.after(descriptionB);
});

// Change on the summary cards. The report is a single snapshot, so this uses
// EXAMPLE history: eight weekly values that end at the report's real numbers.
// Option 1 adds a change line (vs the same day last week); option 3 adds an
// eight-week trend line. Color says good or bad, the arrow and words say
// direction, and changes under 1% (or 0.5 points for rates) read as flat.
// Built before the top-of-report copies so every copy of the cards carries it.
const weeklyHistory = {
  explorersMonthly: [1712, 1745, 1790, 1802, 1838, 1861, 1882, 1966],
  explorersWeekly: [1040, 1068, 1092, 1085, 1120, 1139, 1151, 1176],
  adminsMonthly: [181, 185, 188, 190, 193, 196, 198, 204],
  adminsWeekly: [121, 126, 124, 129, 131, 134, 137, 136],
};
const rateSeries = (weekly, monthly) => weekly.map((value, index) => value / monthly[index] * 100);
const cardSeries = [
  { series: weeklyHistory.explorersMonthly, kind: 'count' },
  { series: weeklyHistory.explorersWeekly, kind: 'count' },
  { series: rateSeries(weeklyHistory.explorersWeekly, weeklyHistory.explorersMonthly), kind: 'rate' },
  { series: weeklyHistory.adminsMonthly, kind: 'count' },
  { series: weeklyHistory.adminsWeekly, kind: 'count' },
  { series: rateSeries(weeklyHistory.adminsWeekly, weeklyHistory.adminsMonthly), kind: 'rate' },
];
function changeLine({ series, kind }) {
  const now = series.at(-1), before = series.at(-2);
  const difference = now - before;
  const flat = kind === 'rate' ? Math.abs(difference) < 0.5 : Math.abs(difference / before) < 0.01;
  const state = flat ? 'flat' : difference > 0 ? 'good' : 'bad';
  const arrow = flat ? '→' : difference > 0 ? '↑' : '↓';
  const amount = kind === 'rate'
    ? `${Math.abs(difference).toFixed(1)} pts`
    : `${Math.abs(difference).toLocaleString('en-US')} (${Math.abs(difference / before * 100).toFixed(1)}%)`;
  const words = flat ? 'Flat <span class="kpi-change-context">vs last week</span>' : `${amount} <span class="kpi-change-context">vs last week</span>`;
  const chipAmount = kind === 'rate' ? `${Math.abs(difference).toFixed(1)} pts` : `${Math.abs(difference / before * 100).toFixed(1)}%`;
  const chip = `<span class="kpi-chip kpi-chip--${state}" title="${flat ? 'Flat' : (difference > 0 ? 'Up ' : 'Down ') + chipAmount} vs last week"><span aria-hidden="true">${flat ? '–' : difference > 0 ? '▲' : '▼'}</span> ${flat ? 'Flat' : chipAmount}</span>`;
  return { state, chip, html: `<p class="kpi-change kpi-change--${state}"><span aria-hidden="true">${arrow}</span> ${words}</p>` };
}
function trendLine({ series, kind }, state) {
  const width = 120, height = 28, pad = 3;
  let low = Math.min(...series), high = Math.max(...series);
  // Rates move by a point or two; a scale of at least 10 points keeps a small
  // wiggle from looking like a crash. Counts use their own range.
  if (kind === 'rate' && high - low < 10) {
    const middle = (high + low) / 2;
    low = middle - 5; high = middle + 5;
  }
  const x = index => pad + index * (width - pad * 2) / (series.length - 1);
  const y = value => height - pad - (value - low) / (high - low || 1) * (height - pad * 2);
  const points = series.map((value, index) => `${x(index).toFixed(1)},${y(value).toFixed(1)}`);
  const area = `M${points[0]} L${points.join(' L')} L${x(series.length - 1).toFixed(1)},${height} L${x(0).toFixed(1)},${height} Z`;
  return `<div class="kpi-trend kpi-trend--${state}"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Example trend over the last 8 weeks"><path class="kpi-trend-area" d="${area}"/><polyline class="kpi-trend-line" points="${points.join(' ')}"/><circle class="kpi-trend-end" cx="${x(series.length - 1).toFixed(1)}" cy="${y(series.at(-1)).toFixed(1)}" r="2.5"/></svg><span class="kpi-trend-caption">Last 8 weeks</span></div>`;
}
document.querySelectorAll('#portfolio-totals .report-kpi').forEach((card, index) => {
  if (!cardSeries[index]) return;
  const { state, chip, html } = changeLine(cardSeries[index]);
  card.querySelector('.kpi-value')?.insertAdjacentHTML('beforeend', chip);
  card.insertAdjacentHTML('beforeend', html + trendLine(cardSeries[index], state));
});

// Top of report: three ways to stop At a glance, the summary cards and the
// Executive summary from repeating each other. Each option is assembled from
// copies of the existing parts, so Original stays untouched and the switch
// is instant. Built after the number-label options so the copies carry them.
const reportLong = document.querySelector('#report-long');
const glanceSection = document.querySelector('#at-a-glance');
const executiveSection = document.querySelector('#executive-summary');
const findingsOnly = [
  ['↑', 'Admins return more consistently — <strong>66.67%</strong> of monthly active Admins came back in the last 7 days, versus <strong>59.82%</strong> of Explorers.'],
  ['↑', 'Explorer adoption is broader — <strong>24</strong> of <strong>38</strong> customers have monthly Explorer activity, versus <strong>21</strong> for Admins.'],
  ['↓', 'Yahoo and Zoro lag — Explorer recurrence is <strong>25.52%</strong> and <strong>25.00%</strong>, against <strong>84.47%</strong> at Nykaa.'],
  ['→', '<strong>14</strong> customers show no activity in either role.'],
];
function copyOf(node, suffix) {
  const copy = node.cloneNode(true);
  copy.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
  copy.removeAttribute('id');
  copy.querySelectorAll('a[href="#portfolio-totals"]').forEach(link => { link.href = `#portfolio-totals-${suffix}`; });
  return copy;
}
function cardsCopy(suffix) {
  const cards = copyOf(glanceSection.querySelector('.report-kpis'), suffix);
  cards.id = `portfolio-totals-${suffix}`;
  return cards;
}
function topSection(option, headingText, className, originalTitle) {
  const section = document.createElement('section');
  section.className = `report-section top-option ${className}`;
  section.dataset.topOption = option;
  section.setAttribute('aria-labelledby', `top-${option}-heading`);
  const heading = document.createElement('h2');
  heading.id = `top-${option}-heading`;
  heading.textContent = headingText;
  heading.dataset.originalTitle = originalTitle;
  section.append(heading);
  return section;
}
function findingsList() {
  const list = document.createElement('ul');
  list.className = 'report-takeaways';
  list.innerHTML = findingsOnly.map(([symbol, text]) => `<li><span class="takeaway-symbol" aria-hidden="true">${symbol}</span><p>${text}</p></li>`).join('');
  return list;
}
if (reportLong && glanceSection && executiveSection) {
  // 1. Executive summary at the top: the three findings, then the cards as the totals behind them.
  const one = topSection('1', executiveSection.querySelector('h2').textContent, 'executive-section', 'Executive summary');
  // The cards become a fourth part of the summary, set off by the same divider as the finding rows.
  const glancePart = document.createElement('div');
  glancePart.className = 'summary-glance';
  glancePart.append(cardsCopy('1'));
  one.append(copyOf(executiveSection.querySelector('.report-insights'), '1'), glancePart);
  // 2. At a glance as findings only, then the cards; no Executive summary.
  const two = topSection('2', glanceSection.querySelector('h2').textContent, 'overview-section', 'At a glance');
  two.append(findingsList(), cardsCopy('2'));
  // 3. At a glance as findings only, the cards, then "What to do first": the top three actions.
  const threeGlance = topSection('3', glanceSection.querySelector('h2').textContent, 'overview-section', 'At a glance');
  threeGlance.append(findingsList(), cardsCopy('3'));
  const threeActions = topSection('3b', document.querySelector('#email-actions-heading').textContent, 'actions-section', 'What to do first');
  threeActions.dataset.topOption = '3';
  const actionsList = copyOf(document.querySelector('#recommended-actions .report-actions'), '3');
  [...actionsList.children].slice(3).forEach(item => item.remove());
  threeActions.append(actionsList);
  glanceSection.before(one, two, threeGlance, threeActions);
}

// Report type, daily: a "Since yesterday" section leads the report with what
// changed from one day to the next. EXAMPLE data: the report is a single
// snapshot (Saturday, Oct 10), so these changes are made up to show the kind
// of content a daily report would carry. The standing findings follow below.
const sinceYesterday = [
  ['↑', 'Avtal is active again.', '3 Explorers used Wisdom yesterday, its first activity in 30 days. 13 customers now have no activity in either role.'],
  ['↓', 'Yahoo Explorer activity dropped.', '52 Explorers were active yesterday, about 40% below a typical Friday (88). Check for an access or tracking issue before treating it as churn.'],
  ['↓', 'Conoco’s Admin recurrence moved into the weak band.', '38.9%, down from 41.7% on Thursday.'],
  ['↑', 'Zoro is picking up.', '6 Explorers were active yesterday, the most in three weeks.'],
];
if (reportLong) {
  const daily = document.createElement('section');
  daily.className = 'report-section overview-section since-yesterday';
  daily.setAttribute('aria-labelledby', 'since-yesterday-heading');
  daily.innerHTML = `<div class="since-yesterday-heading"><h2 id="since-yesterday-heading" data-original-title="Since yesterday">Avtal returns and Zoro picks up, while Yahoo and Conoco decline.</h2><p>Compared with Friday, Oct 9</p></div>
    <ul class="report-takeaways">${sinceYesterday.map(([symbol, lead, detail]) => `<li><span class="takeaway-symbol" aria-hidden="true">${symbol}</span><div class="since-yesterday-item"><p class="since-yesterday-lead">${lead}</p><p class="since-yesterday-detail">${detail}</p></div></li>`).join('')}</ul>
    <p class="since-yesterday-quiet">No other customer moved outside its usual range.</p>`;
  reportLong.prepend(daily);
}

// Header details, option A: one quiet line with the cadence named, the time
// shown once and a readable time zone. The original stays in the page so the
// panel can switch between them.
document.querySelector('#report .report-metadata')?.insertAdjacentHTML('afterend',
  '<p class="report-meta-line" data-meta-option="a"><span class="meta-part">Daily report</span><span class="meta-sep" aria-hidden="true">·</span>' +
  '<time datetime="2026-10-10T09:00:00-07:00">Oct 10, 2026, 9:00 AM PT</time>' +
  '<span class="meta-sep" aria-hidden="true">·</span><span class="meta-part">Sent to alonzo@wisdom.ai</span></p>');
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
const widthOptions = [968, 880, 720, 640];
const lengthButtons = [...document.querySelectorAll('.report-length-control [data-report-view]')];
const lengthToggle = document.querySelector('#report-length-toggle');
const lengthMenu = document.querySelector('#report-length-menu');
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
  for (const button of lengthButtons) button.setAttribute('aria-checked', String(button.dataset.reportView === reportLength));
  lengthToggle.title = `Report summary length: ${reportLength[0].toUpperCase() + reportLength.slice(1)}`;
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
const weightOptions = [600, 500, 400];
const typographyControls = [
  { id: 'report-title-size', param: 'title', variable: '--report-title-size', options: [24, 32, 40], defaultValue: 40, unit: 'px' },
  { id: 'report-title-weight', param: 'titleWeight', variable: '--report-title-weight', options: weightOptions, defaultValue: 600 },
  { id: 'report-metric-size', param: 'metric', variable: '--report-metric-size', options: [24, 32, 40], defaultValue: 40, unit: 'px' },
  { id: 'report-metric-weight', param: 'metricWeight', variable: '--report-metric-weight', options: weightOptions, defaultValue: 600 },
  { id: 'report-card-metric-size', param: 'cardMetric', variable: '--report-card-metric-size', options: [24, 32, 40], defaultValue: 40, unit: 'px' },
  { id: 'report-metric-label-size', param: 'metricLabel', variable: '--report-metric-label-size', options: [12, 13, 14, 15, 16], defaultValue: 14, unit: 'px' },
  { id: 'report-heading-size', param: 'heading', variable: '--report-heading-size', options: [20, 24, 32, 40], defaultValue: 32, unit: 'px' },
  { id: 'report-heading-weight', param: 'headingWeight', variable: '--report-heading-weight', options: weightOptions, defaultValue: 600 },
  { id: 'report-subheading-size', param: 'subheading', variable: '--report-subheading-size', options: [16, 18, 20, 24], defaultValue: 20, unit: 'px' },
  { id: 'report-text-size', param: 't', variable: '--report-body-size', options: [14, 15, 16, 18, 20], defaultValue: 16, unit: 'px' },
  { id: 'report-body-weight', param: 'bodyWeight', variable: '--report-body-weight', options: weightOptions, defaultValue: 400 },
  { id: 'report-section-gap', param: 'sectionGap', variable: '--report-section-gap', options: [24, 32, 40, 48, 56, 64, 72, 80, 88, 96], defaultValue: 72, unit: 'px' },
  { id: 'report-cards-gap', param: 'cardsGap', variable: '--report-cards-gap', options: [24, 32, 40, 48, 56, 64, 72], defaultValue: 48, unit: 'px' },
  { id: 'report-link-size', param: 'link', variable: '--report-link-size', options: [12, 13, 14, 15, 16], defaultValue: 14, unit: 'px' },
  { id: 'report-link-gap', param: 'linkGap', variable: '--report-link-gap', options: [4, 6, 8, 12], defaultValue: 8, unit: 'px' },
  { id: 'report-link-weight', param: 'linkWeight', variable: '--report-link-weight', options: [600, 500, 400], defaultValue: 400 },
].map(control => ({ ...control, element: document.getElementById(control.id) }));

function validOption(value, options, fallback) {
  const number = Number(value);
  return options.includes(number) ? number : fallback;
}

const editorialHeadings = [...report.querySelectorAll('h2[data-original-title]')].map(element => ({
  element,
  original: element.dataset.originalTitle,
  editorial: element.textContent,
}));

const choiceControls = [
  { id: 'report-link-arrow', param: 'linkArrow', attribute: 'linkArrow', options: ['on', 'off'], defaultValue: 'on' },
  { id: 'report-type', content: true, param: 'type', attribute: 'reportType', options: ['standard', 'daily'], defaultValue: 'standard' },
  { id: 'report-kpi-change', content: true, param: 'change', attribute: 'kpiChange', options: ['none', 'line', 'chip', 'trend', 'both'], defaultValue: 'both' },
  { id: 'report-top-structure', content: true, param: 'top', attribute: 'topStructure', options: ['original', '1', '2', '3'], defaultValue: '1' },
  { id: 'report-editorial-titles', content: true, param: 'editorialTitles', attribute: 'editorialTitles', options: ['off', 'on'], defaultValue: 'off' },
  { id: 'report-meta-style', content: true, param: 'meta', attribute: 'metaStyle', options: ['a', 'original'], defaultValue: 'a' },
  { id: 'report-metric-labels', content: true, param: 'numberLabels', attribute: 'metricLabels', options: ['a', 'b', 'original'], defaultValue: 'b' },
  { id: 'report-link-underline', param: 'linkUnderline', attribute: 'linkUnderline', options: ['hover', 'always'], defaultValue: 'hover' },
].map(control => ({ ...control, element: document.getElementById(control.id) }));

function applyChoices(url) {
  for (const control of choiceControls) {
    const value = control.options.includes(control.element.value) ? control.element.value : control.defaultValue;
    control.element.value = value;
    report.dataset[control.attribute] = value;
    if (url) url.searchParams.set(control.param, value);
  }
  for (const heading of editorialHeadings) {
    heading.element.textContent = report.dataset.editorialTitles === 'on' ? heading.editorial : heading.original;
  }
}

function applyReportVersion(updateUrl = false) {
  const width = validOption(widthSelector.value, widthOptions, 640);
  widthSelector.value = String(width);
  report.style.setProperty('--content-width', `${width}px`);
  for (const control of typographyControls) {
    const value = validOption(control.element.value, control.options, control.defaultValue);
    control.element.value = String(value);
    report.style.setProperty(control.variable, `${value}${control.unit || ''}`);
  }
  const url = new URL(location.href);
  url.searchParams.set('w', width);
  url.searchParams.set('length', reportLength);
  for (const control of typographyControls) url.searchParams.set(control.param, control.element.value);
  applyChoices(url);
  if (updateUrl) history.replaceState(null, '', url);
  for (const link of report.querySelectorAll('a[data-report-view]')) {
    const linkUrl = new URL(url);
    linkUrl.hash = '';
    linkUrl.searchParams.set('length', link.dataset.reportView);
    link.href = linkUrl.href;
  }
}

function restoreReportVersion() {
  const params = new URLSearchParams(location.search);
  widthSelector.value = String(validOption(params.get('w'), widthOptions, 640));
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
  for (const control of choiceControls) control.element.value = params.get(control.param) || control.defaultValue;
  applyReportVersion();
}

widthSelector.addEventListener('change', () => applyReportVersion(true));
for (const control of typographyControls) control.element.addEventListener('change', () => applyReportVersion(true));
for (const control of choiceControls) control.element.addEventListener('change', () => applyReportVersion(true));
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
  closeLengthMenu(!restoreFocus);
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

function closeLengthMenu(restoreFocus = false) {
  lengthMenu.hidden = true;
  lengthToggle.setAttribute('aria-expanded', 'false');
  if (restoreFocus) lengthToggle.focus({ preventScroll: true });
}

function openLengthMenu() {
  closeActions();
  closeTypography();
  closeContent();
  lengthMenu.hidden = false;
  lengthToggle.setAttribute('aria-expanded', 'true');
  lengthButtons.find(button => button.dataset.reportView === reportLength)?.focus({ preventScroll: true });
}

lengthToggle.addEventListener('click', () => {
  if (lengthMenu.hidden) openLengthMenu();
  else closeLengthMenu();
});
lengthToggle.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    openLengthMenu();
  }
});
lengthMenu.addEventListener('keydown', event => {
  const current = lengthButtons.indexOf(document.activeElement);
  let next;
  if (event.key === 'ArrowDown') next = (current + 1) % lengthButtons.length;
  if (event.key === 'ArrowUp') next = (current - 1 + lengthButtons.length) % lengthButtons.length;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = lengthButtons.length - 1;
  if (next !== undefined) {
    event.preventDefault();
    lengthButtons[next].focus();
  }
});
document.addEventListener('pointerdown', event => {
  if (!lengthMenu.hidden && !event.target.closest('.report-length-control')) closeLengthMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !lengthMenu.hidden) {
    event.preventDefault();
    closeLengthMenu(true);
  }
});
document.querySelector('.report-length-control').addEventListener('focusout', event => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeLengthMenu();
});

const typographyToggle = document.querySelector('#typography-toggle');
const typographyPanel = document.querySelector('#typography-panel');

function closeTypography(restoreFocus = false) {
  typographyPanel.hidden = true;
  typographyToggle.setAttribute('aria-expanded', 'false');
  if (restoreFocus) typographyToggle.focus({ preventScroll: true });
}

function openTypography(focusFirst = false) {
  closeLengthMenu();
  closeActions();
  closeContent();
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
  for (const control of choiceControls) if (!control.content) control.element.value = control.defaultValue;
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


// Content panel: the same behavior as Typography, for switches that change
// what the report says rather than how it's set.
const contentToggle = document.querySelector('#content-toggle');
const contentPanel = document.querySelector('#content-panel');
function closeContent(restoreFocus = false) {
  if (!contentPanel) return;
  contentPanel.hidden = true;
  contentToggle.setAttribute('aria-expanded', 'false');
  if (restoreFocus) contentToggle.focus({ preventScroll: true });
}
function openContent(focusFirst = false) {
  closeLengthMenu();
  closeActions();
  closeTypography();
  contentPanel.hidden = false;
  contentToggle.setAttribute('aria-expanded', 'true');
  if (focusFirst) contentPanel.querySelector('select')?.focus({ preventScroll: true });
}
contentToggle.addEventListener('click', event => {
  if (contentPanel.hidden) openContent(event.detail === 0);
  else closeContent();
});
document.querySelector('#content-close').addEventListener('click', () => closeContent(true));
document.querySelector('#content-reset').addEventListener('click', () => {
  for (const control of choiceControls) if (control.content) control.element.value = control.defaultValue;
  applyReportVersion(true);
});
document.addEventListener('pointerdown', event => {
  if (!contentPanel.hidden && !contentPanel.contains(event.target) && !contentToggle.contains(event.target)) closeContent();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !contentPanel.hidden) { event.preventDefault(); closeContent(true); }
});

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

