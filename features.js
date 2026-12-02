const featureStyle = document.createElement('style');
featureStyle.textContent = `
#khoj-add-backdrop{position:fixed;inset:0;background:#10251cb3;display:none;place-items:center;padding:18px;z-index:1100}
#khoj-add-dialog{width:min(430px,100%);background:white;border-radius:18px;padding:24px;box-shadow:0 25px 80px #0003;position:relative}
#khoj-add-dialog h2{font:700 21px Arial,sans-serif;color:#182821;margin:0 0 8px}
#khoj-add-dialog p{font:13px/1.5 Arial,sans-serif;color:#718078;margin:0 0 15px}
#khoj-add-dialog input{display:block;width:100%;border:1px solid #dfe6de;border-radius:10px;padding:12px;margin:10px 0;font-size:14px}
#khoj-add-category{display:block;width:100%;border:1px solid #dfe6de;border-radius:10px;padding:12px;margin:10px 0;font-size:14px;background:#fff;color:#182821}
#khoj-collection-strip{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin:0 0 13px}
#khoj-collection-strip .khoj-chip{border:1px solid #e3e8df;background:#fff;color:#65736a;border-radius:20px;padding:7px 11px;font:12px Arial,sans-serif;cursor:pointer}
#khoj-collection-strip .khoj-chip.active{background:#eaf0e7;color:#236447;border-color:#d5e2d1;font-weight:700}
#khoj-add-dialog button{border:0;border-radius:10px;padding:11px 14px;background:#236447;color:white;font-weight:700;cursor:pointer;margin:5px 5px 0 0}
#khoj-add-dialog button.secondary{background:#edf2e8;color:#236447}
#khoj-add-dialog button.close{position:absolute;right:12px;top:10px;background:transparent;color:#718078;font-size:22px;padding:3px 8px}
#khoj-add-error{font:12px Arial,sans-serif;color:#a23b32;min-height:16px}
#khoj-backup-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 14px}
#khoj-backup-tools button{border:1px solid #e3e8df;border-radius:10px;background:#fff;color:#236447;padding:9px 12px;font:12px Arial,sans-serif;cursor:pointer}
#khoj-backup-note{font:11px Arial,sans-serif;color:#89948d}
`;
document.head.appendChild(featureStyle);
document.body.insertAdjacentHTML('beforeend', `
<div id="khoj-add-backdrop"><section id="khoj-add-dialog" role="dialog" aria-modal="true">
  <button class="close" id="khoj-add-close" aria-label="Close">×</button>
  <h2 id="khoj-add-title">Save a link</h2>
  <p id="khoj-add-description">Keep a useful page here so you can find it later.</p>
  <form id="khoj-add-form">
    <input id="khoj-add-name" maxlength="70" required placeholder="Name">
    <input id="khoj-add-url" type="url" required placeholder="https://example.com">
    <select id="khoj-add-category" aria-label="Choose a collection"></select>
    <div id="khoj-add-error" role="status"></div>
    <button type="submit" id="khoj-add-submit">Save link</button>
    <button type="button" class="secondary" id="khoj-add-cancel">Cancel</button>
  </form>
</section></div>`);

