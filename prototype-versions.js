const rootUrl = new URL('./', import.meta.url);
const storageKeys = {
  woomi: 'agent-reports-dec.woomi-session.v1',
  new: 'agent-reports-dec.new-session.v1',
};

function rememberedUrl(version) {
  const defaultUrl = version === 'new' ? new URL('new/', rootUrl) : rootUrl;
  try {
    const saved = new URL(sessionStorage.getItem(storageKeys[version]) || defaultUrl.href);
    if (saved.origin === defaultUrl.origin &&
        [defaultUrl.pathname, `${defaultUrl.pathname}index.html`].includes(saved.pathname)) {
      return saved.href;
    }
  } catch {
    // Navigation still works when browser storage is unavailable.
  }
  return defaultUrl.href;
}

export function mountPrototypeVersions({ version, container = document.body }) {
  const nav = document.createElement('nav');
  nav.className = 'prototype-version-selector';
  nav.setAttribute('aria-label', 'Prototype version');
  if (container === document.body) nav.classList.add('prototype-version-selector--floating');

  for (const [value, label] of [['new', 'New'], ['woomi', 'Woomi']]) {
    const link = document.createElement('a');
    link.dataset.prototypeVersion = value;
    link.textContent = label;
    link.href = rememberedUrl(value);
    if (value === version) {
      link.setAttribute('aria-current', 'page');
      link.href = location.href;
      link.addEventListener('click', event => event.preventDefault());
    } else {
      link.addEventListener('click', () => {
        try { sessionStorage.setItem(storageKeys[version], location.href); } catch {}
      });
    }
    nav.append(link);
  }

  container.prepend(nav);
  return nav;
}
