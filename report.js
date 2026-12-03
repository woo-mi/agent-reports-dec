import { coverageChart, recurrenceChart, explorerChart } from './charts.js';

const activityLink = '<a class="report-source" href="#complete-customer-activity">Customer activity</a>';
const sourceLink = (label = 'Customer activity', href = '#complete-customer-activity') => `<a class="report-source" href="${href}">${label}</a>`;
const calendarIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
const mailIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg>';
const chevron = direction => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${direction === 'left' ? 'm12 4-6 6 6 6' : 'm8 4 6 6-6 6'}"/></svg>`;

export const sourceRowCount = 78;
export const activityRows = [
  { customer: 'Portfolio Total', role: 'Admin', weekly: 136, monthly: 204, recurrence: '66.67%' },
  { customer: 'Portfolio Total', role: 'Explorer', weekly: 1176, monthly: 1966, recurrence: '59.82%' },
  { customer: '101gen', role: 'Admin', weekly: 5, monthly: 6, recurrence: '83.33%' },
  { customer: '101gen', role: 'Explorer', weekly: 1, monthly: 2, recurrence: '50.00%' },
  { customer: '1mg', role: 'Admin', weekly: 1, monthly: 1, recurrence: '100.00%' },
  { customer: '1mg', role: 'Explorer', weekly: 54, monthly: 76, recurrence: '71.05%' },
  { customer: 'arm', role: 'Admin', weekly: 1, monthly: 2, recurrence: '50.00%' },
  { customer: 'arm', role: 'Explorer', weekly: 29, monthly: 43, recurrence: '67.44%' },
  { customer: 'avtal', role: 'Admin', weekly: 0, monthly: 0, recurrence: null },
  { customer: 'avtal', role: 'Explorer', weekly: 0, monthly: 0, recurrence: null },
];
const number = value => value.toLocaleString('en-US');
export function activityRowsMarkup(rows = activityRows) {
  return rows.map(row => `<tr class="${row.customer === 'Portfolio Total' ? 'portfolio-row' : ''}"${row.customer === 'avtal' && row.role === 'Admin' ? ' id="zero-activity-rows"' : ''}>
    <th scope="row">${row.customer}</th><td>${row.role}</td><td class="numeric">${number(row.weekly)}</td><td class="numeric">${number(row.monthly)}</td><td class="numeric">${row.recurrence ?? '—'}</td>
  </tr>`).join('');
}