const addBackdrop = document.getElementById('khoj-add-backdrop');
let addMode = 'link';
const savedCards = document.getElementById('cards');
const collectionBox = document.getElementById('collections');
const collectionStrip = document.createElement('div');
collectionStrip.id = 'khoj-collection-strip';
savedCards.parentNode.insertBefore(collectionStrip, savedCards);
const cleanLinks = links.filter(link => {
  try { return new URL(link[1]).hostname !== 'example.com'; }
  catch { return true; }
});
if (cleanLinks.length !== links.length) {
  links = cleanLinks;
  localStorage.setItem('kh-links', JSON.stringify(links));
  renderLinks();
}
let collections;
try { collections = JSON.parse(localStorage.getItem('kh-collections')) || ['Read later', 'Ideas', 'Learn', 'Recipes']; }
catch { collections = ['Read later', 'Ideas', 'Learn', 'Recipes']; }
let activeCollection = '';
links.forEach(link => { if (!link[5]) link[5] = 'Read later'; });
localStorage.setItem('kh-links', JSON.stringify(links));
function renderCollections() {
  collectionBox.replaceChildren();
  collections.forEach((name, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.collection = name;
    button.style.cssText = 'display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;text-align:left;padding:9px;border-radius:9px;color:#748078;font-size:13px;cursor:pointer';
    const dot = document.createElement('span');
    dot.style.cssText = `width:8px;height:8px;border-radius:50%;background:${['#f1ad8d','#9dc7ad','#b8a3de','#e4c769'][index % 4]}`;
    const text = document.createElement('span');
    text.textContent = name;
    button.append(dot, text);
    collectionBox.append(button);
  });
  const select = document.getElementById('khoj-add-category');
  select.replaceChildren();
  collections.forEach(name => {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    select.append(option);
  });
  select.value = activeCollection || 'Read later';
  collectionStrip.replaceChildren();
  const label = document.createElement('span');
  label.textContent = 'Collections';
  label.style.cssText = 'font-size:11px;font-weight:700;color:#718078;margin-right:3px';
  collectionStrip.append(label);
  const addChip = (text, value) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'khoj-chip' + (activeCollection === value ? ' active' : '');
    chip.dataset.collection = value;
    chip.textContent = text;
    collectionStrip.append(chip);
  };
  addChip('All links', '');
  collections.forEach(name => addChip(name, name));
  const addButton = document.createElement('button');
  addButton.type = 'button';
  addButton.className = 'khoj-chip';
  addButton.textContent = '+ New';
  addButton.onclick = () => openAddDialog('collection');
  collectionStrip.append(addButton);
}
renderCollections();
collectionStrip.addEventListener('click', event => {
  const button = event.target.closest('[data-collection]');
  if (!button) return;
  activeCollection = button.dataset.collection;
  document.getElementById('heading').textContent = activeCollection || 'All saved links';
  renderCollections();
  filterSavedLinks();
  savedCards.scrollIntoView({ behavior: 'smooth' });
});
collectionBox.addEventListener('click', event => {
  const button = event.target.closest('[data-collection]');
  if (!button) return;
  activeCollection = button.dataset.collection;
  document.getElementById('heading').textContent = activeCollection;
  filterSavedLinks();
  savedCards.scrollIntoView({ behavior: 'smooth' });
});
document.getElementById('all').onclick = () => {
  activeCollection = '';
  document.getElementById('heading').textContent = 'All saved links';
  filterSavedLinks();
  savedCards.scrollIntoView({ behavior: 'smooth' });
};
document.getElementById('newcol').onclick = () => openAddDialog('collection');
const savedSearch = document.createElement('input');
savedSearch.type = 'search';
savedSearch.id = 'khoj-saved-search';
savedSearch.placeholder = 'Find a saved link...';
savedSearch.setAttribute('aria-label', 'Find a saved link');
savedSearch.style.cssText = 'width:min(360px,100%);padding:11px 14px;border:1px solid #e3e8df;border-radius:11px;background:#fff;font:13px Arial,sans-serif;color:#182821;margin:0 0 14px;outline-color:#236447';
savedCards.parentNode.insertBefore(savedSearch, savedCards);
const backupTools = document.createElement('div');
backupTools.id = 'khoj-backup-tools';
const exportButton = document.createElement('button');
exportButton.type = 'button';
exportButton.textContent = 'Download backup';
const importButton = document.createElement('button');
importButton.type = 'button';
importButton.textContent = 'Restore from backup';
const backupInput = document.createElement('input');
backupInput.type = 'file';
backupInput.accept = 'application/json,.json';
backupInput.hidden = true;
backupInput.setAttribute('aria-label', 'Choose a Khoj backup file');
const backupNote = document.createElement('span');
backupNote.id = 'khoj-backup-note';
backupNote.textContent = 'Move saved links to another device with a backup file.';
backupTools.append(exportButton, importButton, backupNote, backupInput);
savedSearch.parentNode.insertBefore(backupTools, savedSearch);
exportButton.addEventListener('click', () => {
  const backup = {
    app: 'Khoj',
    version: 1,
    exportedAt: new Date().toISOString(),
    links,
    shortcuts: shorts,
    collections
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const downloadUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = downloadUrl;
  anchor.download = 'khoj-backup.json';
  anchor.click();
  URL.revokeObjectURL(downloadUrl);
  toast('Backup downloaded');
});
importButton.addEventListener('click', () => backupInput.click());
function safeBackupText(value, limit) {
  return String(value || '').replace(/[<>]/g, '').trim().slice(0, limit);
}
function safeBackupUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}
backupInput.addEventListener('change', async () => {
  const file = backupInput.files?.[0];
  backupInput.value = '';
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) return toast('Backup file is too large');
  try {
    const data = JSON.parse(await file.text());
    if (data.app !== 'Khoj' || data.version !== 1) return toast('This is not a Khoj backup');
    const importedLinks = (Array.isArray(data.links) ? data.links : []).slice(0, 1000).flatMap(item => {
      if (!Array.isArray(item)) return [];
      const title = safeBackupText(item[0], 70);
      const url = safeBackupUrl(item[1]);
      if (!title || !url) return [];
      const category = safeBackupText(item[5] || 'Read later', 30) || 'Read later';
      return [[title, url, new URL(url).hostname.replace(/^www\./, '').toUpperCase(), '🔖', 'Restored from backup', category]];
    });
    const importedShortcuts = (Array.isArray(data.shortcuts) ? data.shortcuts : []).slice(0, 100).flatMap(item => {
      if (!Array.isArray(item)) return [];
      const title = safeBackupText(item[0], 25);
      const url = safeBackupUrl(item[1]);
      if (!title || !url) return [];
      return [[title, url, title[0].toUpperCase()]];
    });
    const importedCollections = (Array.isArray(data.collections) ? data.collections : []).slice(0, 30)
      .map(item => safeBackupText(item, 30)).filter(Boolean);
    const seenLinks = new Set(links.map(item => safeBackupUrl(item[1])).filter(Boolean));
    const seenShortcuts = new Set(shorts.map(item => safeBackupUrl(item[1])).filter(Boolean));
    for (const item of importedLinks) if (!seenLinks.has(item[1])) { links.push(item); seenLinks.add(item[1]); }
    for (const item of importedShortcuts) if (!seenShortcuts.has(item[1])) { shorts.push(item); seenShortcuts.add(item[1]); }
    for (const item of importedCollections) if (!collections.some(name => name.toLowerCase() === item.toLowerCase())) collections.push(item);
    links.forEach(item => { if (!collections.includes(item[5])) item[5] = 'Read later'; });
    localStorage.setItem('kh-links', JSON.stringify(links));
    localStorage.setItem('kh-shorts', JSON.stringify(shorts));
    localStorage.setItem('kh-collections', JSON.stringify(collections));
    renderCollections();
    renderShorts();
    renderLinks();
    filterSavedLinks();
    toast('Backup restored');
  } catch {
    toast('Could not read that backup file');
  }
});
const noSavedMatch = document.createElement('div');
noSavedMatch.className = 'empty';
noSavedMatch.textContent = 'No saved links match that search.';
noSavedMatch.hidden = true;
savedCards.after(noSavedMatch);
function filterSavedLinks() {
  const query = savedSearch.value.trim().toLocaleLowerCase();
  const cards = [...savedCards.querySelectorAll('.card')];
  let shown = 0;
  cards.forEach((card, index) => {
    const category = links[index]?.[5] || 'Read later';
    card.dataset.collection = category;
    const matchesText = !query || (card.textContent + ' ' + card.dataset.url).toLocaleLowerCase().includes(query);
    const matchesCollection = !activeCollection || category === activeCollection;
    const match = matchesText && matchesCollection;
    card.hidden = !match;
    if (match) shown++;
  });
  noSavedMatch.textContent = activeCollection ? `No links in ${activeCollection} match that search.` : 'No saved links match that search.';
  noSavedMatch.hidden = (!query && !activeCollection) || cards.length === 0 || shown > 0;
}
savedSearch.addEventListener('input', filterSavedLinks);
new MutationObserver(filterSavedLinks).observe(savedCards, { childList: true });
function openAddDialog(mode) {
  addMode = mode;
  const shortcut = mode === 'shortcut';
  const collection = mode === 'collection';
  document.getElementById('khoj-add-title').textContent = collection ? 'New collection' : shortcut ? 'Add a shortcut' : 'Save a link';
  document.getElementById('khoj-add-description').textContent = collection
    ? 'Give your saved links a new place.'
    : shortcut ? 'Add a website you want to open quickly.' : 'Keep a useful page here so you can find it later.';
  document.getElementById('khoj-add-submit').textContent = collection ? 'Create collection' : shortcut ? 'Add shortcut' : 'Save link';
  document.getElementById('khoj-add-name').placeholder = collection ? 'Collection name' : shortcut ? 'Website name' : 'Link name';
  document.getElementById('khoj-add-name').value = '';
  const urlInput = document.getElementById('khoj-add-url');
  urlInput.value = '';
  urlInput.hidden = collection;
  urlInput.required = !collection;
  document.getElementById('khoj-add-category').hidden = shortcut || collection;
  renderCollections();
  document.getElementById('khoj-add-error').textContent = '';
  addBackdrop.style.display = 'grid';
  document.getElementById('khoj-add-name').focus();
}
function closeAddDialog() { addBackdrop.style.display = 'none'; }
document.getElementById('save').onclick = () => openAddDialog('link');
document.getElementById('addshort').onclick = () => openAddDialog('shortcut');
document.getElementById('khoj-add-close').onclick = closeAddDialog;
document.getElementById('khoj-add-cancel').onclick = closeAddDialog;
addBackdrop.addEventListener('click', event => { if (event.target === addBackdrop) closeAddDialog(); });
document.getElementById('khoj-add-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = document.getElementById('khoj-add-name').value.trim();
  if (addMode === 'collection') {
    if (collections.some(item => item.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      document.getElementById('khoj-add-error').textContent = 'That collection already exists.';
      return;
    }
    collections.push(name.slice(0, 30));
    localStorage.setItem('kh-collections', JSON.stringify(collections));
    renderCollections();
    toast('Collection added');
    closeAddDialog();
    return;
  }
  let rawUrl = document.getElementById('khoj-add-url').value.trim();
  if (!/^https?:\/\//i.test(rawUrl)) rawUrl = 'https://' + rawUrl;
  let url;
  try { url = new URL(rawUrl); } catch { return document.getElementById('khoj-add-error').textContent = 'Enter a valid website link.'; }
  if (!['http:', 'https:'].includes(url.protocol)) return document.getElementById('khoj-add-error').textContent = 'Use a website link that starts with https://';
  if (addMode === 'shortcut') {
    shorts.push([name.slice(0, 25), url.href, name[0].toUpperCase()]);
    localStorage.setItem('kh-shorts', JSON.stringify(shorts));
    renderShorts();
    toast('Shortcut added');
  } else {
    links.unshift([name, url.href, url.hostname.replace(/^www\./, '').toUpperCase(), '🔖', 'Saved just now']);
    localStorage.setItem('kh-links', JSON.stringify(links));
    renderLinks();
    toast('Saved for later');
  }
  closeAddDialog();
});
document.getElementById('khoj-add-form').addEventListener('submit', () => {
  if (addMode !== 'link' || !links.length) return;
  links[0][5] = document.getElementById('khoj-add-category').value || 'Read later';
  localStorage.setItem('kh-links', JSON.stringify(links));
  renderLinks();
  filterSavedLinks();
});



// Simple private study checklist stored only in this browser.
const studyStyle = document.createElement('style');
studyStyle.textContent = `
#khoj-study-checklist{background:#fff;border:1px solid #ebeee8;border-radius:15px;padding:18px}
#khoj-study-form{display:flex;gap:8px;margin:12px 0}
#khoj-study-input{flex:1;min-width:0;border:1px solid #e3e8df;border-radius:10px;padding:11px 12px;font:13px Arial,sans-serif}
#khoj-study-form button{border:0;border-radius:10px;background:#236447;color:#fff;padding:10px 14px;font-weight:bold;cursor:pointer}
#khoj-study-list{list-style:none;margin:0;padding:0}
.khoj-study-row{display:flex;align-items:center;gap:10px;padding:10px 2px;border-top:1px solid #f0f2ed}
.khoj-study-row input{accent-color:#236447}
.khoj-study-row span{flex:1;font-size:13px;line-height:1.4;overflow-wrap:anywhere}
.khoj-study-row.done span{text-decoration:line-through;color:#98a29b}
.khoj-study-remove{border:0;background:none;color:#89948d;cursor:pointer;font-size:16px}
#khoj-study-progress{display:block;color:#89948d;font-size:11px;margin:0 0 7px}
#khoj-study-empty{padding:14px 4px;color:#89948d;font-size:12px}
@media(max-width:540px){#khoj-study-form button{padding:10px}}
`;
document.head.appendChild(studyStyle);
const studySection = document.createElement('section');
studySection.className = 'section';
studySection.innerHTML = '<div class="head"><div><b>Study checklist</b><small>Keep today’s next steps here</small></div></div><div id="khoj-study-checklist"><form id="khoj-study-form"><input id="khoj-study-input" maxlength="120" required placeholder="Add a study task..." aria-label="Add a study task"><button type="submit">Add task</button></form><small id="khoj-study-progress">0 tasks</small><ul id="khoj-study-list"></ul><div id="khoj-study-empty">Your tasks stay saved on this device.</div></div>';
savedCards.closest('.section').before(studySection);
let studyTasks = [];
try {
  const storedStudyTasks = JSON.parse(localStorage.getItem('kh-study-tasks') || '[]');
  if (Array.isArray(storedStudyTasks)) studyTasks = storedStudyTasks.filter(task => task && typeof task.text === 'string').slice(0, 100);
} catch {}
const studyInput = document.getElementById('khoj-study-input');
const studyList = document.getElementById('khoj-study-list');
const studyProgress = document.getElementById('khoj-study-progress');
const studyEmpty = document.getElementById('khoj-study-empty');
function saveStudyTasks() {
  try { localStorage.setItem('kh-study-tasks', JSON.stringify(studyTasks)); } catch {}
}
function renderStudyTasks() {
  studyList.replaceChildren();
  studyTasks.forEach(task => {
    const row = document.createElement('li');
    row.className = 'khoj-study-row' + (task.done ? ' done' : '');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(task.done);
    checkbox.setAttribute('aria-label', 'Mark ' + task.text + ' complete');
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      saveStudyTasks();
      renderStudyTasks();
    });
    const text = document.createElement('span');
    text.textContent = task.text;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'khoj-study-remove';
    remove.textContent = '×';
    remove.setAttribute('aria-label', 'Remove ' + task.text);
    remove.addEventListener('click', () => {
      studyTasks = studyTasks.filter(item => item.id !== task.id);
      saveStudyTasks();
      renderStudyTasks();
    });
    row.append(checkbox, text, remove);
    studyList.append(row);
  });
  const completeCount = studyTasks.filter(task => task.done).length;
  studyProgress.textContent = studyTasks.length ? completeCount + ' of ' + studyTasks.length + ' done' : '0 tasks';
  studyEmpty.hidden = studyTasks.length > 0;
}
document.getElementById('khoj-study-form').addEventListener('submit', event => {
  event.preventDefault();
  const text = studyInput.value.trim();
  if (!text || studyTasks.length >= 100) return;
  studyTasks.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), text, done: false });
  saveStudyTasks();
  studyInput.value = '';
  renderStudyTasks();
});
renderStudyTasks();



