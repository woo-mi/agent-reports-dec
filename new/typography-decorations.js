const labelsByHeading = {
  'coverage-heading': 'Findings',
  'account-heading': 'Findings',
  'inactive-heading': 'Findings',
  'activity-heading': 'Evidences',
  'since-yesterday-heading': 'Since yesterday',
};

// Run once after all content variants have been built. Preserve heading nodes
// and IDs so editorial text, report links, and ARIA references keep working.
export function prepareTypographyDecorations(report) {
  for (const section of report.querySelectorAll('.report-sections > .report-section')) {
    const heading = section.querySelector('h2');
    if (!heading || heading.closest('.report-section-heading')) continue;
    const wrapper = document.createElement('header');
    wrapper.className = 'report-section-heading';
    const label = document.createElement('p');
    label.className = 'report-section-label';
    label.textContent = labelsByHeading[heading.id] || heading.dataset.originalTitle || heading.textContent;
    heading.before(wrapper);
    wrapper.append(label, heading);
  }
}

// Content choices hide sections without removing them. Mark only those actually
// shown, including the first section below the report header, for main rules.
export function updateTypographyDecorations(report) {
  for (const container of report.querySelectorAll('.report-sections')) {
    const containerVisible = !container.hidden && getComputedStyle(container).display !== 'none';
    for (const section of container.children) {
      if (!section.matches('.report-section')) continue;
      section.classList.toggle('main-divider-before', containerVisible && !section.hidden && getComputedStyle(section).display !== 'none');
    }
  }
  for (const wrapper of report.querySelectorAll('.report-section-heading')) {
    const label = wrapper.querySelector('.report-section-label');
    const heading = wrapper.querySelector('h2');
    if (!label || !heading) continue;
    if (label.textContent.trim() === heading.textContent.trim()) label.setAttribute('aria-hidden', 'true');
    else label.removeAttribute('aria-hidden');
  }
}