const kpis = [
  ['Monthly active Explorers', 'Distinct users · Last 30 days', '1,966'],
  ['Weekly active Explorers', 'Distinct users · Last 7 days', '1,176'],
  ['Explorer recurrence', '7-day active / 30-day active', '59.82%'],
  ['Monthly active Admins', 'Distinct users · Last 30 days', '204'],
  ['Weekly active Admins', 'Distinct users · Last 7 days', '136'],
  ['Admin recurrence', '7-day active / 30-day active', '66.67%'],
];
const insights = [
  ['Admins are the stickier role', 'Fewer admins, but a larger share of monthly active users returned in the last 7 days. Explorer habits are the bigger opportunity because their active user base is nearly ten times larger.', '66.67%', 'vs 59.82%', 'Portfolio totals', '#portfolio-totals'],
  ['More than a third of customers have no activity', 'Explorers were active at 24 of 38 customers over 30 days, versus 21 for admins. The 14 with no activity in either role need a check for onboarding, access, or tracking gaps.', '14', 'of 38 customers', 'Customer activity', '#complete-customer-activity'],
  ['Yahoo and Zoro need re-engagement', 'About one in four monthly active explorers returned in the last 7 days at Yahoo and Zoro, compared with 84.47% at Nykaa. Yahoo’s 286-user base makes it the larger recovery opportunity.', '25.52%', 'Yahoo explorers', 'Customer activity', '#complete-customer-activity'],
];
const actions = [
  ['Prioritize Explorer reactivation at Yahoo and Zoro.', 'Both have the weakest recurrence among meaningful Explorer bases; Yahoo offers the larger immediate recovery pool.', true],
  ['Increase Explorer depth at Conoco and Blend.', 'Their sizable monthly bases but typical seven-day recurrence suggest room to broaden habitual usage without rebuilding adoption from zero.', true],
  ['Re-engage Admin champions at Yahoo and Conoco.', 'Their Admin recurrence trails the other accounts with at least 10 monthly Admins.', true],
  ['Triage the 14 fully inactive customers', 'for onboarding, access, role-event instrumentation, or churn risk before interpreting them uniformly as disengaged.', false],
  ['Study Nykaa, Rubrik, Cisco, and Propertyfinder', 'for repeatable adoption practices. Each combines meaningful scale with strong or exceptional recurrence in at least one role; Nykaa is the strongest broad Explorer example.', true],
];
const methodology = [
  ['Who’s included?', 'All instances classified as current customers, including those with no qualifying events. Internal users and instances, prospects, partners, and always-excluded infrastructure events are excluded.'],
  ['What does “active” mean?', 'A distinct user with at least one qualifying event in the trailing 7 or 30 complete Pacific Time calendar days, ending at the start of today. Roles follow event membership; one user may count in both Admin and Explorer.'],
  ['What is recurrence?', '7-day active users ÷ 30-day active users. It is undefined when the 30-day base is zero. Portfolio totals deduplicate users across customers within each role.'],
  ['When shouldn’t I trust a number?', 'Treat rates based on 1–2 users cautiously. Zero activity may reflect onboarding, access, or tracking gaps; it does not by itself establish churn.'],
];
const midInsights = [
  'Admins return more consistently, but the nearly ten-times-larger Explorer base offers more room to build habits.',
  'Explorers reached 24 of 38 customers; Admins reached 21. Check the 14 inactive in both roles for onboarding, access, or tracking gaps.',
  'Weekly return is about 25% at Yahoo and Zoro, versus 84.47% at Nykaa. Yahoo’s 286 monthly users make it the larger recovery opportunity.',
];
const midActions = [
  'Both have low recurrence; Yahoo has the larger recovery pool.',
  'Build more frequent use within their existing monthly Explorer bases.',
  'Their recurrence trails peers with at least 10 monthly Admins.',
  'Check onboarding, access, and tracking gaps before concluding churn.',
  'Share their adoption practices; Nykaa is the strongest broad Explorer example.',
];
const midMethodology = [
  'Current customer instances, including those with no events. Excludes internal users and instances, prospects, partners, and designated infrastructure events.',
  'A distinct user with a qualifying event in the last 7 or 30 complete Pacific Time calendar days, through yesterday. Event membership sets the role; users may count in both.',
  '7-day active ÷ 30-day active users; undefined at a zero base. Portfolio totals deduplicate users across customers within each role.',
  'Use caution with 1–2 users. Zero activity may mean onboarding, access, or tracking gaps, not necessarily churn.',
];
const shortInsightTitles = [
  'Admins are stickier; Explorers offer more scale.',
  'Investigate 14 customers inactive in both roles.',
  'Re-engage Yahoo and Zoro; prioritize Yahoo’s scale.',
];
const shortActionTitles = [
  'Reactivate Yahoo and Zoro Explorers; start with Yahoo.',
  'Build more regular Explorer usage at Conoco and Blend.',
  'Re-engage Admin champions at Yahoo and Conoco.',
  'Check onboarding, access, and tracking at 14 inactive customers.',
  'Learn from Nykaa, Rubrik, Cisco, and Propertyfinder.',
];
const shortMethodology = [
  'Current customers, including inactive ones; excludes internal users and instances, prospects, partners, and designated infrastructure events.',
  'Distinct users with a qualifying event in the last 7 or 30 complete Pacific Time days; event-based roles may overlap.',
  '7-day ÷ 30-day active users; undefined at zero. Portfolio totals deduplicate users across customers by role.',
  'Rates from 1–2 users are fragile; zero activity alone does not prove churn.',
];
const reportCopy = (long, mid, short = mid) => `<span data-report-copy="long">${long}</span><span data-report-copy="mid" hidden>${mid}</span><span data-report-copy="short" hidden>${short}</span>`;
const sectionHeading = (id, label, heading = label) => `<header class="report-section-heading"><p class="report-section-label"${heading === label ? ' aria-hidden="true"' : ''}>${label}</p><h2 id="${id}">${heading}</h2></header>`;
const finding = text => `<div class="report-finding"><span class="finding-bullet" aria-hidden="true">•</span><div><p>${text}</p>${activityLink}</div></div>`;