// Local focus timer: no account, tracking, or network request.
const focusStyle = document.createElement('style');
focusStyle.textContent = `
#khoj-focus-panel{display:flex;align-items:center;justify-content:space-between;gap:18px;background:#183b2b;color:#f6f7f1;border-radius:18px;padding:22px}
#khoj-focus-panel .focus-copy{max-width:340px}
#khoj-focus-panel h2{font:700 18px Arial,sans-serif;margin:0 0 7px}
#khoj-focus-panel p{font:12px/1.5 Arial,sans-serif;color:#d1dfd1;margin:0}
#khoj-focus-panel .focus-controls{display:flex;flex-direction:column;align-items:center;gap:10px}
#khoj-focus-time{font:700 34px Arial,sans-serif;letter-spacing:1px;color:#d9f079;min-width:128px;text-align:center}
#khoj-focus-options,#khoj-focus-actions{display:flex;gap:7px}
#khoj-focus-panel button{border:1px solid #ffffff38;border-radius:10px;background:#ffffff12;color:#f6f7f1;padding:8px 11px;font:12px Arial,sans-serif;cursor:pointer}
#khoj-focus-panel button.active{background:#d9f079;color:#183b2b;border-color:#d9f079;font-weight:700}
#khoj-focus-panel #khoj-focus-toggle{background:#d9f079;color:#183b2b;border-color:#d9f079;font-weight:700;min-width:84px}
#khoj-focus-status{font-size:11px;color:#d1dfd1;min-height:13px}
@media(max-width:540px){#khoj-focus-panel{align-items:flex-start;flex-direction:column}#khoj-focus-panel .focus-controls{width:100%}}
`;
document.head.appendChild(focusStyle);
const focusSection = document.createElement('section');
focusSection.className = 'section';
focusSection.innerHTML = '<div id="khoj-focus-panel"><div class="focus-copy"><h2>Focus mode</h2><p>Pick a session, put distractions aside, and work on one thing at a time. The timer runs in this tab.</p></div><div class="focus-controls"><div id="khoj-focus-options"><button type="button" data-minutes="25" class="active" aria-pressed="true">25 min</button><button type="button" data-minutes="50" aria-pressed="false">50 min</button></div><div id="khoj-focus-time" role="timer" aria-live="off">25:00</div><div id="khoj-focus-actions"><button type="button" id="khoj-focus-toggle">Start</button><button type="button" id="khoj-focus-reset">Reset</button></div><div id="khoj-focus-status" role="status"></div></div></div>';
studySection.after(focusSection);
let focusDuration = 25 * 60;
let focusRemaining = focusDuration;
let focusInterval = null;
const focusTime = document.getElementById('khoj-focus-time');
const focusToggle = document.getElementById('khoj-focus-toggle');
const focusStatus = document.getElementById('khoj-focus-status');
function renderFocusTime() {
  const minutes = Math.floor(focusRemaining / 60).toString().padStart(2, '0');
  const seconds = (focusRemaining % 60).toString().padStart(2, '0');
  focusTime.textContent = minutes + ':' + seconds;
}
document.querySelectorAll('#khoj-focus-options [data-minutes]').forEach(button => {
  button.addEventListener('click', () => {
    if (focusInterval) return;
    document.querySelectorAll('#khoj-focus-options [data-minutes]').forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    focusDuration = Number(button.dataset.minutes) * 60;
    focusRemaining = focusDuration;
    focusStatus.textContent = '';
    renderFocusTime();
  });
});
focusToggle.addEventListener('click', () => {
  if (focusInterval) {
    clearInterval(focusInterval);
    focusInterval = null;
    focusToggle.textContent = 'Resume';
    focusStatus.textContent = 'Paused';
    return;
  }
  if (focusRemaining <= 0) focusRemaining = focusDuration;
  focusStatus.textContent = 'Stay with one task.';
  focusToggle.textContent = 'Pause';
  focusInterval = setInterval(() => {
    focusRemaining -= 1;
    renderFocusTime();
    if (focusRemaining <= 0) {
      clearInterval(focusInterval);
      focusInterval = null;
      focusRemaining = 0;
      focusToggle.textContent = 'Start again';
      focusStatus.textContent = 'Session complete. Nice work!';
      renderFocusTime();
    }
  }, 1000);
});
document.getElementById('khoj-focus-reset').addEventListener('click', () => {
  if (focusInterval) clearInterval(focusInterval);
  focusInterval = null;
  focusRemaining = focusDuration;
  focusToggle.textContent = 'Start';
  focusStatus.textContent = '';
  renderFocusTime();
});



