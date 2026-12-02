const roleColors = { admin: '#1B66C4', explorer: '#C3408B', monthly: '#F68CC2' };

const coverage = [
  { label: '30-day active', admin: 21, explorer: 24 },
  { label: '7-day active', admin: 19, explorer: 23 },
];

const recurrence = [
  { label: 'Weak', range: '<40%', admin: 3, explorer: 3 },
  { label: 'Typical', range: '40–<55%', admin: 3, explorer: 6 },
  { label: 'Strong', range: '55–70%', admin: 3, explorer: 8 },
  { label: 'Exceptional', range: '>70%', admin: 12, explorer: 7 },
];

export const explorerAccounts = [
  { account: 'Nykaa', weekly: 435, monthly: 515, recurrence: '84.47%', emphasized: true },
  { account: 'Yahoo', weekly: 73, monthly: 286, recurrence: '25.52%', emphasized: true },
  { account: 'Propertyfinder', weekly: 167, monthly: 262, recurrence: '63.74%' },
  { account: 'Cisco', weekly: 102, monthly: 176, recurrence: '57.95%' },
  { account: 'Conoco', weekly: 80, monthly: 173, recurrence: '46.24%' },
  { account: 'Blend', weekly: 45, monthly: 97, recurrence: '46.39%' },
  { account: 'Rubrik', weekly: 55, monthly: 85, recurrence: '64.71%' },
  { account: '1mg', weekly: 54, monthly: 76, recurrence: '71.05%' },
  { account: 'Zoro', weekly: 12, monthly: 48, recurrence: '25.00%' },
];

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const percent = (value, maximum) => `${(value / maximum * 100).toFixed(6)}%`;

function legend(items) {
  return `<ul class="report-chart__legend" aria-label="Chart legend">${items.map(([label, key]) => `<li><span class="report-chart__swatch" style="background:${roleColors[key]}" aria-hidden="true"></span>${label}</li>`).join('')}</ul>`;
}

function axis(maximum, ticks, extraClass = '') {
  return `<div class="report-chart__axis ${extraClass}" aria-hidden="true">${ticks.map((tick, index) => `<span class="report-chart__tick${index === 0 ? ' is-first' : ''}${index === ticks.length - 1 ? ' is-last' : ''}" style="left:${percent(tick, maximum)}">${tick}</span>`).join('')}</div>`;
}

function readingPanel(text) {
  return `<aside class="report-chart__reading"><h4>How to read</h4><p>${text}</p></aside>`;
}

function groupedChart({ id, title, subtitle, rows, maximum, ticks }) {
  const bar = (row, role) => `<div class="report-chart__bar-line"><span class="report-chart__bar report-chart__bar--${role}" style="width:${percent(row[role], maximum)}"><span class="report-chart__bar-value">${row[role]}</span></span></div>`;
  return `<figure class="report-chart report-chart--grouped" id="${id}" aria-labelledby="${id}-title">
    <figcaption class="report-chart__heading"><h3 id="${id}-title">${title}</h3><p>${subtitle}</p></figcaption>
    ${legend([['Admin', 'admin'], ['Explorer', 'explorer']])}
    <div class="report-chart__grouped-plot" aria-hidden="true">
      <div class="report-chart__groups">${rows.map(row => `<div class="report-chart__group"><div class="report-chart__group-label">${escape(row.label)}${row.range ? `<span>${escape(row.range)}</span>` : ''}</div><div class="report-chart__bar-pair">${bar(row, 'admin')}${bar(row, 'explorer')}</div></div>`).join('')}</div>
      ${axis(maximum, ticks)}
    </div>
    <table class="report-chart__accessible-data"><caption>${title}: number of customers</caption><thead><tr><th scope="col">${id === 'customer-coverage-chart' ? 'Activity window' : 'Recurrence band'}</th><th scope="col">Admin</th><th scope="col">Explorer</th></tr></thead><tbody>${rows.map(row => `<tr><th scope="row">${escape(row.label)}${row.range ? ` ${escape(row.range)}` : ''}</th><td>${row.admin}</td><td>${row.explorer}</td></tr>`).join('')}</tbody></table>
    ${readingPanel('Recurrence = 7-day active users ÷ 30-day active users. Bars show the number of customers.')}
  </figure>`;
}

export function coverageChart() {
  return groupedChart({
    id: 'customer-coverage-chart',
    title: 'Customer coverage by role',
    subtitle: 'Active customers · 30-day and 7-day windows · 38 customers in scope',
    rows: coverage,
    maximum: 38,
    ticks: [0, 10, 20, 30, 38],
  });
}

export function recurrenceChart() {
  return groupedChart({
    id: 'customer-recurrence-chart',
    title: 'Customer recurrence distribution',
    subtitle: 'Customer counts by recurrence band · 7-day active ÷ 30-day active users',
    rows: recurrence,
    maximum: 12,
    ticks: [0, 3, 6, 9, 12],
  });
}

export function explorerChart() {
  const rows = explorerAccounts.map(row => `<tr class="${row.emphasized ? 'is-emphasized' : ''}">
    <th scope="row" class="report-chart__account">${row.account}</th>
    <td class="report-chart__account-bars"><span class="report-chart__stack" aria-label="${row.weekly} active in last 7 days; ${row.monthly - row.weekly} active in 30 days but not last 7"><span class="report-chart__stack-weekly" style="width:${percent(row.weekly, 550)}" title="Active in last 7 days: ${row.weekly}"></span><span class="report-chart__stack-monthly" style="width:${percent(row.monthly - row.weekly, 550)}" title="Active in 30 days, not last 7: ${row.monthly - row.weekly}"></span></span></td>
    <td class="report-chart__account-counts"><span class="report-chart__mobile-label">7-day / 30-day</span>${row.weekly} / ${row.monthly}</td>
    <td class="report-chart__account-recurrence"><span class="report-chart__mobile-label">Recurrence</span>${row.recurrence}</td>
  </tr>`).join('');
  return `<figure class="report-chart report-chart--accounts" id="explorer-activity-chart" aria-labelledby="explorer-activity-chart-title">
    <figcaption class="report-chart__heading"><h3 id="explorer-activity-chart-title">Explorer activity by account</h3><p>9 selected accounts · Ordered by 30-day active Explorers · Full bar = monthly active base</p></figcaption>
    ${legend([['Active in last 7 days', 'explorer'], ['Active in 30 days, not last 7', 'monthly']])}
    <div class="report-chart__accounts-plot">
      <table class="report-chart__account-table" aria-label="Explorer activity by account"><thead><tr><th scope="col">Account</th><th scope="col">Active Explorers</th><th scope="col">7-day / 30-day</th><th scope="col">Recurrence</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="report-chart__accounts-axis">${axis(550, [0, 100, 200, 300, 400, 500, 550])}</div>
    </div>
    ${readingPanel('Recurrence = 7-day active users ÷ 30-day active users. Compare the recurrence rate with the size of the monthly base.')}
  </figure>`;
}
