'use strict';

(() => {
  const { nextFrame } = TGW;
  const { parseLargeJson } = TGW.stream;

  const LARGE_FILE = 100 * 1024 * 1024;

  const SKIPPED_DIRS = new Set(['chats', 'files', 'photos', 'video_files', 'voice_messages',
    'round_video_messages', 'stickers', 'animations', 'audio_files', 'stories', 'contacts', 'css', 'js', 'images']);
  const isJson = (path) => /\.json$/i.test(path);
  const isProfilePhoto = (path) => /profile_pictures[\\/][^\\/]+\.(jpe?g|png|webp)$/i.test(path);
  const isImage = (path) => /\.(jpe?g|png|webp)$/i.test(path);

  function sortFiles(files) {
    const json = [];
    const images = [];
    for (const file of files) {
      const path = file.webkitRelativePath || file.name;
      if (isJson(path)) json.push(file);
      else if (isImage(path) && (isProfilePhoto(path) || !file.webkitRelativePath)) images.push(file);
    }

    return { json, images };
  }

  async function filesFromDrop(dataTransfer) {
    const entries = [...dataTransfer.items]
      .map((item) => item.webkitGetAsEntry && item.webkitGetAsEntry())
      .filter(Boolean);
    if (!entries.length) return sortFiles([...dataTransfer.files]);
    const json = [];
    const images = [];
    for (const entry of entries) await walkEntry(entry, json, images, entries.length === 1 && entry.isFile);
    return { json, images };
  }

  async function walkEntry(entry, json, images, single) {
    if (entry.isFile) {
      const wanted = isJson(entry.name) || isProfilePhoto(entry.fullPath) || (single && isImage(entry.name));
      if (!wanted) return;
      const file = await new Promise((ok, fail) => entry.file(ok, fail));
      (isJson(entry.name) ? json : images).push(file);
      return;
    }

    if (SKIPPED_DIRS.has(entry.name)) return;
    const reader = entry.createReader();
    for (;;) {
      const batch = await new Promise((ok, fail) => reader.readEntries(ok, fail));
      if (!batch.length) break;
      for (const child of batch) await walkEntry(child, json, images, false);
    }
  }

  async function loadArchive({ json, images = [] }, onProgress = () => {}) {
    const archive = {
      owner: null,
      chats: new Map(),
      contactsCount: null,
      sessionsCount: null,
      profilePictures: [],
      stickerPacks: null,
      skipped: [],
    };

    for (const [index, file] of json.entries()) {
      onProgress(TGW.i18n.L.ui.reading(file.name, index + 1, json.length, formatSize(file.size)));
      await nextFrame();
      let data;
      try {
        data = file.size < LARGE_FILE
          ? JSON.parse(await file.text())
          : await parseLargeJson(file, (done) => onProgress(TGW.i18n.L.ui.readingLarge(file.name, Math.round(done * 100), formatSize(file.size))));
      } catch (error) {
        console.error(error);
        archive.skipped.push(error instanceof SyntaxError ? TGW.i18n.L.ui.notJson(file.name) : TGW.i18n.L.ui.unreadable(file.name));
        continue;
      }

      if (!mergeExport(archive, data)) archive.skipped.push(TGW.i18n.L.ui.notExport(file.name));
    }

    const chats = [...archive.chats.values()];
    if (!chats.length) {
      throw new Error([TGW.i18n.L.ui.noChats, ...archive.skipped].join('\n'));
    }

    return {
      ...archive,
      chats,
      owner: archive.owner || inferOwner(chats),
      avatarFile: findAvatar(archive.profilePictures, images),
    };
  }

  function mergeExport(archive, data) {
    if (!data || typeof data !== 'object') return false;
    if (Array.isArray(data.messages)) {
      addChat(archive, data);
      return true;
    }

    if (Array.isArray(data.installed_stickers) || Array.isArray(data.created_stickers)) {
      archive.stickerPacks = {
        installed: data.installed_stickers?.length ?? 0,
        created: data.created_stickers?.length ?? 0,
      };

      return true;
    }

    const isFullExport = data.personal_information || data.chats || data.left_chats || data.contacts;
    if (!isFullExport) return false;
    const info = data.personal_information;
    if (info && info.user_id) {
      archive.owner = {
        id: `user${info.user_id}`,
        userId: Number(info.user_id),
        firstName: info.first_name || '',
        name: [info.first_name, info.last_name].filter(Boolean).join(' ').trim(),
        username: String(info.username || '').replace(/^@+/, ''),
        bio: info.bio || '',
      };
    }

    if (data.contacts?.list) archive.contactsCount = data.contacts.list.length;
    if (data.sessions?.list) archive.sessionsCount = data.sessions.list.length;
    if (Array.isArray(data.profile_pictures)) archive.profilePictures = data.profile_pictures;
    for (const chat of data.chats?.list || []) addChat(archive, chat);
    for (const chat of data.left_chats?.list || []) addChat(archive, { ...chat, left: true });
    return true;
  }

  function addChat(archive, raw) {
    if (!Array.isArray(raw.messages)) return;
    const id = String(raw.id ?? raw.name ?? archive.chats.size);
    const existing = archive.chats.get(id);
    if (existing && existing.messages.length >= raw.messages.length) return;
    archive.chats.set(id, {
      id,
      name: raw.name || (raw.type === 'saved_messages' ? TGW.i18n.L.ui.saved : TGW.i18n.L.ui.deleted),
      type: raw.type || 'unknown',
      left: Boolean(raw.left),
      messages: raw.messages,
    });
  }

  function findAvatar(profilePictures, images) {
    if (!images.length) return null;
    const byName = new Map(images.map((file) => [file.name, file]));
    const newestFirst = [...profilePictures].sort((a, b) => String(b.date).localeCompare(String(a.date)));
    for (const picture of newestFirst) {
      const name = String(picture.photo || '').split(/[\\/]/).pop();
      if (byName.has(name)) return byName.get(name);
    }

    const fromFolder = images
      .filter((file) => isProfilePhoto(file.webkitRelativePath || `profile_pictures/${file.name}`))
      .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
    return fromFolder[0] || (images.length === 1 ? images[0] : null);
  }

  function inferOwner(chats) {
    const best = candidateOwners(chats, 1)[0];
    return best ? { id: best.id, userId: Number(best.id.slice(4)), firstName: best.name, name: best.name, username: '', bio: '', guessed: true } : null;
  }

  function candidateOwners(chats, limit = 6) {
    const seen = new Map();
    for (const chat of chats) {
      const inThisChat = new Set();
      for (const message of chat.messages) {
        const id = message.from_id;
        if (!id || !id.startsWith('user')) continue;
        const entry = seen.get(id) || { id, name: message.from || id, chats: 0, count: 0 };
        entry.count += 1;
        if (!inThisChat.has(id)) {
          entry.chats += 1;
          inThisChat.add(id);
        }

        seen.set(id, entry);
      }
    }

    return [...seen.values()]
      .sort((a, b) => b.chats - a.chats || b.count - a.count)
      .slice(0, limit);
  }

  function formatSize(bytes) {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  TGW.loader = { sortFiles, filesFromDrop, loadArchive, candidateOwners };
})();