// Quick Notes are saved only in this browser on this device.
const notesStyle = document.createElement('style');
notesStyle.textContent = `
#khoj-quick-notes{background:#fff;border:1px solid #ebeee8;border-radius:15px;padding:17px}
#khoj-quick-notes textarea{display:block;width:100%;min-height:110px;resize:vertical;border:1px solid #e3e8df;border-radius:11px;padding:12px;font:13px/1.5 Arial,sans-serif;color:#182821;outline-color:#236447}
#khoj-quick-notes-footer{display:flex;justify-content:space-between;gap:10px;margin-top:8px;color:#89948d;font:11px Arial,sans-serif}
`;
document.head.appendChild(notesStyle);
const notesSection = document.createElement('section');
notesSection.className = 'section';
notesSection.innerHTML = '<div class="head"><div><b>Quick notes</b><small>Short study notes, saved on this device</small></div></div><div id="khoj-quick-notes"><textarea id="khoj-quick-notes-text" maxlength="1200" placeholder="Write a study reminder or a few notes..."></textarea><div id="khoj-quick-notes-footer"><span>Saved only in this browser</span><span id="khoj-quick-notes-count">0 / 1200</span></div></div>';
focusSection.after(notesSection);
const notesInput = document.getElementById('khoj-quick-notes-text');
const notesCount = document.getElementById('khoj-quick-notes-count');
try { notesInput.value = localStorage.getItem('kh-quick-notes') || ''; } catch {}
function renderNotesCount() { notesCount.textContent = notesInput.value.length + ' / 1200'; }
notesInput.addEventListener('input', () => {
  try { localStorage.setItem('kh-quick-notes', notesInput.value); } catch {}
  renderNotesCount();
});
renderNotesCount();


