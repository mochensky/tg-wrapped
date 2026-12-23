'use strict';

(() => {
  const { W, H, M, THEMES } = TGW.draw;

  const CX = W / 2;
  const CHARS_PER_PAGE = 1800;
  const CUSTOM_EMOJI = '✶';

  const percent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);
  const hour = (h) => `${String(h).padStart(2, '0')}:00`;

  function buildCards(stats, owner, L) {
    const ctx = { stats, owner, year: stats.year, L, T: L.card };
    return [
      cover, sent, months, streak, personOfYear, topChats,
      voice, words, habits, emojiCard, groups, summary, fullPicture,
    ].map((make) => make(ctx)).filter(Boolean);
  }

  function hero(p, { kicker, headline, label, note, middle = 960, size = 230 }) {
    const headlineSize = p.fitSize(headline, size, 800, W - 2 * M, { display: true, min: 60 });
    const top = middle - headlineSize * 0.35;
    if (kicker) p.text(kicker, CX, top - 150, { size: 52, maxWidth: W - 2 * M });
    p.text(headline, CX, top + headlineSize * 0.36, { size: headlineSize, weight: 800, display: true, glow: true });

    let y = top + headlineSize * 0.36 + 150;
    if (label) {
      p.text(label, CX, y, { size: 64, weight: 600, maxWidth: W - 2 * M });
      y += 90;
    }
    if (note) y = p.paragraph(note, y, { size: 44 });
    return y;
  }

  function rankedList(p, items, top, rowHeight = 190) {
    items.forEach((item, i) => {
      const mid = top + i * rowHeight + rowHeight / 2;
      const x = M + 240;
      p.text(String(i + 1), M + 30, mid + 26, { size: 72, weight: 800, display: true });
      p.avatar({ cx: M + 160, cy: mid, size: 100, secret: true, ...item.avatar });
      p.text(item.title, x, mid - 4, { size: 48, weight: 700, align: 'left', maxWidth: W - M - x, secret: true });
      p.text(item.subtitle, x, mid + 46, { size: 34, color: p.soft(0.65), align: 'left', maxWidth: W - M - x });
    });
    return top + items.length * rowHeight;
  }

  function title(p, kicker, big) {
    p.text(kicker, CX, 400, { size: 52 });
    p.text(big, CX, 520, { size: p.fitSize(big, 92, 800, W - 2 * M, { display: true }), weight: 800, display: true, glow: true });
  }

  function statRow(p, items, y) {
    const column = (W - 2 * M) / items.length;
    items.forEach(([value, label], i) => {
      const cx = M + column * i + column / 2;
      p.text(value, cx, y, { size: p.fitSize(value, 64, 800, column - 20, { display: true }), weight: 800, display: true });
      p.text(label, cx, y + 56, { size: 32, color: p.soft(0.7), maxWidth: column - 10 });
    });
  }

  function cover({ stats, owner, year, T }) {
    return {
      id: 'cover',
      theme: THEMES.sky,
      glyphs: [],
      draw(p) {
        p.background([[120, 200, 1.2, -0.5], [980, 1760, 1.2, 0.4]]);
        p.text(T.myTelegram, CX, 430, { size: 64, weight: 600 });
        p.text(String(year), CX, 640, { size: 230, weight: 800, display: true, glow: true });
        p.avatar({ cx: CX, cy: 1010, size: 360, image: p.assets.avatar, name: owner.name, id: owner.userId, ring: true });

        const name = owner.name || T.unnamed;
        p.text(name, CX, 1330, { size: p.fitSize(name, 72, 700, W - 2 * M), weight: 700, color: '#ffffff' });
        if (owner.username) p.text(`@${owner.username}`, CX, 1400, { size: 44, color: p.soft(0.8) });
        p.paragraph(T.coverLine(stats.totals.sent, stats.people.length), 1530, { size: 40, maxWidth: W - 2 * M - 60 });
      },
    };
  }

  function sent({ stats, owner, year, L, T }) {
    const { totals } = stats;
    if (!totals.sent) return null;

    const pages = Math.round(totals.chars / CHARS_PER_PAGE);
    const change = totals.previousYearSent
      ? Math.round(((totals.sent - totals.previousYearSent) / totals.previousYearSent) * 100)
      : null;
    const note = [
      T.sentWords(totals.words, pages),
      change !== null && T.sentChange(change, year - 1),
    ].filter(Boolean).join(' ');

    return {
      id: 'messages',
      theme: THEMES.ice,
      glyphs: ['✍️'],
      draw(p) {
        p.background([[80, 150, 1, -0.4], [1020, 1820, 1.15, 0.35]]);
        p.tag(owner, year);
        p.emoji('✍️', CX - 70, 460, 140);
        hero(p, { kicker: T.sentKicker(totals.sent), headline: L.fmt(totals.sent), label: T.sentLabel(totals.sent), note, middle: 1000 });
      },
    };
  }

  function months({ stats, owner, year, L, T }) {
    const { byMonth, busiestDay, peakHour, peakWeekday, routine } = stats;
    if (!stats.totals.sent) return null;

    const max = Math.max(...byMonth);
    const peak = byMonth.indexOf(max);

    return {
      id: 'months',
      theme: THEMES.premium,
      glyphs: [],
      draw(p) {
        p.background([[1000, 220, 1.1, 0.5], [60, 1780, 1, -0.3]]);
        p.tag(owner, year);
        p.text(T.loudest, CX, 400, { size: 52 });

        const month = L.months[peak].toUpperCase();
        p.text(month, CX, 560, { size: p.fitSize(month, 150, 800, W - 2 * M, { display: true }), weight: 800, display: true, glow: true });
        p.text(L.count(max, L.F.message), CX, 660, { size: 56, weight: 600 });

        const top = 780;
        const height = 560;
        const gap = 14;
        const barWidth = (W - 2 * M - gap * 11) / 12;
        byMonth.forEach((value, i) => {
          const x = M + i * (barWidth + gap);
          const h = Math.max(12, (value / Math.max(1, max)) * height);
          const active = i === peak;
          p.rect(x, top + height - h, barWidth, h, barWidth / 2, active ? p.ink : p.soft(0.28));
          p.text(L.monthsShort[i], x + barWidth / 2, top + height + 50, { size: 26, weight: active ? 700 : 500, color: active ? p.ink : p.soft(0.6) });
        });

        statRow(p, [
          routine && [routine.firstText, T.firstText],
          [hour(peakHour), T.peakHour],
          routine && [routine.lastText, T.lastText],
        ].filter(Boolean), 1480);

        const note = T.favoriteDay(L.weekdays[peakWeekday]) + (busiestDay ? T.busiestDay(busiestDay.dayKey, busiestDay.count) : '');
        p.paragraph(note, 1680, { size: 42 });
      },
    };
  }

  function streak({ stats, owner, year, L, T }) {
    const { byDay, activeDays, longestStreak, totals } = stats;
    if (!totals.sent) return null;

    const night = percent(totals.night, totals.sent);

    return {
      id: 'streak',
      theme: THEMES.stars,
      glyphs: ['🔥'],
      draw(p) {
        p.background([[100, 120, 1.1, -0.2], [1000, 1840, 1.1, 0.5]]);
        p.tag(owner, year);
        p.emoji('🔥', CX - 60, 290, 120);
        p.text(String(longestStreak.length), CX, 640, { size: 230, weight: 800, display: true, glow: true });
        p.text(T.inARow(longestStreak.length), CX, 740, { size: 52, weight: 600 });
        if (longestStreak.length > 1) {
          p.text(`${L.day(longestStreak.from)} — ${L.day(longestStreak.to)}`, CX, 810, { size: 40, color: p.soft(0.7) });
        }

        const max = Math.max(1, ...byDay.values());
        const columns = 4;
        const gapX = 36;
        const monthWidth = (W - 2 * M - gapX * (columns - 1)) / columns;
        const cell = monthWidth / 7;

        for (let m = 0; m < 12; m++) {
          const x0 = M + (m % columns) * (monthWidth + gapX);
          const y0 = 900 + Math.floor(m / columns) * (cell * 6 + 70);
          p.text(L.monthsShort[m], x0, y0 + 26, { size: 24, weight: 600, color: p.soft(0.7), align: 'left' });

          const offset = (new Date(year, m, 1).getDay() + 6) % 7;
          const days = new Date(year, m + 1, 0).getDate();
          for (let d = 1; d <= days; d++) {
            const i = offset + d - 1;
            const key = `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const value = byDay.get(key) || 0;
            const color = value ? p.soft(0.25 + 0.75 * Math.sqrt(value / max)) : 'rgba(255, 255, 255, 0.06)';
            p.rect(x0 + (i % 7) * cell + 2, y0 + 40 + Math.floor(i / 7) * cell + 2, cell - 4, cell - 4, 4, color);
          }
        }

        p.paragraph(T.streakNote(activeDays, night), 1660, { size: 42 });
      },
    };
  }

  function personOfYear({ stats, owner, year, L, T }) {
    const best = stats.people[0];
    if (!best) return null;

    const mine = percent(best.mine, best.total);
    const starter = best.iStarted >= best.theyStarted
      ? T.youStart(best.iStarted, best.theyStarted)
      : T.theyStart(best.iStarted, best.theyStarted);
    const replies = best.myReplyMedian != null && best.theirReplyMedian != null
      ? T.replySpeed(best.myReplyMedian, best.theirReplyMedian)
      : '';
    const calls = best.calls ? T.personCalls(best.calls, best.callSeconds) : '';

    return {
      id: 'person',
      theme: THEMES.violet,
      glyphs: [],
      draw(p) {
        p.background([[980, 160, 1.1, 0.4], [80, 1800, 1.1, -0.4]]);
        p.tag(owner, year);
        p.text(T.personTitle, CX, 380, { size: 52 });
        p.avatar({ cx: CX, cy: 640, size: 340, name: best.name, id: best.id, ring: true, secret: true });

        const nameSize = p.fitSize(best.name, 110, 800, W - 2 * M, { display: true, min: 48 });
        p.text(best.name, CX, 960, { size: nameSize, weight: 800, display: true, glow: true, maxWidth: W - 2 * M, secret: true });
        p.text(L.count(best.total, L.F.message), CX, 1060, { size: 56, weight: 600 });

        const barWidth = W - 2 * M;
        const meWidth = Math.max(24, (barWidth - 12) * (mine / 100));
        p.rect(M, 1150, meWidth, 36, 18, p.ink);
        p.rect(M + meWidth + 12, 1150, barWidth - meWidth - 12, 36, 18, p.soft(0.3));
        p.text(T.you(mine), M, 1240, { size: 36, weight: 700, align: 'left' });
        p.text(T.them(100 - mine), W - M, 1240, { size: 36, weight: 700, align: 'right', color: p.soft(0.7) });

        p.paragraph(starter + replies + calls, 1360, { size: 44 });
      },
    };
  }

  function topChats({ stats, owner, year, L, T }) {
    const top = stats.people.slice(0, 5);
    if (top.length < 2) return null;

    return {
      id: 'chats',
      theme: THEMES.mint,
      glyphs: [],
      draw(p) {
        p.background([[1020, 120, 1, 0.3], [40, 1820, 1.2, -0.2]]);
        p.tag(owner, year);
        title(p, T.chatsKicker, T.chatsBig);

        const y = rankedList(p, top.map((person) => ({
          title: person.name,
          subtitle: L.count(person.total, L.F.message),
          avatar: { name: person.name, id: person.id },
        })), 650);
        if (stats.newPeople.length) p.paragraph(T.newChats(stats.newPeople.length, year), y + 110, { size: 42 });
      },
    };
  }

  function voice({ stats, owner, year, L, T }) {
    const { media, calls } = stats;
    if (!media.voice && !calls.count && !media.circles) return null;

    const byVoice = media.voiceSeconds >= calls.seconds;
    const extras = [
      byVoice && calls.count && T.alsoCalls(calls.count, calls.seconds),
      !byVoice && media.voice && T.alsoVoice(media.voice, media.voiceSeconds),
      media.circles && T.alsoVideo(media.circles),
    ].filter(Boolean);

    return {
      id: 'voice',
      theme: THEMES.sky,
      glyphs: [byVoice ? '🎙️' : '📞'],
      draw(p) {
        p.background([[60, 200, 1.1, -0.6], [1000, 1760, 1.1, 0.2]]);
        p.tag(owner, year);
        p.emoji(byVoice ? '🎙️' : '📞', CX - 70, 460, 140);

        let note = extras.length ? T.also(extras) : '';
        if (media.longestVoice >= 60) note += T.longestVoice(media.longestVoice);
        if (calls.longest?.seconds) note += T.longestCall(calls.longest.seconds, p.anonymous ? null : calls.longest.name);

        hero(p, {
          kicker: byVoice ? T.voiceKicker : T.callsKicker,
          headline: L.duration(byVoice ? media.voiceSeconds : calls.seconds),
          label: byVoice ? T.voiceLabel(media.voice) : T.callsLabel(calls.count),
          note,
          middle: 1000,
          size: 200,
        });
      },
    };
  }

  function words({ stats, owner, year, L, T }) {
    if (!stats.topWords.length) return null;
    const [first, ...rest] = stats.topWords;

    return {
      id: 'words',
      theme: THEMES.coral,
      glyphs: [],
      draw(p) {
        p.background([[1000, 260, 1.1, 0.6], [80, 1760, 1, -0.5]]);
        p.tag(owner, year);
        p.text(T.wordTitle, CX, 400, { size: 52 });
        p.text(first[0], CX, 600, { size: p.fitSize(first[0], 170, 800, W - 2 * M, { display: true, min: 60 }), weight: 800, display: true, glow: true });
        p.text(T.times(first[1]), CX, 700, { size: 56, weight: 600 });

        const chips = rest.slice(0, 14).map(([w, n]) => ({ label: w, count: L.fmt(n) }));
        const gap = 18;
        const height = 92;
        const rows = [[]];
        let rowWidth = 0;
        for (const chip of chips) {
          chip.width = p.measure(chip.label, 40, 700) + 14 + p.measure(chip.count, 28, 600) + 72;
          if (rowWidth + chip.width > W - 2 * M && rows[rows.length - 1].length) {
            rows.push([]);
            rowWidth = 0;
          }
          rows[rows.length - 1].push(chip);
          rowWidth += chip.width + gap;
        }

        let y = 860;
        for (const row of rows.slice(0, 6)) {
          const total = row.reduce((s, c) => s + c.width, 0) + gap * (row.length - 1);
          let x = CX - total / 2;
          for (const chip of row) {
            p.ctx.beginPath();
            p.ctx.roundRect(x, y, chip.width, height, height / 2);
            p.ctx.strokeStyle = p.soft(0.5);
            p.ctx.lineWidth = 3;
            p.ctx.stroke();
            const w = p.text(chip.label, x + 36, y + 61, { size: 40, weight: 700, align: 'left' });
            p.text(chip.count, x + 36 + w + 14, y + 61, { size: 28, weight: 600, align: 'left', color: p.soft(0.6) });
            x += chip.width + gap;
          }
          y += height + gap;
        }

        const longest = stats.longestMessage;
        if (longest) {
          const note = T.longestMessage(longest.length, p.anonymous ? null : longest.chat, longest.dayKey);
          p.paragraph(note, Math.max(y + 100, 1560), { size: 40 });
        }
      },
    };
  }

  function habits({ stats, owner, year, L, T }) {
    const { habits: h, totals, media } = stats;
    const labels = T.habits;
    const avgLength = h.textMessages ? Math.round(totals.chars / h.textMessages) : 0;
    const tiles = [
      ['❓', h.questions, labels.questions],
      ['📢', h.caps, labels.caps],
      ['✏️', totals.edited, labels.edited],
      ['💎', h.premiumEmoji, labels.premium],
      ['↪️', totals.forwarded, labels.forwarded],
      ['🔗', h.links, labels.links],
      ['📸', media.photos, labels.photos],
      ['🎞️', media.gifs, labels.gifs],
      ['🔖', totals.saved, labels.saved],
      ['💬', avgLength, labels.length],
    ].filter(([, value]) => value > 0).slice(0, 6);
    if (tiles.length < 4) return null;

    return {
      id: 'habits',
      theme: THEMES.stars,
      glyphs: tiles.map(([glyph]) => glyph),
      draw(p) {
        p.background([[1000, 140, 1.1, 0.4], [80, 1800, 1.1, -0.3]]);
        p.tag(owner, year);
        title(p, T.habitsKicker, T.habitsBig);

        const gap = 28;
        const width = (W - 2 * M - gap) / 2;
        const height = 330;
        tiles.forEach(([glyph, value, label], i) => {
          const x = M + (i % 2) * (width + gap);
          const y = 640 + Math.floor(i / 2) * (height + gap);
          const text = L.fmt(value);
          p.rect(x, y, width, height, 44, 'rgba(255, 255, 255, 0.07)');
          p.emoji(glyph, x + 40, y + 40, 96);
          p.text(text, x + 40, y + 230, { size: p.fitSize(text, 80, 800, width - 80, { display: true }), weight: 800, display: true, align: 'left' });
          p.text(label, x + 40, y + 285, { size: 32, color: p.soft(0.75), align: 'left', maxWidth: width - 80 });
        });
      },
    };
  }

  function emojiCard({ stats, owner, year, L, T }) {
    const { topEmoji, topStickers, reactions, media, premium } = stats;
    const main = topEmoji[0] || topStickers[0];
    if (!main) return null;

    const others = (topEmoji.length ? topEmoji : topStickers).slice(1, 6);
    const received = reactions.received.filter(([g]) => g !== CUSTOM_EMOJI).slice(0, 5);
    const extra = [
      premium.uses && T.premiumUses(premium.uses, premium.distinct),
      media.stickers && T.stickers(media.stickers),
    ].filter(Boolean);

    return {
      id: 'emoji',
      theme: THEMES.premium,
      glyphs: [main[0], ...others.map(([g]) => g), ...received.map(([g]) => g)],
      draw(p) {
        p.background([[80, 260, 1.1, -0.3], [1000, 1800, 1.1, 0.4]]);
        p.tag(owner, year);
        p.text(topEmoji.length ? T.emojiTitle : T.stickerTitle, CX, 380, { size: 52 });
        p.emoji(main[0], CX - 170, 440, 340);
        p.text(T.times(main[1]), CX, 920, { size: 120, weight: 800, display: true, glow: true });

        if (others.length) {
          const step = (W - 2 * M) / others.length;
          others.forEach(([glyph, count], i) => {
            const cx = M + step * i + step / 2;
            p.emoji(glyph, cx - 60, 1020, 120);
            p.text(L.fmt(count), cx, 1200, { size: 36, weight: 700 });
          });
        }

        let y = 1340;
        if (received.length) {
          p.text(T.reactionsTo(reactions.receivedTotal), CX, y, { size: 42, weight: 600, maxWidth: W - 2 * M });
          y += 50;
          const widths = received.map(([, n]) => 64 + 14 + p.measure(L.fmt(n), 34, 700) + 48);
          const total = widths.reduce((s, w) => s + w, 0) + 16 * (widths.length - 1);
          let x = CX - Math.min(total, W - 2 * M) / 2;
          received.forEach(([glyph, n], i) => {
            if (x + widths[i] > W - M + 1) return;
            p.rect(x, y, widths[i], 100, 50, 'rgba(255, 255, 255, 0.1)');
            p.emoji(glyph, x + 24, y + 18, 64);
            p.text(L.fmt(n), x + 24 + 64 + 14, y + 64, { size: 34, weight: 700, align: 'left' });
            x += widths[i] + 16;
          });
          y += 180;
        }

        if (extra.length) p.paragraph(T.plus(extra), y + 40, { size: 42 });
      },
    };
  }

  function groups({ stats, owner, year, T }) {
    const list = stats.groups.slice(0, 5);
    if (!list.length) return null;

    return {
      id: 'groups',
      theme: THEMES.ice,
      glyphs: [],
      draw(p) {
        p.background([[60, 140, 1.1, -0.3], [1020, 1800, 1.1, 0.5]]);
        p.tag(owner, year);
        title(p, T.groupsKicker, T.groupsBig);
        rankedList(p, list.map((g) => ({
          title: g.name,
          subtitle: g.total > g.mine ? T.groupShare(g.mine, percent(g.mine, g.total)) : T.groupOwn(g.mine),
          avatar: { name: g.name, id: g.id },
        })), 650);
      },
    };
  }

  function summary({ stats, owner, year, L, T }) {
    if (!stats.totals.sent) return null;

    const people = stats.people.slice(0, 5).map((x) => x.name);
    const topWords = stats.topWords.slice(0, 5).map(([w]) => w);
    const facts = [
      [T.facts.messages, L.fmt(stats.totals.sent)],
      [T.facts.peak, hour(stats.peakHour)],
      stats.media.voiceSeconds > 0 ? [T.facts.voice, L.duration(stats.media.voiceSeconds)] : [T.facts.days, L.fmt(stats.activeDays)],
      stats.topEmoji[0] ? [T.facts.emoji, stats.topEmoji[0][0]] : [T.facts.streak, T.streakShort(stats.longestStreak.length)],
    ];

    return {
      id: 'summary',
      theme: THEMES.sky,
      glyphs: stats.topEmoji[0] ? [stats.topEmoji[0][0]] : [],
      draw(p) {
        p.background([[1000, 200, 1.2, 0.5], [60, 1840, 1.2, -0.4]]);
        p.avatar({ cx: CX, cy: 330, size: 300, image: p.assets.avatar, name: owner.name, id: owner.userId, ring: true });

        const name = owner.name || '';
        p.text(name, CX, 590, { size: p.fitSize(name, 72, 800, W - 2 * M, { display: true }), weight: 800, display: true, glow: true });
        p.text(T.summaryLine(year), CX, 660, { size: 44, weight: 600, color: p.soft(0.75) });

        const colX = [M, CX + 20];
        const columns = [[T.topPeople, people, true], [T.topWords, topWords, false]];
        columns.forEach(([heading, list, secret], c) => {
          p.text(heading, colX[c], 800, { size: 36, weight: 600, align: 'left', color: p.soft(0.7) });
          list.forEach((item, i) => {
            const y = 880 + i * 76;
            p.text(String(i + 1), colX[c], y, { size: 44, weight: 800, display: true, align: 'left' });
            p.text(item, colX[c] + 56, y, { size: 44, weight: 700, align: 'left', color: '#ffffff', maxWidth: W / 2 - M - 76, secret });
          });
        });

        facts.forEach(([label, value], i) => {
          const x = colX[i % 2];
          const y = 1340 + Math.floor(i / 2) * 210;
          p.text(label, x, y, { size: 36, weight: 600, align: 'left', color: p.soft(0.7) });
          if (/\p{Extended_Pictographic}/u.test(value)) p.emoji(value, x, y + 24, 96);
          else p.text(value, x, y + 100, { size: p.fitSize(value, 76, 800, W / 2 - M - 20, { display: true }), weight: 800, display: true, align: 'left' });
        });

        if (owner.username) p.text(`@${owner.username}`, CX, H - 90, { size: 36, weight: 600, color: p.soft(0.7) });
      },
    };
  }

  function fullPicture({ stats, owner, year, L, T }) {
    const { totals, media, calls, habits: h, routine, busiestDay, longestStreak, reactions, premium, replies } = stats;
    if (!totals.sent) return null;

    const R = T.rows;
    const best = stats.people[0];
    const peakMonth = stats.byMonth.indexOf(Math.max(...stats.byMonth));
    const row = (label, value, secret = false) => (value || value === 0 ? { label, value: String(value), secret } : null);
    const nonZero = (label, n, format = L.fmt) => (n > 0 ? row(label, format(n)) : null);
    const change = totals.previousYearSent > 0
      ? Math.round(((totals.sent - totals.previousYearSent) / totals.previousYearSent) * 100)
      : null;

    const columns = [
      [
        [T.sections.messages, [
          row(R.sent, L.fmt(totals.sent)),
          nonZero(R.received, totals.received),
          row(R.words, L.fmt(totals.words)),
          row(R.characters, L.fmt(totals.chars)),
          nonZero(R.avgLength, h.textMessages ? Math.round(totals.chars / h.textMessages) : 0, T.chars),
          stats.longestMessage && row(R.longest, T.chars(stats.longestMessage.length)),
          change !== null && row(R.vs(year - 1), `${change >= 0 ? '+' : ''}${change}%`),
        ]],
        [T.sections.time, [
          row(R.daysOnline, L.fmt(stats.activeDays)),
          row(R.bestStreak, T.days(longestStreak.length)),
          row(R.topMonth, L.monthsShort[peakMonth]),
          busiestDay && row(R.busiestDay, L.dayShort(busiestDay.dayKey)),
          row(R.peakHour, hour(stats.peakHour)),
          routine && row(R.firstText, routine.firstText),
          routine && row(R.lastText, routine.lastText),
          row(R.atNight, `${percent(totals.night, totals.sent)}%`),
        ]],
        [T.sections.replies, [
          replies.mine != null && row(R.youReply, L.duration(replies.mine)),
          replies.theirs != null && row(R.theyReply, L.duration(replies.theirs)),
          nonZero(R.longestReply, replies.myLongest, L.duration),
          nonZero(R.longestWait, replies.theirLongest, L.duration),
        ]],
      ],
      [
        [T.sections.people, [
          best && row(R.topPerson, best.name, true),
          row(R.talkedTo, L.fmt(stats.people.length)),
          nonZero(R.newChats, stats.newPeople.length),
          nonZero(R.groups, stats.groups.length),
        ]],
        [T.sections.media, [
          nonZero(R.calls, calls.count),
          nonZero(R.onCalls, calls.seconds, L.duration),
          nonZero(R.voice, media.voice),
          nonZero(R.video, media.circles),
          nonZero(R.stickers, media.stickers),
          nonZero(R.photos, media.photos),
          nonZero(R.gifs, media.gifs),
          nonZero(R.packs, stats.account.stickerPacks?.installed),
          nonZero(R.packsMade, stats.account.stickerPacks?.created),
        ]],
        [T.sections.habits, [
          nonZero(R.questions, h.questions),
          nonZero(R.caps, h.caps),
          nonZero(R.edited, totals.edited),
          nonZero(R.forwarded, totals.forwarded),
          nonZero(R.reactions, reactions.receivedTotal),
          nonZero(R.premium, premium.uses),
        ]],
      ],
    ].map((sections) => sections
      .map(([heading, rows]) => [heading, rows.filter(Boolean)])
      .filter(([, rows]) => rows.length));

    return {
      id: 'full',
      theme: THEMES.violet,
      glyphs: [],
      draw(p) {
        p.background([[1020, 160, 1, 0.4], [60, 1830, 1, -0.4]]);
        p.tag(owner, year);
        title(p, T.fullKicker, T.fullBig);

        const gap = 60;
        const width = (W - 2 * M - gap) / 2;
        const rowHeight = 48;
        columns.forEach((sections, c) => {
          const x = M + c * (width + gap);
          let y = 620;
          for (const [heading, rows] of sections) {
            p.text(heading.toUpperCase(), x, y, { size: 28, weight: 800, display: true, align: 'left' });
            y += 22;
            for (const { label, value, secret } of rows) {
              p.rect(x, y, width, 2, 1, p.soft(0.15));
              y += rowHeight;
              const valueWidth = Math.min(width * 0.55, p.measure(value, 30, 700));
              p.text(label, x, y - 16, { size: 29, color: p.soft(0.7), align: 'left', maxWidth: width - valueWidth - 16 });
              p.text(value, x + width, y - 16, { size: 30, weight: 700, color: '#ffffff', align: 'right', maxWidth: width * 0.55, secret });
            }
            y += 64;
          }
        });

        if (owner.username) p.text(`@${owner.username}`, CX, H - 80, { size: 34, weight: 600, color: p.soft(0.7) });
      },
    };
  }

  TGW.cards = { buildCards };
})();