function emailReportMarkup() {
  const metrics = [
    ['Explorer recurrence', '59.82%', '1,176 of 1,966 monthly active users'],
    ['Admin recurrence', '66.67%', '136 of 204 monthly active users'],
    ['Customers with no activity', '14', 'of 38 customers · Both roles · 30 days'],
  ];
  const priorities = [
    ['Re-engage Yahoo and Zoro first', 'Explorer recurrence is 25.52% and 25.00%. Yahoo has the larger recovery pool: 213 monthly active Explorers had no activity in the last 7 days.'],
    ['Build more consistent usage', 'Deepen Explorer usage at Conoco and Blend (about 46% recurrence), re-engage Admin champions at Yahoo and Conoco, and learn from Nykaa’s 84.47% Explorer recurrence.'],
    ['Investigate the 14 inactive customers', 'Check onboarding, access, and tracking gaps before treating zero activity as churn.'],
  ];
  return `<div class="report-sections email-report-sections" id="report-email" data-report-length="email" hidden>
    <section class="report-section email-overview" aria-labelledby="email-overview-heading">
      ${sectionHeading('email-overview-heading', 'At a glance', 'Explorers reach more customers, but Admins return more consistently.')}
      <p class="email-summary">Explorers reach more customers — <strong>24 of 38</strong>, versus <strong>21</strong> for Admins — but Admins return more consistently. Explorer engagement is the larger opportunity: its monthly user base is nearly ten times larger.</p>
      <div class="email-metrics" aria-label="Key report metrics">${metrics.map(([label, value, context]) => `<div class="email-metric"><h3>${label}</h3><p class="executive-value">${value}</p><p class="email-metric-context">${context}</p></div>`).join('')}</div>
    </section>
    <section class="report-section email-actions" aria-labelledby="email-actions-heading">
      ${sectionHeading('email-actions-heading', 'Priority actions', 'Start with Yahoo and Zoro, then build more consistent usage.')}
      <ol class="report-actions">${priorities.map(([title, body], index) => `<li><span class="action-number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span><div><h3>${title}</h3><p>${body}</p></div></li>`).join('')}</ol>
    </section>
    <footer class="email-report-footer">
      <a class="report-source email-full-report" href="?length=long" data-report-view="long">Read the full report <span aria-hidden="true">→</span></a>
    </footer>
  </div>`;
}

export function reportMarkup() {
  return `<div class="report-document">
    <header class="report-header" id="report-top">
      <h1>Customer Admin and Explorer <span class="report-title-ending">Activity</span></h1>
      <div class="report-metadata">
        <time datetime="2026-10-10T09:00:00-07:00">Oct 10, 2026, 9:00 AM</time>
        <div class="metadata-details">
          <span class="metadata-item">${calendarIcon}<span>Everyday, 9:00 AM · America/Los_Angeles</span></span>
          <span class="metadata-item">${mailIcon}<span><span class="metadata-email-prefix">Email · </span>alonzo@wisdom.ai</span></span>
        </div>
      </div>
    </header>
    ${emailReportMarkup()}
    <div class="report-sections" id="report-long" data-report-length="full">
      <section class="report-section overview-section" id="at-a-glance" aria-labelledby="glance-heading">
        ${sectionHeading('glance-heading', 'At a glance', 'Explorers reach more customers, but Admins return more consistently.')}
        <ul class="report-takeaways">
          <li><span class="takeaway-symbol" aria-hidden="true">↑</span><p>${reportCopy('Explorer adoption is broader — <strong>24</strong> of <strong>38</strong> customers have monthly activity, versus <strong>21</strong> for Admins.', 'Explorers reach <strong>24 of 38</strong> customers; Admins reach <strong>21</strong>.', 'Explorers reach more customers: <strong>24 of 38</strong> versus <strong>21</strong> for Admins.')}</p></li>
          <li><span class="takeaway-symbol" aria-hidden="true">↓</span><p>${reportCopy('Re-engage Yahoo and Zoro first — Explorer recurrence is <strong>25.52%</strong> and <strong>25.00%</strong>; Yahoo has the larger recovery pool.', 'Prioritize Yahoo (<strong>25.52%</strong>) and Zoro (<strong>25.00%</strong>); Yahoo has the larger recovery pool.', 'Reactivate Yahoo and Zoro: Explorer recurrence is about <strong>25%</strong>.')}</p></li>
          <li><span class="takeaway-symbol" aria-hidden="true">→</span><p>${reportCopy('Investigate <strong>14</strong> customers with no activity in either role — distinguish onboarding, access, and telemetry gaps from churn risk.', 'Check <strong>14</strong> inactive customers for onboarding, access, or tracking gaps before concluding churn.', 'Investigate <strong>14</strong> inactive customers before concluding churn.')}</p></li>
          <li><span class="takeaway-symbol" aria-hidden="true">→</span><p>${reportCopy('Deepen Conoco and Blend usage, re-engage Admin champions at Yahoo and Conoco, and replicate Nykaa’s <strong>84.47%</strong> Explorer recurrence.', 'Deepen Conoco and Blend usage, re-engage Yahoo/Conoco Admins, and learn from Nykaa’s <strong>84.47%</strong> recurrence.', 'Build usage at Conoco and Blend; learn from Nykaa’s <strong>84.47%</strong> Explorer recurrence.')}</p></li>
        </ul>
        <div class="report-kpis" id="portfolio-totals" aria-label="Portfolio activity totals">
          ${kpis.map(([title, context, value]) => `<div class="report-kpi"><div class="kpi-heading"><h3>${title}</h3><p>${context}</p></div><p class="kpi-value">${value}</p></div>`).join('')}
        </div>
      </section>
      <section class="report-section executive-section" id="executive-summary" aria-labelledby="executive-heading">
        ${sectionHeading('executive-heading', 'Executive summary', 'Yahoo and Zoro need re-engagement, while 14 customers need investigation.')}
        <div class="report-insights">${insights.map(([title, body, metric, label, link, href], index) => `<div class="report-insight"><div class="insight-copy"><h3>${reportCopy(title, title, shortInsightTitles[index])}</h3><p data-report-modes="long mid">${reportCopy(body, midInsights[index])}</p>${sourceLink(link, href)}</div><div class="insight-metric"><p class="executive-value">${metric}</p><p>${label}</p></div></div>`).join('')}</div>
      </section>
      <section class="report-section coverage-section" id="coverage-retention" aria-labelledby="coverage-heading">
        ${sectionHeading('coverage-heading', 'Coverage and retention', 'Most accounts with monthly Admin activity exceed 70% recurrence.')}
        <div class="coverage-subsections">
          <section class="report-chart-section" aria-labelledby="customer-coverage-heading"><div class="chart-introduction"><h3 id="customer-coverage-heading">Customer coverage</h3>${finding(reportCopy('Explorers reach more customers. Over 30 days, 17 of 38 customers had no Admin activity and 14 had no Explorer activity. Among customers with 30-day activity in each role, 2 had no Admin activity in the last 7 days and 1 had no Explorer activity.', 'Of 38 customers, 17 had no monthly Admin activity and 14 had no Explorer activity. Among monthly-active customers, 2 had no weekly Admin activity and 1 had no Explorer activity.', 'Explorers reach more customers in both the 30-day and 7-day windows.'))}</div>${coverageChart()}</section>
          <section class="report-chart-section" aria-labelledby="recurrence-heading"><div class="chart-introduction"><h3 id="recurrence-heading">Recurrence by customer</h3>${finding(reportCopy('Admin recurrence exceeds 70% at 12 of 21 customers with 30-day activity, compared with 7 of 24 for Explorers. Explorer recurrence is more concentrated in the typical and strong bands.', 'Recurrence exceeds 70% at 12 of 21 monthly-active Admin customers, versus 7 of 24 for Explorers. Explorers cluster in the typical and strong bands.', 'Admins exceed 70% recurrence at 12 of 21 customers; Explorers at 7 of 24.'))}</div>${recurrenceChart()}</section>
        </div>
      </section>
      <section class="report-section account-section" id="account-priorities" aria-labelledby="account-heading">
        ${sectionHeading('account-heading', reportCopy('Large-base accounts separate leaders from reactivation risks, Account priorities: scale and recurrence', 'Account priorities: scale and recurrence'))}
        ${finding(reportCopy('Nykaa leads at 435 of 515 Explorers (84.47%). Yahoo has 213 monthly Explorers with no activity in the last 7 days.', 'Nykaa leads: 435 of 515 Explorers (84.47%). Yahoo has 213 monthly Explorers inactive in the last week.', 'Nykaa leads at 84.47%; Yahoo has 213 monthly Explorers to reactivate.'))}
        ${finding(reportCopy('Conoco and Blend are near 46% recurrence; focus on more consistent use among their existing Explorer bases.', 'Conoco and Blend are near 46% recurrence: build more consistent Explorer usage.', 'Build habits at Conoco and Blend, both near 46% Explorer recurrence.'))}
        ${explorerChart()}
        <section class="admin-comparison" id="admin-participation" aria-labelledby="admin-heading">
          <header><h3 id="admin-heading">Admin participation: focus on Yahoo and Conoco</h3><p>Selected accounts with at least 10 monthly active Admins. ${activityLink}</p></header>
          <div class="report-table-scroll admin-table-wrap" tabindex="0" aria-label="Admin activity comparison table, scroll horizontally on small screens"><table class="admin-table"><caption class="visually-hidden">Admin activity comparison</caption><thead><tr><th scope="col">Account</th><th scope="col" class="numeric">7-day active</th><th scope="col" class="numeric">30-day active</th><th scope="col" class="numeric recurrence-cell">Recurrence</th><th scope="col">Takeaway</th></tr></thead><tbody>
          <tr><th scope="row">Cisco</th><td class="numeric">14</td><td class="numeric">16</td><td class="numeric recurrence-cell">87.50%</td><td>Engagement benchmark</td></tr>
          <tr><th scope="row">Yahoo</th><td class="numeric">4</td><td class="numeric">11</td><td class="numeric recurrence-cell">36.36%</td><td>Check champion participation</td></tr>
          <tr><th scope="row">Conoco</th><td class="numeric">15</td><td class="numeric">36</td><td class="numeric recurrence-cell">41.67%</td><td>Encourage more frequent champion use</td></tr>
          </tbody></table></div>
        </section>
      </section>
      <section class="report-section inactive-section" id="inactive-customers" aria-labelledby="inactive-heading">
        ${sectionHeading('inactive-heading', 'Fourteen customers show no activity in either role')}
        <div class="inactive-copy"><h3 data-report-modes="long mid">Avtal, Cashflo, Collectors, Coreconsults, Homestoryrewards, Mill-all, Msfiber, Multimoney, Nice, Nilesecure, Nutanix, Searchlightcap, Valiantenergy, and Yearup</h3><p>${reportCopy('recorded zero 30-day Admin and Explorer activity. This pattern warrants investigation, but the activity data alone cannot distinguish onboarding or access issues, role instrumentation gaps, and genuine churn risk.', 'had no 30-day activity in either role. Check onboarding, access, and tracking before interpreting this as churn.', 'Investigate 14 customers with no 30-day activity in either role; zero activity alone does not prove churn.')}</p>${sourceLink('Zero-activity rows', '#zero-activity-rows')}</div>
      </section>
      <section class="report-section actions-section" id="recommended-actions" aria-labelledby="actions-heading">
        ${sectionHeading('actions-heading', 'Recommended actions', 'Prioritize re-engagement, deepen usage, and learn from active customers.')}
        <ol class="report-actions">${actions.map(([title, body, link], index) => `<li><span class="action-number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span><div><h3>${reportCopy(title, title, shortActionTitles[index])}</h3><p data-report-modes="long mid">${reportCopy(body, midActions[index])}</p>${link ? activityLink : ''}</div></li>`).join('')}</ol>
      </section>
      <section class="report-section activity-section" id="complete-customer-activity" aria-labelledby="activity-heading">
        ${sectionHeading('activity-heading', 'Complete customer-level activity', 'Customer-level counts put recurrence rates in context.')}
        <div class="activity-card"><header class="activity-card-header"><h3 id="activity-table-title">Customer activity and recurrence by role</h3><p>Active users by customer and role · 7-day and 30-day windows</p></header>
          <div class="activity-table-inset"><div class="report-table-scroll" tabindex="0" aria-label="Customer activity table, scroll horizontally on small screens"><table class="activity-table" aria-labelledby="activity-table-title"><thead><tr><th scope="col">Customer</th><th scope="col">Role</th><th scope="col" class="numeric">7-day active users</th><th scope="col" class="numeric">30-day active users</th><th scope="col" class="numeric">Recurrence</th></tr></thead><tbody id="activity-table-body">${activityRowsMarkup()}</tbody></table></div>
          <div class="activity-pagination"><div class="pagination-range"><button type="button" id="activity-prev" aria-label="Previous table page" disabled>${chevron('left')}</button><span id="activity-range" aria-live="polite">Showing 1–10 of 78</span><button type="button" id="activity-next" aria-label="Next table page" disabled title="Only the first 10 rows are available in this design">${chevron('right')}</button></div><label class="page-size-label" for="activity-page-size">Rows per page <select id="activity-page-size"><option value="10">10</option></select></label></div></div>
          <div class="activity-reading-inset"><aside class="activity-reading-panel"><h4>How to read</h4><p>${reportCopy('Recurrence = 7-day active users ÷ 30-day active users. — means the 30-day count is zero. Portfolio totals are deduplicated by role.', 'Recurrence = 7-day ÷ 30-day active users. — = zero 30-day base. Portfolio totals deduplicate by role.')}</p></aside></div>
        </div>
      </section>
      <section class="report-section methodology-section" id="methodology" aria-labelledby="methodology-heading">
        ${sectionHeading('methodology-heading', 'Methodology &amp; caveats', 'Small user bases and zero activity need careful interpretation.')}
        <dl class="report-methodology">${methodology.map(([question, answer], index) => `<div><dt>${question}</dt><dd>${reportCopy(answer, midMethodology[index], shortMethodology[index])}</dd></div>`).join('')}</dl>
        ${sourceLink('Source and results')}
      </section>
    </div>
  </div>`;
}