// Match the study tools and dialogs to KHOJ's night-sky palette.
const nightStyle = document.createElement('style');
nightStyle.textContent = `
#khoj-study-checklist,#khoj-quick-notes{background:#102131;border-color:#203c4e;color:#eaf5f8}
#khoj-study-input,#khoj-quick-notes textarea{background:#0a1925;color:#edf7fb;border-color:#294657;outline-color:#68d9c5}
#khoj-study-input::placeholder,#khoj-quick-notes textarea::placeholder{color:#8da7b2}
.khoj-study-row{border-color:#203c4e}
.khoj-study-row span{color:#eaf5f8}
.khoj-study-remove{color:#8da7b2}
#khoj-study-progress,#khoj-study-empty,#khoj-quick-notes-footer{color:#91a9b4}
#khoj-study-form button,#khoj-add-dialog button{background:linear-gradient(135deg,#75e7d1,#48bfd2);color:#08212a}
#khoj-focus-panel{background:radial-gradient(ellipse at 80% 0%,#23566a,#102d3d 62%,#102131);border:1px solid #2a5764;box-shadow:0 15px 42px #02091044}
#khoj-focus-panel p,#khoj-focus-status{color:#b5ccd2}
#khoj-focus-time{color:#8bf3dc}
#khoj-focus-panel button{border-color:#4b727d;background:#15394a;color:#eaf5f8}
#khoj-focus-panel button.active,#khoj-focus-panel #khoj-focus-toggle{background:#82ead6;color:#08212a;border-color:#82ead6}
#khoj-add-backdrop{background:#020a12c9}
#khoj-add-dialog{background:#102131;color:#edf7fb;border:1px solid #315063}
#khoj-add-dialog h2{color:#edf7fb}
#khoj-add-dialog p{color:#a4bac4}
#khoj-add-dialog input,#khoj-add-category{background:#0a1925;color:#edf7fb;border-color:#294657}
#khoj-add-dialog button.secondary{background:#183849;color:#a8eee2}
#khoj-add-dialog button.close{background:transparent;color:#a4bac4}
#khoj-collection-strip .khoj-chip{background:#102131;color:#b5c7cf;border-color:#294657}
#khoj-collection-strip .khoj-chip.active{background:#173e4a;color:#8bf3dc;border-color:#398c89}
#khoj-backup-tools button{background:#102131;color:#8bf3dc;border-color:#294657}
`;
document.head.appendChild(nightStyle);


