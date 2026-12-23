'use strict';

(() => {
  const { h, peerColor, initials, i18n, loader, stats: statsModule, cards: cardsModule, exporter } = TGW;
  const { W, H, THEMES, Painter, loadFonts } = TGW.draw;
  const { loadEmoji } = TGW.emoji;

  const SITE = 'mochensky.github.io/tg-wrapped';

  const SAVE_CHOICES = { mode: ['zip', 'files', 'collage'], format: ['png', 'jpg', 'webp'], width: [1080, 720] };
  const SAVE_KEY = 'tgw-save';

  const $ = (id) => document.getElementById(id);
  const ui = () => i18n.L.ui;
  const screens = { upload: $('screen-upload'), loading: $('screen-loading'), viewer: $('screen-viewer') };

  const state = {
    archive: null,
    owner: null,
    years: [],
    year: null,
    stats: null,
    avatarUrl: null,
    slides: [],
    index: 0,
    anonymous: localStorage.getItem('tgw-anonymous') === '1',
    cards: null,
    assets: null,
    peerPhotos: new Map(),
    peerTarget: null,
    save: loadSaveSettings(),
    unselected: new Set(),
  };

  function show(name) {
    for (const [key, el] of Object.entries(screens)) el.hidden = key !== name;
    document.querySelector('.lang-switch--floating').hidden = name === 'viewer';
  }

  const setLoading = (text) => { $('loading-text').textContent = text; };

  function showError(message) {
    const box = $('upload-error');
    box.textContent = message;
    box.hidden = !message;
    show('upload');
  }

  function applyTranslations() {
    const strings = ui();
    document.documentElement.lang = i18n.L.code;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = strings[el.dataset.i18n]; });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = strings[el.dataset.i18nHtml]; });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = strings[el.dataset.i18nTitle]; });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', strings[el.dataset.i18nAria]));
    renderLanguageSwitch();
    updateAnonymousButton();
  }

  function renderLanguageSwitch() {
    document.querySelectorAll('[data-lang-switch]').forEach((container) => {
      container.replaceChildren(...i18n.languages.map((code) => h('button', {
        type: 'button',
        class: code === i18n.L.code ? 'is-active' : '',
        onclick: () => setLanguage(code),
      }, code.toUpperCase())));
    });
  }

  async function setLanguage(code) {
    if (code === i18n.L.code) return;
    i18n.setLanguage(code);
    applyTranslations();
    if (!state.stats) return;
    renderControls();
    if ($('photos-dialog').open) renderPhotoList();
    await renderSlides();
    showSlide(Math.min(state.index, state.slides.length - 1));
  }

  function initIntake() {
    const fileInput = $('file-input');
    const folderInput = $('folder-input');

    $('pick-folder').addEventListener('click', () => folderInput.click());
    $('pick-files').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => handleFiles(loader.sortFiles([...fileInput.files])));
    folderInput.addEventListener('change', () => handleFiles(loader.sortFiles([...folderInput.files])));

    $('avatar-input').addEventListener('change', (event) => {
      const file = event.target.files[0];
      if (file) setAvatar(file);
      event.target.value = '';
    });

    const dropzone = $('dropzone');
    window.addEventListener('dragover', (event) => {
      event.preventDefault();
      dropzone.classList.add('is-over');
    });

    window.addEventListener('dragleave', (event) => {
      if (!event.relatedTarget) dropzone.classList.remove('is-over');
    });

    window.addEventListener('drop', async (event) => {
      event.preventDefault();
      dropzone.classList.remove('is-over');
      const files = await loader.filesFromDrop(event.dataTransfer);
      if (state.stats && !files.json.length && files.images.length) {
        setAvatar(files.images[0]);
        return;
      }

      handleFiles(files);
    });

    drawBackdrop();
  }

  function drawBackdrop() {
    const canvas = $('intake-backdrop');
    const scale = 1920 / Math.max(window.innerWidth, window.innerHeight);
    canvas.width = Math.round(window.innerWidth * scale);
    canvas.height = Math.round(window.innerHeight * scale);
    new Painter(canvas.getContext('2d'), { avatar: null, emoji: new Map() }, THEMES.sky)
      .background([[60, 120, 1.2, -0.5], [canvas.width - 60, canvas.height - 100, 1.2, 0.4]]);
  }

  async function handleFiles(files) {
    showError('');
    if (!files.json.length) {
      showError(ui().noJson);
      return;
    }

    show('loading');
    try {
      const archive = await loader.loadArchive(files, setLoading);
      if (!archive.owner) throw new Error(ui().noOwner);
      state.archive = archive;
      state.owner = archive.owner;
      if (archive.avatarFile) replaceAvatarUrl(archive.avatarFile);
      state.years = statsModule.availableYears(archive, state.owner.id);
      state.year = state.years[0]?.year ?? new Date().getFullYear();
      await recompute();
    } catch (error) {
      console.error(error);
      showError(error.message || String(error));
    }
  }

  async function recompute() {
    show('loading');
    state.stats = await statsModule.computeStats(state.archive, state.owner.id, state.year, setLoading);
    await renderSlides();
    state.index = 0;
    renderControls();
    showSlide(0);
    show('viewer');
  }

  async function renderSlides() {
    setLoading(ui().drawing);
    const cards = cardsModule.buildCards(state.stats, state.owner, i18n.L);
    const glyphs = [...new Set(cards.flatMap((card) => card.glyphs))];

    const [avatar, images] = await Promise.all([
      state.avatarUrl ? loadImage(state.avatarUrl) : null,
      Promise.all(glyphs.map(loadEmoji)),
      loadFonts(),
    ]);

    state.cards = cards;
    state.assets = { avatar, emoji: new Map(glyphs.map((g, i) => [g, images[i]])), peers: peerImages() };
    drawSlides();
  }

  function drawSlides() {
    state.slides = state.cards.map((card) => {
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const painter = new Painter(canvas.getContext('2d'), state.assets, card.theme, { anonymous: state.anonymous });
      card.draw(painter);
      if (state.save.site) painter.site(SITE);
      return { id: card.id, canvas };
    });
  }

  function peerImages() {
    return new Map([...state.peerPhotos].map(([id, photo]) => [id, photo.image]));
  }

  function photoTargets() {
    const people = state.stats.people.slice(0, 5).map((p) => ({ id: String(p.id), name: p.name, kind: 'person' }));
    const groups = state.stats.groups.slice(0, 5).map((g) => ({ id: String(g.id), name: g.name, kind: 'group' }));
    return [...people, ...groups];
  }

  function openPhotos() {
    renderPhotoList();
    $('photos-dialog').showModal();
  }

  function renderPhotoList() {
    const targets = photoTargets();
    const rows = targets.map((target) => {
      const photo = state.peerPhotos.get(target.id);
      const [from, to] = peerColor(target.id);
      const preview = photo
        ? h('img', { class: 'peer__avatar', src: photo.url, alt: '' })
        : h('span', { class: 'peer__avatar', style: { background: `linear-gradient(${from}, ${to})` } }, initials(target.name));
      return h('li', { class: 'peer' },
        preview,
        h('span', { class: 'peer__name' }, target.name, h('small', null, target.kind === 'group' ? ui().kindGroup : ui().kindPerson)),
        photo ? h('button', { type: 'button', class: 'link', onclick: () => removePeerPhoto(target.id) }, ui().removePhoto) : null,
        h('button', { type: 'button', class: 'pill pill--light pill--small', onclick: () => pickPeerPhoto(target.id) }, photo ? ui().changePhoto : ui().addPhoto));
    });

    $('photos-list').replaceChildren(...(rows.length ? rows : [h('li', { class: 'peer peer--empty' }, ui().noPeople)]));
  }

  function pickPeerPhoto(id) {
    state.peerTarget = id;
    $('peer-input').click();
  }

  async function setPeerPhoto(file) {
    const id = state.peerTarget;
    if (!id || !file) return;
    const url = URL.createObjectURL(file);
    const image = await loadImage(url);
    if (!image) {
      URL.revokeObjectURL(url);
      return;
    }

    removePeerPhoto(id, { redraw: false });
    state.peerPhotos.set(id, { url, image });
    refreshPeers();
  }

  function removePeerPhoto(id, { redraw = true } = {}) {
    const photo = state.peerPhotos.get(id);
    if (!photo) return;
    URL.revokeObjectURL(photo.url);
    state.peerPhotos.delete(id);
    if (redraw) refreshPeers();
  }

  function refreshPeers() {
    state.assets.peers = peerImages();
    drawSlides();
    showSlide(state.index);
    renderPhotoList();
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function initViewer() {
    $('prev').addEventListener('click', () => step(-1));
    $('next').addEventListener('click', () => step(1));
    $('prev-button').addEventListener('click', () => step(-1));
    $('next-button').addEventListener('click', () => step(1));
    $('save-one').addEventListener('click', saveCurrent);
    $('open-save').addEventListener('click', openSave);
    $('close-save').addEventListener('click', () => $('save-dialog').close());
    $('save-toggle-all').addEventListener('click', toggleAllCards);
    $('save-site').addEventListener('change', toggleSite);
    $('save-submit').addEventListener('click', saveSelected);
    $('change-avatar').addEventListener('click', () => $('avatar-input').click());
    $('back').addEventListener('click', reset);
    $('anonymous').addEventListener('click', toggleAnonymous);
    $('open-photos').addEventListener('click', openPhotos);
    $('close-photos').addEventListener('click', () => $('photos-dialog').close());
    $('peer-input').addEventListener('change', (event) => {
      setPeerPhoto(event.target.files[0]);
      event.target.value = '';
    });

    document.addEventListener('keydown', (event) => {
      if (screens.viewer.hidden || document.querySelector('dialog[open]')) return;
      if (event.key === 'ArrowRight' || event.key === ' ') step(1);
      else if (event.key === 'ArrowLeft') step(-1);
      else return;
      event.preventDefault();
    });
  }

  function step(delta) {
    const next = Math.min(state.slides.length - 1, Math.max(0, state.index + delta));
    if (next !== state.index) showSlide(next);
  }

  function showSlide(index) {
    state.index = index;
    const slide = state.slides[index];
    $('frame').replaceChildren(slide.canvas);
    $('progress').replaceChildren(...state.slides.map((_, i) => h('span', { class: i <= index ? 'is-done' : '' })));
    $('prev-button').disabled = index === 0;
    $('next-button').disabled = index === state.slides.length - 1;
  }

  const RECENT_YEARS = 4;

  function selectYear(year) {
    if (year === state.year) return;
    state.year = year;
    recompute();
  }

  function renderControls() {
    const recent = state.years.slice(0, RECENT_YEARS);
    const older = state.years.slice(RECENT_YEARS);
    const parts = recent.map(({ year }) =>
      h('button', {
        type: 'button',
        class: year === state.year ? 'is-active' : '',
        onclick: () => selectYear(year),
      }, String(year)));

    if (older.length) {
      const olderSelected = older.some(({ year }) => year === state.year);
      parts.push(h('select', {
        class: `year-select${olderSelected ? ' is-active' : ''}`,
        title: ui().olderTitle,
        onchange: (event) => selectYear(Number(event.target.value)),
      },
      h('option', { value: '', disabled: true, selected: !olderSelected }, ui().older),
      older.map(({ year }) => h('option', { value: year, selected: year === state.year }, String(year)))));
    }

    if (state.owner.guessed) {
      const candidates = loader.candidateOwners(state.archive.chats);
      parts.push(h('select', {
        class: 'owner-select',
        title: ui().whoseRecap,
        onchange: (event) => {
          const picked = candidates.find((c) => c.id === event.target.value);
          state.owner = { id: picked.id, userId: Number(picked.id.slice(4)), firstName: picked.name, name: picked.name, username: '', bio: '', guessed: true };
          state.years = statsModule.availableYears(state.archive, picked.id);
          state.year = state.years[0]?.year ?? state.year;
          recompute();
        },
      }, candidates.map((c) => h('option', { value: c.id, selected: c.id === state.owner.id }, ui().thisIsMe(c.name)))));
    }

    $('years').replaceChildren(...parts);
  }

  function loadSaveSettings() {
    const settings = { mode: 'zip', format: 'png', width: 1080, site: true };
    try {
      const stored = JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
      for (const [key, choices] of Object.entries(SAVE_CHOICES)) if (choices.includes(stored[key])) settings[key] = stored[key];
      if (typeof stored.site === 'boolean') settings.site = stored.site;
    } catch {
      localStorage.removeItem(SAVE_KEY);
    }

    return settings;
  }

  function changeSaveSettings(changes) {
    Object.assign(state.save, changes);
    localStorage.setItem(SAVE_KEY, JSON.stringify(state.save));
    renderSaveDialog();
  }

  const selectedSlides = () => state.slides
    .map((slide, i) => ({ ...slide, number: i + 1 }))
    .filter((slide) => !state.unselected.has(slide.id));

  function openSave() {
    $('save-error').hidden = true;
    renderSaveCards();
    renderSaveDialog();
    $('save-dialog').showModal();
  }

  function renderSaveCards() {
    $('save-cards').replaceChildren(...state.slides.map((slide, i) => {
      const preview = document.createElement('canvas');
      preview.width = 144;
      preview.height = 256;
      const ctx = preview.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(slide.canvas, 0, 0, preview.width, preview.height);
      return h('button', {
        type: 'button',
        class: 'save__card',
        'aria-label': String(i + 1),
        'aria-pressed': String(!state.unselected.has(slide.id)),
        onclick: (event) => {
          if (!state.unselected.delete(slide.id)) state.unselected.add(slide.id);
          event.currentTarget.setAttribute('aria-pressed', String(!state.unselected.has(slide.id)));
          renderSaveDialog();
        },
      }, preview);
    }));
  }

  function renderSaveDialog() {
    const strings = ui();
    const selected = selectedSlides().length;
    const total = state.slides.length;
    $('save-count').textContent = strings.saveCards(selected, total);
    $('save-toggle-all').textContent = selected === total ? strings.selectNone : strings.selectAll;
    $('save-site').checked = state.save.site;
    $('save-submit').textContent = strings.saveButton;
    $('save-submit').disabled = !selected;

    const labels = {
      mode: [strings.saveMode, (value) => strings.modes[value]],
      format: [strings.saveFormat, (value) => value.toUpperCase()],
      width: [strings.saveSize, (value) => `${value}×${(value * H) / W}`],
    };
    $('save-options').replaceChildren(...Object.entries(labels).map(([key, [title, label]]) => h('div', { class: 'save__option' },
      h('span', { class: 'save__label' }, title),
      h('div', { class: 'years', role: 'group', 'aria-label': title }, SAVE_CHOICES[key].map((value) => h('button', {
        type: 'button',
        class: value === state.save[key] ? 'is-active' : '',
        'aria-pressed': String(value === state.save[key]),
        onclick: () => {
          changeSaveSettings({ [key]: value });
          $('save-options').querySelector(`[data-choice="${key}-${value}"]`).focus();
        },
        'data-choice': `${key}-${value}`,
      }, label(value)))),
      key === 'width' && state.save.mode === 'collage' ? h('small', null, strings.collageNote) : null)));
  }

  function toggleAllCards() {
    const everySelected = !state.unselected.size;
    state.unselected = new Set(everySelected ? state.slides.map((slide) => slide.id) : []);
    renderSaveCards();
    renderSaveDialog();
  }

  function toggleSite(event) {
    changeSaveSettings({ site: event.target.checked });
    drawSlides();
    showSlide(state.index);
    renderSaveCards();
  }

  async function saveCurrent() {
    const button = $('save-one');
    button.disabled = true;
    try {
      const slide = { ...state.slides[state.index], number: state.index + 1 };
      await exporter.save([slide], { ...state.save, mode: 'files', year: state.year });
    } catch (error) {
      console.error(error);
      openSave();
      showSaveError();
    }

    button.disabled = false;
  }

  async function saveSelected() {
    const button = $('save-submit');
    button.disabled = true;
    $('save-error').hidden = true;
    try {
      await exporter.save(selectedSlides(), { ...state.save, year: state.year }, (i, total) => { button.textContent = ui().saving(i, total); });
    } catch (error) {
      console.error(error);
      showSaveError();
    }

    renderSaveDialog();
  }

  function showSaveError() {
    $('save-error').textContent = ui().saveFailed;
    $('save-error').hidden = false;
  }

  function toggleAnonymous() {
    state.anonymous = !state.anonymous;
    localStorage.setItem('tgw-anonymous', state.anonymous ? '1' : '0');
    updateAnonymousButton();
    if (!state.cards) return;
    drawSlides();
    showSlide(state.index);
  }

  function updateAnonymousButton() {
    const button = $('anonymous');
    button.classList.toggle('is-active', state.anonymous);
    button.setAttribute('aria-pressed', String(state.anonymous));
    button.title = state.anonymous ? ui().anonymousOn : ui().anonymousOff;
  }

  function replaceAvatarUrl(file) {
    if (state.avatarUrl) URL.revokeObjectURL(state.avatarUrl);
    state.avatarUrl = URL.createObjectURL(file);
  }

  async function setAvatar(file) {
    replaceAvatarUrl(file);
    if (!state.stats) return;
    const index = state.index;
    await renderSlides();
    showSlide(Math.min(index, state.slides.length - 1));
  }

  function reset() {
    if (state.avatarUrl) URL.revokeObjectURL(state.avatarUrl);
    for (const photo of state.peerPhotos.values()) URL.revokeObjectURL(photo.url);
    state.peerPhotos.clear();
    state.unselected.clear();
    Object.assign(state, { archive: null, owner: null, years: [], year: null, stats: null, avatarUrl: null, cards: null, assets: null, slides: [], index: 0 });
    $('file-input').value = '';
    $('folder-input').value = '';
    show('upload');
  }

  applyTranslations();
  initIntake();
  initViewer();
  window.addEventListener('resize', drawBackdrop);
})();
