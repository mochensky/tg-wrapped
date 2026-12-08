'use strict';

(() => {
  const { increment, topEntries, median, nextFrame } = TGW;
  const { messageText, forEachWord, countWords, forEachEmoji } = TGW.text;

  const CONVERSATION_GAP = 6 * 3600;
  const REPLY_WINDOW = 12 * 3600;
  const NIGHT_HOURS = new Set([0, 1, 2, 3, 4, 5]);
  const isGroup = (type) => type.includes('group');
  const isPersonal = (type) => type === 'personal_chat';

  function parseDate(message) {
    const date = message.date;
    if (typeof date !== 'string' || date.length < 13) return null;
    const year = Number(date.slice(0, 4));
    const month = Number(date.slice(5, 7)) - 1;
    const day = Number(date.slice(8, 10));
    const hour = Number(date.slice(11, 13));
    const minute = Number(date.slice(14, 16)) || 0;
    const ts = Number(message.date_unixtime) || Date.parse(date) / 1000;
    return { year, month, day, hour, minute, ts, dayKey: date.slice(0, 10) };
  }

  function availableYears(archive, ownerId) {
    const years = new Map();
    for (const chat of archive.chats) {
      for (const message of chat.messages) {
        if (message.type !== 'message') continue;
        if (message.from_id !== ownerId && chat.type !== 'saved_messages') continue;
        const year = Number(String(message.date).slice(0, 4));
        if (year) increment(years, year);
      }
    }

    return [...years.entries()].sort((a, b) => b[0] - a[0]).map(([year, count]) => ({ year, count }));
  }

  function createState(year) {
    return {
      year,
      sent: 0,
      received: 0,
      previousYearSent: 0,
      words: 0,
      chars: 0,
      edited: 0,
      forwarded: 0,
      night: 0,
      saved: 0,
      byMonth: new Array(12).fill(0),
      byHour: new Array(24).fill(0),
      heat: Array.from({ length: 7 }, () => new Array(24).fill(0)),
      byDay: new Map(),
      byDayChat: new Map(),
      wordCounts: new Map(),
      emojiCounts: new Map(),
      stickerEmoji: new Map(),
      media: { stickers: 0, voice: 0, voiceSeconds: 0, longestVoice: 0, circles: 0, circlesSeconds: 0, gifs: 0, photos: 0, videos: 0, files: 0 },
      habits: { textMessages: 0, questions: 0, caps: 0, links: 0, premiumEmoji: 0 },
      premiumEmoji: new Map(),
      dayBounds: new Map(),
      calls: { count: 0, outgoing: 0, incoming: 0, missed: 0, seconds: 0, longest: null, byPerson: new Map() },
      reactionsGiven: new Map(),
      reactionsReceived: new Map(),
      people: [],
      groups: [],
      newPeople: [],
      longestMessage: null,
      firstMessage: null,
      archiveSince: null,
    };
  }

  async function computeStats(archive, ownerId, year, onProgress = () => {}) {
    const state = createState(year);
    const chats = archive.chats;
    for (const [index, chat] of chats.entries()) {
      if (index % 25 === 0) {
        onProgress(TGW.i18n.L.ui.counting(index, chats.length));
        await nextFrame();
      }

      processChat(state, chat, ownerId);
    }

    return finalize(state, archive);
  }

  function processChat(state, chat, ownerId) {
    const personal = isPersonal(chat.type);
    const group = isGroup(chat.type);
    const saved = chat.type === 'saved_messages';
    const chatName = chat.name || TGW.i18n.L.ui.deleted;
    const person = { id: Number(chat.id) || 0, name: chatName, mine: 0, theirs: 0, iStarted: 0, theyStarted: 0, myReplies: [], theirReplies: [], myLongestReply: 0, theirLongestReply: 0, calls: 0, callSeconds: 0 };
    let groupMine = 0;
    let groupTotal = 0;
    let firstEverYear = null;
    let previous = null;
    for (const message of chat.messages) {
      const date = parseDate(message);
      if (!date) continue;
      if (firstEverYear === null && message.type === 'message') firstEverYear = date.year;
      if (!state.archiveSince || date.ts < state.archiveSince.ts) state.archiveSince = { ts: date.ts, dayKey: date.dayKey, year: date.year };
      const mine = saved || (message.from_id ?? message.actor_id) === ownerId;
      if (message.type === 'service') {
        if (date.year === state.year && message.action === 'phone_call') {
          countCall(state, message, mine, chatName, date, person);
        }

        continue;
      }

      if (message.type !== 'message') continue;
      if (date.year === state.year - 1 && mine && !saved) state.previousYearSent += 1;
      if (date.year !== state.year) {
        previous = null;
        continue;
      }

      countReactions(state, message, mine, ownerId);
      if (personal) {
        trackConversation(person, previous, mine, date.ts);
        previous = { mine, ts: date.ts };
      }

      if (!mine) {
        if (personal) {
          person.theirs += 1;
          state.received += 1;
        }

        if (group) groupTotal += 1;
        continue;
      }

      if (saved) state.saved += 1;
      if (personal) person.mine += 1;
      if (group) {
        groupMine += 1;
        groupTotal += 1;
      }

      countOwnMessage(state, message, date, chatName);
    }

    if (personal) {
      const total = person.mine + person.theirs;
      if (total > 0) state.people.push(person);
      if (firstEverYear === state.year && person.mine > 0 && person.theirs > 0) state.newPeople.push({ id: person.id, name: chatName });
    }

    if (group && groupMine > 0) state.groups.push({ id: Number(chat.id) || 0, name: chatName, mine: groupMine, total: groupTotal });
  }

  function trackConversation(person, previous, mine, ts) {
    const gap = previous ? ts - previous.ts : Infinity;
    if (previous && previous.mine !== mine && gap > 0) {
      if (mine) person.myLongestReply = Math.max(person.myLongestReply, gap);
      else person.theirLongestReply = Math.max(person.theirLongestReply, gap);
    }

    if (gap >= CONVERSATION_GAP) {
      if (mine) person.iStarted += 1;
      else person.theyStarted += 1;
      return;
    }

    if (previous.mine !== mine && gap >= 0 && gap <= REPLY_WINDOW) {
      (mine ? person.myReplies : person.theirReplies).push(gap);
    }
  }

  function countOwnMessage(state, message, date, chatName) {
    state.sent += 1;
    state.byMonth[date.month] += 1;
    state.byHour[date.hour] += 1;
    state.heat[weekdayIndex(date)][date.hour] += 1;
    increment(state.byDay, date.dayKey);
    if (NIGHT_HOURS.has(date.hour)) state.night += 1;
    let perChat = state.byDayChat.get(date.dayKey);
    if (!perChat) state.byDayChat.set(date.dayKey, (perChat = new Map()));
    increment(perChat, chatName);
    trackDayBounds(state, date);
    if (!state.firstMessage || date.ts < state.firstMessage.ts) {
      state.firstMessage = { ts: date.ts, chat: chatName, date: message.date, text: messageText(message).slice(0, 140) };
    }

    if (message.edited) state.edited += 1;
    if (message.forwarded_from) {
      state.forwarded += 1;
      return;
    }

    countMedia(state, message);
    countPremiumEmoji(state, message);
    const text = messageText(message);
    if (!text) return;
    countHabits(state, message, text);
    state.chars += text.length;
    state.words += countWords(text);
    forEachWord(text, (word) => increment(state.wordCounts, word));
    forEachEmoji(text, (emoji) => increment(state.emojiCounts, asEmoji(emoji)));
    if (!state.longestMessage || text.length > state.longestMessage.length) {
      state.longestMessage = { length: text.length, chat: chatName, dayKey: date.dayKey, text: text.slice(0, 280) };
    }
  }

  const DAY_START = 5 * 60;
  const pad = (n) => String(n).padStart(2, '0');

  function trackDayBounds(state, date) {
    let key = date.dayKey;
    if (date.hour * 60 + date.minute < DAY_START) {
      const previous = new Date(date.year, date.month, date.day - 1);
      key = `${previous.getFullYear()}-${pad(previous.getMonth() + 1)}-${pad(previous.getDate())}`;
    }

    const minutes = (date.hour * 60 + date.minute - DAY_START + 1440) % 1440;
    const bounds = state.dayBounds.get(key);
    if (!bounds) state.dayBounds.set(key, { first: minutes, last: minutes });
    else {
      bounds.first = Math.min(bounds.first, minutes);
      bounds.last = Math.max(bounds.last, minutes);
    }
  }

  const LINK = /https?:\/\/|www\./i;

  function countHabits(state, message, text) {
    const { habits } = state;
    habits.textMessages += 1;
    if (text.includes('?')) habits.questions += 1;
    const letters = text.replace(/[^\p{L}]/gu, '');
    if (letters.length >= 4 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()) habits.caps += 1;
    if (LINK.test(text)) habits.links += 1;
  }

  function countPremiumEmoji(state, message) {
    if (!Array.isArray(message.text_entities)) return;
    for (const entity of message.text_entities) {
      if (entity?.type !== 'custom_emoji') continue;
      state.habits.premiumEmoji += 1;
      if (!entity.document_id) continue;
      const id = String(entity.document_id);
      const entry = state.premiumEmoji.get(id) || { glyph: asEmoji(entity.text || '⭐'), count: 0 };
      entry.count += 1;
      state.premiumEmoji.set(id, entry);
    }
  }

  function countMedia(state, message) {
    const { media } = state;
    switch (message.media_type) {
      case 'sticker':
        media.stickers += 1;
        if (message.sticker_emoji) increment(state.stickerEmoji, asEmoji(message.sticker_emoji));
        return;
      case 'voice_message':
        media.voice += 1;
        media.voiceSeconds += Number(message.duration_seconds) || 0;
        media.longestVoice = Math.max(media.longestVoice, Number(message.duration_seconds) || 0);
        return;
      case 'video_message':
        media.circles += 1;
        media.circlesSeconds += Number(message.duration_seconds) || 0;
        return;
      case 'animation':
        media.gifs += 1;
        return;
      case 'video_file':
        media.videos += 1;
        return;
      default:
        if (message.photo) media.photos += 1;
        else if (message.file) media.files += 1;
    }
  }

  function countCall(state, message, mine, chatName, date, person) {
    const { calls } = state;
    const seconds = Number(message.duration_seconds) || 0;
    const missed = !seconds && ['missed', 'busy'].includes(message.discard_reason);
    calls.count += 1;
    if (mine) calls.outgoing += 1;
    else calls.incoming += 1;
    if (missed && !mine) calls.missed += 1;
    calls.seconds += seconds;
    increment(calls.byPerson, chatName, seconds);
    person.calls += 1;
    person.callSeconds += seconds;
    if (!calls.longest || seconds > calls.longest.seconds) {
      calls.longest = { seconds, name: chatName, dayKey: date.dayKey };
    }
  }

  function asEmoji(glyph) {
    return /^\p{Emoji}$/u.test(glyph) && !/\p{Emoji_Presentation}/u.test(glyph) ? `${glyph}️` : glyph;
  }

  function countReactions(state, message, mine, ownerId) {
    if (!Array.isArray(message.reactions)) return;
    for (const reaction of message.reactions) {
      const label = reaction.emoji ? asEmoji(reaction.emoji) : reaction.type === 'custom_emoji' ? '✶' : '?';
      if (mine) increment(state.reactionsReceived, label, Number(reaction.count) || 0);
      if (Array.isArray(reaction.recent) && reaction.recent.some((r) => r.from_id === ownerId)) {
        increment(state.reactionsGiven, label);
      }
    }
  }

  function weekdayIndex(date) {
    return (new Date(date.year, date.month, date.day).getDay() + 6) % 7;
  }

  function dayStreaks(byDay, year) {
    let longest = { length: 0, from: null, to: null };
    let currentLength = 0;
    let currentFrom = null;
    const cursor = new Date(year, 0, 1);
    while (cursor.getFullYear() === year) {
      const key = dayKeyOf(cursor);
      if (byDay.has(key)) {
        if (currentLength === 0) currentFrom = key;
        currentLength += 1;
        if (currentLength > longest.length) longest = { length: currentLength, from: currentFrom, to: key };
      } else {
        currentLength = 0;
      }

      cursor.setDate(cursor.getDate() + 1);
    }

    return { activeDays: byDay.size, longestStreak: longest };
  }

  const dayKeyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  function finalize(state, archive) {
    const people = state.people
      .map((p) => ({
        id: p.id,
        name: p.name,
        mine: p.mine,
        theirs: p.theirs,
        total: p.mine + p.theirs,
        iStarted: p.iStarted,
        theyStarted: p.theyStarted,
        myReplyMedian: median(p.myReplies),
        theirReplyMedian: median(p.theirReplies),
        calls: p.calls,
        callSeconds: p.callSeconds,
      }))
      .sort((a, b) => b.total - a.total);
    const allMyReplies = state.people.flatMap((p) => p.myReplies);
    const allTheirReplies = state.people.flatMap((p) => p.theirReplies);
    const busiest = topEntries(state.byDay, 1)[0];
    const busiestDay = busiest && {
      dayKey: busiest[0],
      count: busiest[1],
      chat: topEntries(state.byDayChat.get(busiest[0]), 1)[0],
    };

    const peakHour = state.byHour.indexOf(Math.max(...state.byHour));
    const weekdayTotals = state.heat.map((row) => row.reduce((a, b) => a + b, 0));
    const peakWeekday = weekdayTotals.indexOf(Math.max(...weekdayTotals));
    return {
      year: state.year,
      totals: {
        sent: state.sent,
        received: state.received,
        previousYearSent: state.previousYearSent,
        words: state.words,
        chars: state.chars,
        edited: state.edited,
        forwarded: state.forwarded,
        night: state.night,
        saved: state.saved,
      },

      byMonth: state.byMonth,
      byHour: state.byHour,
      byDay: state.byDay,
      heat: state.heat,
      peakHour,
      peakWeekday,
      busiestDay,
      ...dayStreaks(state.byDay, state.year),
      people,
      groups: state.groups.sort((a, b) => b.mine - a.mine),
      newPeople: state.newPeople,
      replies: {
        mine: median(allMyReplies),
        theirs: median(allTheirReplies),
        myLongest: Math.max(0, ...state.people.map((p) => p.myLongestReply)),
        theirLongest: Math.max(0, ...state.people.map((p) => p.theirLongestReply)),
      },

      topWords: topEntries(state.wordCounts, 30),
      topEmoji: topEntries(state.emojiCounts, 10),
      topStickers: topEntries(state.stickerEmoji, 6),
      media: state.media,
      habits: state.habits,
      routine: routine(state.dayBounds),
      premium: {
        uses: state.habits.premiumEmoji,
        distinct: state.premiumEmoji.size,
        top: [...state.premiumEmoji.values()].sort((a, b) => b.count - a.count).slice(0, 5),
      },

      calls: { ...state.calls, top: topEntries(state.calls.byPerson, 3) },
      reactions: {
        given: topEntries(state.reactionsGiven, 6),
        givenTotal: sum(state.reactionsGiven),
        received: topEntries(state.reactionsReceived, 6),
        receivedTotal: sum(state.reactionsReceived),
      },

      archiveSince: state.archiveSince,
      longestMessage: state.longestMessage,
      firstMessage: state.firstMessage,
      account: {
        contacts: archive.contactsCount,
        sessions: archive.sessionsCount,
        profilePictures: archive.profilePicturesCount,
        chats: archive.chats.length,
        stickerPacks: archive.stickerPacks,
      },
    };
  }

  function routine(dayBounds) {
    if (dayBounds.size < 7) return null;
    const days = [...dayBounds.values()];
    const clock = (minutes) => {
      const m = (Math.round(minutes) + DAY_START) % 1440;
      return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
    };

    return { firstText: clock(median(days.map((d) => d.first))), lastText: clock(median(days.map((d) => d.last))) };
  }

  const sum = (map) => [...map.values()].reduce((a, b) => a + b, 0);

  TGW.stats = { computeStats, availableYears };
})();
