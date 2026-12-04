const storageKey = 'agent-reports-dec.new.saved-drafts.v1';

function validateSettings(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const prototype = Object.getPrototypeOf(raw);
  if (prototype !== Object.prototype && prototype !== null) return null;
  const entries = Object.entries(raw);
  if (!entries.length || entries.length > 100) return null;
  if (entries.some(([key, value]) =>
    !/^[a-z][a-z0-9_-]{0,63}$/i.test(key) ||
    ['constructor', 'prototype', '__proto__'].includes(key) ||
    typeof value !== 'string' || value.length > 200)) return null;
  return Object.fromEntries(entries.sort(([a], [b]) => a.localeCompare(b)));
}

function readDrafts() {
  const empty = { version: 1, nextNumber: 1, drafts: [] };
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (data?.version !== 1 || !Array.isArray(data.drafts)) return empty;
    const ids = new Set();
    const drafts = [];
    for (const draft of data.drafts) {
      if (!Number.isSafeInteger(draft?.id) || draft.id < 1 || draft.id >= Number.MAX_SAFE_INTEGER - 1 || ids.has(draft.id)) continue;
      const settings = validateSettings(draft.settings);
      if (!settings) continue;
      ids.add(draft.id);
      drafts.push({ id: draft.id, settings });
    }
    const storedNext = Number.isSafeInteger(data.nextNumber) && data.nextNumber > 0 && data.nextNumber < Number.MAX_SAFE_INTEGER
      ? data.nextNumber : 1;
    const nextNumber = drafts.reduce((next, draft) => Math.max(next, draft.id + 1), storedNext);
    return { version: 1, nextNumber, drafts };
  } catch {
    return empty;
  }
}

/** The host captures and restores the complete, normalized New report setup. */
export function initSavedDrafts({ capture, restore, notify }) {
  const list = document.getElementById('typography-drafts');
  const hint = document.getElementById('typography-drafts-hint');
  const saveButton = document.getElementById('typography-save-draft');
  if (!list || !hint || !saveButton) throw new Error('Saved draft controls are missing');
  let saved = readDrafts();
  const signature = settings => JSON.stringify(validateSettings(settings));

  function render() {
    const focusedLabel = list.contains(document.activeElement)
      ? document.activeElement.getAttribute('aria-label') : null;
    const current = signature(capture());
    list.replaceChildren();
    for (const draft of saved.drafts) {
      const name = `Draft ${draft.id}`;
      const tag = document.createElement('span');
      tag.className = 'typography-draft';
      const load = document.createElement('button');
      load.type = 'button';
      load.className = 'typography-draft-apply';
      load.dataset.draftId = String(draft.id);
      load.textContent = name;
      load.setAttribute('aria-label', `Load ${name}`);
      load.setAttribute('aria-pressed', String(signature(draft.settings) === current));
      load.title = [draft.settings.length, draft.settings.w && `${draft.settings.w}px wide`, draft.settings.t && `${draft.settings.t}px body`].filter(Boolean).join(' · ');
      load.addEventListener('click', () => loadDraft(draft.id));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'typography-draft-remove';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Remove ${name}`);
      remove.addEventListener('click', () => removeDraft(draft.id));
      tag.append(load, remove);
      list.append(tag);
    }
    list.hidden = saved.drafts.length === 0;
    hint.hidden = list.hidden;
    if (focusedLabel) {
      const target = [...list.querySelectorAll('button')].find(button => button.getAttribute('aria-label') === focusedLabel);
      (target || saveButton).focus({ preventScroll: true });
    }
  }

  function persist(next, failureMessage) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      saved = next;
      render();
      return true;
    } catch {
      notify(failureMessage);
      return false;
    }
  }

  function saveDraft() {
    saved = readDrafts();
    const settings = validateSettings(capture());
    if (!settings) {
      notify('Couldn’t save these settings. Please try again.');
      return;
    }
    const existing = saved.drafts.find(draft => signature(draft.settings) === signature(settings));
    if (existing) {
      render();
      notify(`These settings are already saved as Draft ${existing.id}`);
      return;
    }
    const id = saved.nextNumber;
    const next = { version: 1, nextNumber: id + 1, drafts: [...saved.drafts, { id, settings }] };
    if (persist(next, 'Couldn’t save this draft in this browser. Please try again.')) notify(`Draft ${id} saved`);
  }

  function loadDraft(id) {
    saved = readDrafts();
    const draft = saved.drafts.find(item => item.id === id);
    if (!draft) {
      render();
      notify('This draft is no longer available');
      return;
    }
    // The host validates individual option values and supplies defaults for
    // controls added since this draft was saved.
    restore({ ...draft.settings });
    const normalized = validateSettings(capture());
    let persisted = true;
    if (normalized && signature(normalized) !== signature(draft.settings)) {
      const next = { ...saved, drafts: saved.drafts.map(item => item.id === id ? { id, settings: normalized } : item) };
      persisted = persist(next, `Draft ${id} loaded, but its updated settings couldn’t be saved.`);
    } else {
      render();
    }
    list.querySelector(`[data-draft-id="${id}"]`)?.focus({ preventScroll: true });
    if (persisted) notify(`Draft ${id} loaded`);
  }

  function removeDraft(id) {
    saved = readDrafts();
    const next = { ...saved, drafts: saved.drafts.filter(draft => draft.id !== id) };
    if (persist(next, 'Couldn’t remove this draft. Please try again.')) {
      saveButton.focus({ preventScroll: true });
      notify(`Draft ${id} removed`);
    }
  }

  function refresh() {
    saved = readDrafts();
    render();
  }

  saveButton.addEventListener('click', saveDraft);
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) refresh();
  });
  render();
  return { refresh };
}