// A small daily challenge that works offline and stays on this device.
const sprintIdeas = [
  { title: 'Review five new words', detail: 'Write each word and its meaning from today’s lesson.' },
  { title: 'Solve three practice questions', detail: 'Choose one topic and work through three questions.' },
  { title: 'Read one page, then recap it', detail: 'Write a one-sentence summary in your quick notes.' },
  { title: 'Teach one idea out loud', detail: 'Explain a lesson in your own words for two minutes.' },
  { title: 'Tidy one study link', detail: 'Save a useful learning page in your Learn collection.' },
  { title: 'Make a tiny revision card', detail: 'Write one question on one side and its answer on the other.' },
  { title: 'Practice one tricky problem', detail: 'Try it once, check the steps, then try it again.' }
];
const sprintToday = new Date();
const sprintDateKey = [sprintToday.getFullYear(), sprintToday.getMonth() + 1, sprintToday.getDate()].join('-');
const sprintDayNumber = Math.floor(new Date(sprintToday.getFullYear(), sprintToday.getMonth(), sprintToday.getDate()).getTime() / 86400000);
let sprintIndex = sprintDayNumber % sprintIdeas.length;
try {
  if (localStorage.getItem('kh-sprint-date') === sprintDateKey) {
    const savedIndex = Number(localStorage.getItem('kh-sprint-index'));
    if (Number.isInteger(savedIndex) && savedIndex >= 0) sprintIndex = savedIndex % sprintIdeas.length;
  }
} catch {}
const sprintSection = document.createElement('section');
sprintSection.className = 'section khoj-sprint-section';
sprintSection.innerHTML = '<div class="head"><div><b>Daily Study Sprint</b><small>One small challenge for today</small></div><span class="khoj-sprint-time">15 MIN</span></div><div class="khoj-sprint-card"><div class="khoj-sprint-copy"><span class="khoj-sprint-kicker">✦ &nbsp; TODAY’S MINI MISSION</span><h3 id="khoj-sprint-title"></h3><p id="khoj-sprint-detail"></p></div><div class="khoj-sprint-actions"><button type="button" id="khoj-sprint-add">+ Add to checklist</button><button type="button" class="khoj-sprint-next" id="khoj-sprint-next">↻ Another idea</button></div></div>';
studySection.before(sprintSection);
const sprintTitle = document.getElementById('khoj-sprint-title');
const sprintDetail = document.getElementById('khoj-sprint-detail');
const sprintAdd = document.getElementById('khoj-sprint-add');
function renderSprint() {
  const idea = sprintIdeas[sprintIndex];
  sprintTitle.textContent = idea.title;
  sprintDetail.textContent = idea.detail;
  sprintAdd.textContent = studyTasks.some(task => task.text === idea.title + ' — ' + idea.detail) ? '✓ In checklist' : '+ Add to checklist';
  try {
    localStorage.setItem('kh-sprint-date', sprintDateKey);
    localStorage.setItem('kh-sprint-index', String(sprintIndex));
  } catch {}
}
document.getElementById('khoj-sprint-next').addEventListener('click', () => {
  sprintIndex = (sprintIndex + 1) % sprintIdeas.length;
  renderSprint();
});
sprintAdd.addEventListener('click', () => {
  const idea = sprintIdeas[sprintIndex];
  const taskText = idea.title + ' — ' + idea.detail;
  if (studyTasks.some(task => task.text === taskText)) return toast('This sprint is already in your checklist');
  if (studyTasks.length >= 100) return toast('Your checklist is full');
  studyTasks.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), text: taskText, done: false });
  saveStudyTasks();
  renderStudyTasks();
  renderSprint();
  toast('Sprint added to your checklist');
});
const sprintStyle = document.createElement('style');
sprintStyle.textContent = `
.khoj-sprint-time{font-size:10px;font-weight:800;letter-spacing:1px;color:#8bf3dc;background:#153b49;border:1px solid #2d6570;padding:7px 10px;border-radius:20px}
.khoj-sprint-card{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:22px 24px;border:1px solid #2b6170;border-radius:19px;background:radial-gradient(ellipse at 90% 0%,#235469,#123246 55%,#102131);box-shadow:0 16px 42px #02091044}
.khoj-sprint-copy{max-width:620px}
.khoj-sprint-kicker{font-size:10px;font-weight:800;letter-spacing:1.2px;color:#82ead6}
.khoj-sprint-copy h3{font-size:19px;margin:9px 0 6px;color:#f0fafc}
.khoj-sprint-copy p{font-size:13px;line-height:1.5;margin:0;color:#afc8d0}
.khoj-sprint-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.khoj-sprint-actions button{border:1px solid #4b7780;border-radius:10px;padding:10px 12px;background:#173c4b;color:#ddf7f1;font-size:12px;font-weight:700;cursor:pointer}
.khoj-sprint-actions #khoj-sprint-add{background:linear-gradient(135deg,#75e7d1,#48bfd2);border-color:#75e7d1;color:#08212a}
.khoj-sprint-actions button:hover{filter:brightness(1.08);transform:translateY(-1px)}
@media(max-width:650px){.khoj-sprint-card{align-items:flex-start;flex-direction:column;padding:19px}.khoj-sprint-actions{width:100%}}
`;
document.head.appendChild(sprintStyle);
renderSprint();
