'use strict';

(() => {
  const STORAGE_KEY = 'tgw-lang';

  function english() {
    const number = new Intl.NumberFormat('en-US');
    const fmt = (n) => number.format(Math.round(n));
    const word = (n, [one, many]) => (Math.round(n) === 1 ? one : many);
    const count = (n, forms) => `${fmt(n)} ${word(n, forms)}`;
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    const monthsShort = months.map((m) => m.slice(0, 3));
    const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const split = (key) => key.split('-').map(Number);
    const day = (key) => { const [, m, d] = split(key); return `${months[m - 1]} ${d}`; };
    const dayShort = (key) => { const [, m, d] = split(key); return `${monthsShort[m - 1]} ${d}`; };

    function duration(seconds) {
      const s = Math.round(seconds);
      if (s < 60) return `${s}s`;
      const minutes = Math.round(s / 60);
      if (minutes < 60) return `${minutes} min`;
      const hours = Math.floor(minutes / 60);
      if (hours >= 48) return `${Math.round(hours / 24)}d`;
      const rest = minutes % 60;
      return rest ? `${hours}h ${rest}m` : `${hours}h`;
    }

    const F = {
      message: ['message', 'messages'],
      word: ['word', 'words'],
      page: ['page', 'pages'],
      day: ['day', 'days'],
      time: ['time', 'times'],
      call: ['call', 'calls'],
      voice: ['voice message', 'voice messages'],
      video: ['video message', 'video messages'],
      person: ['person', 'people'],
      chat: ['new chat', 'new chats'],
      character: ['character', 'characters'],
      reaction: ['reaction', 'reactions'],
      sticker: ['sticker', 'stickers'],
      premium: ['premium emoji', 'premium emoji'],
    };

    return {
      code: 'en',
      fmt, word, count, months, monthsShort, weekdays, day, dayShort, duration, F,
      ui: {
        lead: 'Story cards about your year on Telegram, ready for TikTok and Stories. Everything runs in your browser — your chats never leave this device.',
        title: 'Your year<br>in chats',
        chooseFolder: 'Choose export folder',
        chooseFile: 'or just result.json',
        phoneNote: 'The export can only be made on a computer. Open this page there, next to Telegram Desktop.',
        dropHint: 'You can also drop the folder here',
        howtoSummary: 'How to get your export — step by step',
        reading: (name, i, total, size) => `Reading ${name} — ${i} of ${total}, ${size}`,
        readingLarge: (name, percent, size) => `Reading ${name} — ${percent}% of ${size}`,
        counting: (i, total) => `Counting: ${i} of ${total} chats`,
        drawing: 'Drawing your cards…',
        loading: 'Reading your export…',
        noJson: 'No JSON files found. If you exported as HTML, export again as “Machine-readable JSON”.',
        noChats: 'No chats found. Export your data as “Machine-readable JSON”.',
        noOwner: 'Could not tell whose messages these are.',
        notJson: (name) => `${name}: not JSON, or the file is damaged`,
        unreadable: (name) => `${name}: the browser couldn’t read the file`,
        notExport: (name) => `${name}: not a Telegram export`,
        back: 'Load another export',
        photos: 'Photos',
        photosTitle: 'Add photos for people and groups',
        anonymous: 'Anonymous',
        anonymousOn: 'Anonymous: names are blurred',
        anonymousOff: 'Blur other people’s names',
        changeAvatar: 'Change avatar',
        older: 'Older',
        olderTitle: 'Older years',
        thisIsMe: (name) => `This is me: ${name}`,
        whoseRecap: 'Whose recap is this',
        downloadCard: 'Download card',
        openSave: 'all cards and settings',
        saveTitle: 'Save cards',
        saveCards: (n, total) => `Cards: ${n} of ${total}`,
        selectAll: 'select all',
        selectNone: 'clear',
        saveMode: 'Save as',
        modes: { zip: 'ZIP archive', files: 'Separate files', collage: 'One collage' },
        saveFormat: 'Format',
        saveSize: 'Card size',
        collageNote: 'Cards in a collage are half this size.',
        siteOnCards: 'Site address on the cards',
        saveButton: 'Download',
        saveFailed: 'Could not save the images. Try a smaller size or fewer cards.',
        saving: (i, total) => `saving ${i} of ${total}…`,
        dialogTitle: 'Photos for your people',
        dialogNote: 'Telegram doesn’t export other people’s profile photos, so add them here — save one from their profile and pick it. They show up on the cards right away, stay only in this tab and never leave your device. Anonymous mode hides them.',
        kindPerson: 'person',
        kindGroup: 'group',
        addPhoto: 'Add photo',
        changePhoto: 'Change',
        removePhoto: 'remove',
        noPeople: 'No people on the cards this year.',
        close: 'Close',
        previous: 'Previous',
        next: 'Next',
        deleted: 'Deleted Account',
        saved: 'Saved Messages',
        howto: `
          <p>Open <b>Telegram Desktop</b> on a computer (the phone app can’t export) and go to <b>Settings → Advanced → Export Telegram data</b>.</p>
          <h3 class="howto__heading howto__heading--yes">Tick</h3>
          <ul class="checklist">
            <li><b>Account information</b> — your name, @username and profile photos. The photo becomes your avatar on the cards.</li>
            <li><b>Personal chats</b> — the main source: who you talk to, how much, how fast you reply.</li>
          </ul>
          <h3 class="howto__heading howto__heading--maybe">Optional</h3>
          <ul class="checklist">
            <li><b>Private groups</b> and <b>Public groups</b> — adds the groups card. Keep <b>Only my messages</b> on if your groups are big: the export gets many times faster, you just won’t see your share of each chat.</li>
            <li><b>Miscellaneous data</b> — the sticker packs you installed and made.</li>
          </ul>
          <h3 class="howto__heading howto__heading--no">Leave off</h3>
          <ul class="checklist">
            <li><b>Bot chats</b>, <b>Private channels</b>, <b>Public channels</b> — not conversations with people, they would only skew the numbers.</li>
            <li><b>Contacts list</b>, <b>Story archive</b>, <b>Music on Profile</b>, <b>Active sessions</b> — not used.</li>
            <li>Everything under <b>Media export settings</b>: photos, videos, voice and video messages, stickers, GIFs, files. Counts and durations are already in the text part; media only makes the export take hours and weigh gigabytes.</li>
          </ul>
          <h3 class="howto__heading">At the bottom</h3>
          <ul class="checklist">
            <li>Format: <b>Machine-readable JSON</b>, not HTML.</li>
            <li>Period: all time is fine — last year is used for the “vs last year” number.</li>
            <li>Telegram saves it to <code>Downloads/Telegram Desktop/DataExport_…</code> unless you pick another place.</li>
          </ul>
          <h3 class="howto__heading">Why the whole folder?</h3>
          <p>The export is a folder, not one file: <code>result.json</code> holds your messages, <code>profile_pictures/</code> your photos and <code>lists/</code> the extra data. A web page can only read the files you hand it, so giving it the folder lets it find your avatar and sticker packs too.</p>
          <p>Only <code>result.json</code> works as well — you’ll get a placeholder avatar and can add a photo later with the button at the top.</p>
          <p>Nothing gets uploaded: your browser reads the files right on this device.</p>`,
      },
      card: {
        myTelegram: 'My Telegram',
        unnamed: 'Unnamed',
        coverLine: (sent, people) => `${count(sent, F.message)}, ${count(people, F.person)} and one long year of chats.`,
        sentKicker: (sent) => (sent > 20000 ? 'Are your thumbs okay?' : sent > 5000 ? 'Wow wow wow' : 'Let’s start with the big one'),
        sentLabel: (sent) => `${word(sent, F.message)} sent`,
        sentWords: (words, pages) => `That’s ${count(words, F.word)}${pages > 0 ? ` — about ${count(pages, F.page)} of a book` : ''}.`,
        sentChange: (change, year) => (change >= 0 ? `${change}% more than in ${year}.` : `${-change}% less than in ${year}.`),
        loudest: 'Your loudest month was',
        firstText: 'first text',
        peakHour: 'peak hour',
        lastText: 'last text',
        favoriteDay: (weekday) => `${weekday} is your day.`,
        busiestDay: (key, n) => ` On ${day(key)} you sent ${count(n, F.message)}.`,
        inARow: (n) => `${word(n, F.day)} in a row`,
        streakNote: (active, night) => `Online ${count(active, F.day)} this year. ${night}% of your messages were sent between midnight and 6 am${night >= 20 ? ' — night owl' : ''}.`,
        personTitle: 'Your person of the year',
        you: (pct) => `you ${pct}%`,
        them: (pct) => `${pct}% them`,
        youStart: (mine, theirs) => `You text first more often: ${count(mine, F.time)} vs ${theirs}.`,
        theyStart: (mine, theirs) => `They text first more often: ${count(theirs, F.time)} vs ${mine}.`,
        replySpeed: (mine, theirs) => ` You reply in ${duration(mine)}, they reply in ${duration(theirs)}.`,
        personCalls: (n, seconds) => ` Plus ${count(n, F.call)}, ${duration(seconds)} in total.`,
        chatsKicker: 'The people you talked',
        chatsBig: 'to the most',
        newChats: (n, year) => `And ${count(n, F.chat)} started in ${year}.`,
        voiceKicker: 'Could’ve just texted',
        callsKicker: 'Hello? Can you hear me?',
        voiceLabel: (n) => `of ${word(n, F.voice)}`,
        callsLabel: (n) => `on ${count(n, F.call)}`,
        alsoCalls: (n, seconds) => `${count(n, F.call)} (${duration(seconds)})`,
        alsoVoice: (n, seconds) => `${count(n, F.voice)} (${duration(seconds)})`,
        alsoVideo: (n) => count(n, F.video),
        also: (parts) => `Also ${parts.join(' and ')}.`,
        longestVoice: (seconds) => ` Your longest voice message: ${duration(seconds)}.`,
        longestCall: (seconds, name) => ` Longest call: ${duration(seconds)}${name ? ` with ${name}` : ''}.`,
        wordTitle: 'Your word of the year',
        times: (n) => count(n, F.time),
        longestMessage: (length, chat, key) => `Your longest message: ${count(length, F.character)}, sent${chat ? ` to ${chat}` : ''} on ${day(key)}.`,
        habitsKicker: 'Your little',
        habitsBig: 'habits',
        habits: {
          questions: 'questions asked',
          caps: 'messages in ALL CAPS',
          edited: 'messages edited',
          premium: 'premium emoji',
          forwarded: 'forwards',
          links: 'links shared',
          photos: 'photos sent',
          gifs: 'GIFs',
          saved: 'notes to yourself',
          length: 'characters per message',
        },
        emojiTitle: 'Your emoji of the year',
        stickerTitle: 'Your sticker of the year',
        reactionsTo: (n) => `${count(n, F.reaction)} to your messages`,
        premiumUses: (n, distinct) => `${count(n, F.premium)}${distinct ? ` (${fmt(distinct)} different)` : ''}`,
        stickers: (n) => count(n, F.sticker),
        plus: (parts) => `Plus ${parts.join(' and ')} this year.`,
        groupsKicker: 'The groups where you',
        groupsBig: 'never shut up',
        groupShare: (mine, pct) => `${count(mine, F.message)} · ${pct}% of the chat`,
        groupOwn: (mine) => `${count(mine, F.message)} from you`,
        summaryLine: (year) => `My ${year} on Telegram`,
        topPeople: 'Top people',
        topWords: 'Top words',
        facts: { messages: 'Messages', peak: 'Peak hour', voice: 'Voice', days: 'Days online', emoji: 'Top emoji', streak: 'Streak' },
        streakShort: (n) => `${n}d`,
        fullKicker: 'All in one',
        fullBig: 'the full picture',
        sections: { messages: 'Messages', time: 'Time', replies: 'Replies', people: 'People', media: 'Media', habits: 'Habits' },
        rows: {
          sent: 'Sent', received: 'Received in DMs', words: 'Words', characters: 'Characters', avgLength: 'Avg length',
          longest: 'Longest', vs: (year) => `vs ${year}`, daysOnline: 'Days online', bestStreak: 'Best streak',
          topMonth: 'Top month', busiestDay: 'Busiest day', peakHour: 'Peak hour', firstText: 'First text',
          lastText: 'Last text', atNight: 'At night', youReply: 'You reply in', theyReply: 'They reply in',
          longestReply: 'Longest reply', longestWait: 'Longest wait', topPerson: 'Top person', talkedTo: 'Talked to',
          newChats: 'New chats', groups: 'Groups', calls: 'Calls', onCalls: 'On calls', voice: 'Voice msgs',
          video: 'Video msgs', stickers: 'Stickers', photos: 'Photos', gifs: 'GIFs', packs: 'Sticker packs',
          packsMade: 'Packs you made', questions: 'Questions', caps: 'ALL CAPS', edited: 'Edited',
          forwarded: 'Forwarded', reactions: 'Reactions got', premium: 'Premium emoji',
        },
        chars: (n) => `${fmt(n)} ch`,
        days: (n) => `${n}d`,
      },
    };
  }

  function russian() {
    const number = new Intl.NumberFormat('ru-RU');
    const fmt = (n) => number.format(Math.round(n));
    function word(n, [one, few, many]) {
      const abs = Math.abs(Math.round(n)) % 100;
      const last = abs % 10;
      if (abs > 10 && abs < 20) return many;
      if (last === 1) return one;
      if (last >= 2 && last <= 4) return few;
      return many;
    }
    const count = (n, forms) => `${fmt(n)} ${word(n, forms)}`;
    const months = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
      'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    const genitive = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
      'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    const monthsShort = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    const weekdays = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];
    const split = (key) => key.split('-').map(Number);
    const day = (key) => { const [, m, d] = split(key); return `${d} ${genitive[m - 1]}`; };
    const dayShort = (key) => { const [, m, d] = split(key); return `${d} ${monthsShort[m - 1]}`; };

    function duration(seconds) {
      const s = Math.round(seconds);
      if (s < 60) return `${s} с`;
      const minutes = Math.round(s / 60);
      if (minutes < 60) return `${minutes} мин`;
      const hours = Math.floor(minutes / 60);
      if (hours >= 48) return `${Math.round(hours / 24)} д`;
      const rest = minutes % 60;
      return rest ? `${hours} ч ${rest} мин` : `${hours} ч`;
    }

    const F = {
      message: ['сообщение', 'сообщения', 'сообщений'],
      word: ['слово', 'слова', 'слов'],
      page: ['страница', 'страницы', 'страниц'],
      day: ['день', 'дня', 'дней'],
      time: ['раз', 'раза', 'раз'],
      call: ['звонок', 'звонка', 'звонков'],
      voice: ['голосовое', 'голосовых', 'голосовых'],
      video: ['кружочек', 'кружочка', 'кружочков'],
      person: ['собеседник', 'собеседника', 'собеседников'],
      chat: ['новая переписка', 'новые переписки', 'новых переписок'],
      character: ['знак', 'знака', 'знаков'],
      reaction: ['реакция', 'реакции', 'реакций'],
      sticker: ['стикер', 'стикера', 'стикеров'],
      premium: ['премиум-эмодзи', 'премиум-эмодзи', 'премиум-эмодзи'],
    };

    return {
      code: 'ru',
      fmt, word, count, months, monthsShort, weekdays, day, dayShort, duration, F,
      ui: {
        lead: 'Карточки про ваш год в Telegram — для сторис и TikTok. Всё считается у вас в браузере, переписка никуда не уходит.',
        title: 'Ваш год<br>в чатах',
        chooseFolder: 'Выбрать папку экспорта',
        chooseFile: 'или только result.json',
        phoneNote: 'Экспорт можно сделать только на компьютере. Откройте эту страницу там, где установлен Telegram Desktop.',
        dropHint: 'Папку можно просто перетащить сюда',
        howtoSummary: 'Как сделать экспорт — по шагам',
        reading: (name, i, total, size) => `Читаю ${name} — ${i} из ${total}, ${size}`,
        readingLarge: (name, percent, size) => `Читаю ${name} — ${percent}% из ${size}`,
        counting: (i, total) => `Считаю: ${i} из ${total} чатов`,
        drawing: 'Рисую карточки…',
        loading: 'Читаю экспорт…',
        noJson: 'JSON-файлов не нашлось. Если экспорт сделан в HTML, сделайте его заново в формате «Машиночитаемый JSON».',
        noChats: 'Чатов не нашлось. Нужен экспорт в формате «Машиночитаемый JSON».',
        noOwner: 'Не получилось понять, чьи это сообщения.',
        notJson: (name) => `${name}: не JSON или файл повреждён`,
        unreadable: (name) => `${name}: браузер не смог прочитать файл`,
        notExport: (name) => `${name}: не экспорт Telegram`,
        back: 'Загрузить другой экспорт',
        photos: 'Фото',
        photosTitle: 'Добавить фото людям и группам',
        anonymous: 'Анонимно',
        anonymousOn: 'Анонимно: имена размыты',
        anonymousOff: 'Размыть имена собеседников',
        changeAvatar: 'Поменять аватарку',
        older: 'Раньше',
        olderTitle: 'Прошлые годы',
        thisIsMe: (name) => `Это я: ${name}`,
        whoseRecap: 'Чьи это итоги',
        downloadCard: 'Скачать карточку',
        openSave: 'все карточки и настройки',
        saveTitle: 'Сохранение',
        saveCards: (n, total) => `Карточки: ${n} из ${total}`,
        selectAll: 'выбрать все',
        selectNone: 'снять выбор',
        saveMode: 'Как сохранить',
        modes: { zip: 'ZIP-архив', files: 'Отдельные файлы', collage: 'Один коллаж' },
        saveFormat: 'Формат',
        saveSize: 'Размер карточки',
        collageNote: 'В коллаже карточки вдвое меньше этого размера.',
        siteOnCards: 'Адрес сайта на карточках',
        saveButton: 'Скачать',
        saveFailed: 'Не получилось сохранить картинки. Попробуйте размер поменьше или меньше карточек.',
        saving: (i, total) => `сохраняю ${i} из ${total}…`,
        dialogTitle: 'Фото собеседников',
        dialogNote: 'Telegram не выгружает фото других людей, поэтому добавьте их здесь — сохраните фото из профиля и выберите его. Оно сразу появится на карточках, живёт только в этой вкладке и никуда не уходит. В анонимном режиме фото скрыты.',
        kindPerson: 'человек',
        kindGroup: 'группа',
        addPhoto: 'Добавить фото',
        changePhoto: 'Сменить',
        removePhoto: 'убрать',
        noPeople: 'В этом году на карточках нет людей.',
        close: 'Закрыть',
        previous: 'Назад',
        next: 'Дальше',
        deleted: 'Удалённый аккаунт',
        saved: 'Избранное',
        howto: `
          <p>Откройте <b>Telegram Desktop</b> на компьютере (с телефона экспорт не сделать) и зайдите в <b>Настройки → Продвинутые настройки → Экспорт данных из Telegram</b>.</p>
          <h3 class="howto__heading howto__heading--yes">Отметьте</h3>
          <ul class="checklist">
            <li><b>Информация об аккаунте</b> — имя, @username и фото профиля. Фото станет вашей аватаркой на карточках.</li>
            <li><b>Личные чаты</b> — главный источник: с кем вы общаетесь, сколько и как быстро отвечаете.</li>
          </ul>
          <h3 class="howto__heading howto__heading--maybe">По желанию</h3>
          <ul class="checklist">
            <li><b>Частные группы</b> и <b>Публичные группы</b> — добавят карточку с группами. Если группы большие, оставьте <b>Только мои сообщения</b>: экспорт пройдёт в разы быстрее, просто не будет видно вашей доли в чате.</li>
            <li><b>Прочие данные</b> — стикерпаки, которые вы установили и сделали сами.</li>
          </ul>
          <h3 class="howto__heading howto__heading--no">Не отмечайте</h3>
          <ul class="checklist">
            <li><b>Чаты с ботами</b>, <b>Частные каналы</b>, <b>Публичные каналы</b> — это не переписки с людьми, они только исказят цифры.</li>
            <li><b>Список контактов</b>, <b>Архив историй</b>, <b>Музыка в профиле</b>, <b>Активные сеансы</b> — не используются.</li>
            <li>Всё в разделе <b>Медиа</b>: фото, видео, голосовые, кружочки, стикеры, GIF, файлы. Количество и длительность и так есть в текстовой части, а медиа только растянет экспорт на часы и гигабайты.</li>
          </ul>
          <h3 class="howto__heading">Внизу окна</h3>
          <ul class="checklist">
            <li>Формат: <b>Машиночитаемый JSON</b>, не HTML.</li>
            <li>Период: можно за всё время — прошлый год нужен для сравнения «к прошлому году».</li>
            <li>Telegram сохранит экспорт в <code>Загрузки/Telegram Desktop/DataExport_…</code>, если не выбрать другое место.</li>
          </ul>
          <h3 class="howto__heading">Почему папку целиком?</h3>
          <p>Экспорт — это папка, а не один файл: в <code>result.json</code> лежат сообщения, в <code>profile_pictures/</code> ваши фото, в <code>lists/</code> дополнительные данные. Страница может прочитать только те файлы, которые вы ей дали, поэтому с папкой она найдёт и аватарку, и стикерпаки.</p>
          <p>Можно выбрать и только <code>result.json</code> — тогда вместо аватарки будет кружок с буквами, а фото можно добавить позже кнопкой сверху.</p>
          <p>Ничего никуда не загружается: файлы читает ваш браузер прямо на этом устройстве.</p>`,
      },
      card: {
        myTelegram: 'Мой Telegram',
        unnamed: 'Без имени',
        coverLine: (sent, people) => `${count(sent, F.message)}, ${count(people, F.person)} и один длинный год в переписках.`,
        sentKicker: (sent) => (sent > 20000 ? 'Пальцы, вы как там?' : sent > 5000 ? 'Ого-го-го' : 'Начнём с главного'),
        sentLabel: (sent) => `${word(sent, ['сообщение отправлено', 'сообщения отправлено', 'сообщений отправлено'])}`,
        sentWords: (words, pages) => `Это ${count(words, F.word)}${pages > 0 ? ` — примерно ${count(pages, F.page)} книги` : ''}.`,
        sentChange: (change, year) => (change >= 0 ? `На ${change}% больше, чем в ${year}.` : `На ${-change}% меньше, чем в ${year}.`),
        loudest: 'Самый громкий месяц',
        firstText: 'первое',
        peakHour: 'пик',
        lastText: 'последнее',
        favoriteDay: (weekday) => `Ваш день — ${weekday}.`,
        busiestDay: (key, n) => ` ${day(key)} вы отправили ${count(n, F.message)}.`,
        inARow: (n) => `${word(n, ['день подряд', 'дня подряд', 'дней подряд'])}`,
        streakNote: (active, night) => `В сети ${count(active, F.day)} за год. ${night}% сообщений — с полуночи до шести утра${night >= 20 ? ', сова' : ''}.`,
        personTitle: 'Ваш человек года',
        you: (pct) => `вы ${pct}%`,
        them: (pct) => `${pct}% собеседник`,
        youStart: (mine, theirs) => `Первыми чаще пишете вы: ${count(mine, F.time)} против ${theirs}.`,
        theyStart: (mine, theirs) => `Первым чаще пишет собеседник: ${count(theirs, F.time)} против ${mine}.`,
        replySpeed: (mine, theirs) => ` Вы отвечаете за ${duration(mine)}, вам — за ${duration(theirs)}.`,
        personCalls: (n, seconds) => ` И ещё ${count(n, F.call)}, всего ${duration(seconds)}.`,
        chatsKicker: 'С кем вы болтали',
        chatsBig: 'больше всех',
        newChats: (n, year) => `А ещё в ${year} появилось ${count(n, F.chat)}.`,
        voiceKicker: 'Можно было и написать',
        callsKicker: 'Алло, вы где?',
        voiceLabel: (n) => count(n, F.voice),
        callsLabel: (n) => `за ${count(n, F.call)}`,
        alsoCalls: (n, seconds) => `${count(n, F.call)} (${duration(seconds)})`,
        alsoVoice: (n, seconds) => `${count(n, F.voice)} (${duration(seconds)})`,
        alsoVideo: (n) => count(n, F.video),
        also: (parts) => `А ещё ${parts.join(' и ')}.`,
        longestVoice: (seconds) => ` Самое длинное голосовое — ${duration(seconds)}.`,
        longestCall: (seconds, name) => ` Самый долгий звонок — ${duration(seconds)}${name ? `, чат «${name}»` : ''}.`,
        wordTitle: 'Ваше слово года',
        times: (n) => count(n, F.time),
        longestMessage: (length, chat, key) => `Самое длинное сообщение — ${count(length, F.character)}, ${day(key)}${chat ? `, чат «${chat}»` : ''}.`,
        habitsKicker: 'Ваши маленькие',
        habitsBig: 'привычки',
        habits: {
          questions: 'вопросов задано',
          caps: 'сообщений КАПСОМ',
          edited: 'отредактировано',
          premium: 'премиум-эмодзи',
          forwarded: 'пересылок',
          links: 'ссылок',
          photos: 'фото отправлено',
          gifs: 'гифок',
          saved: 'заметок себе',
          length: 'знаков в сообщении',
        },
        emojiTitle: 'Ваш эмодзи года',
        stickerTitle: 'Ваш стикер года',
        reactionsTo: (n) => `${count(n, F.reaction)} на ваши сообщения`,
        premiumUses: (n, distinct) => `${count(n, F.premium)}${distinct ? ` (${fmt(distinct)} разных)` : ''}`,
        stickers: (n) => count(n, F.sticker),
        plus: (parts) => `Плюс ${parts.join(' и ')} за год.`,
        groupsKicker: 'Группы, где вы',
        groupsBig: 'главный оратор',
        groupShare: (mine, pct) => `${count(mine, F.message)} · ${pct}% чата`,
        groupOwn: (mine) => `${fmt(mine)} ${word(mine, ['ваше сообщение', 'ваших сообщения', 'ваших сообщений'])}`,
        summaryLine: (year) => `Мой ${year} в Telegram`,
        topPeople: 'Топ людей',
        topWords: 'Топ слов',
        facts: { messages: 'Сообщений', peak: 'Час пик', voice: 'Голосовыми', days: 'Дней в сети', emoji: 'Эмодзи года', streak: 'Серия' },
        streakShort: (n) => `${n} д`,
        fullKicker: 'Всё сразу',
        fullBig: 'полная картина',
        sections: { messages: 'Сообщения', time: 'Время', replies: 'Ответы', people: 'Люди', media: 'Медиа', habits: 'Привычки' },
        rows: {
          sent: 'Отправлено', received: 'Получено в личке', words: 'Слов', characters: 'Знаков', avgLength: 'Средняя длина',
          longest: 'Самое длинное', vs: (year) => `К ${year}`, daysOnline: 'Дней в сети', bestStreak: 'Лучшая серия',
          topMonth: 'Топ-месяц', busiestDay: 'Пиковый день', peakHour: 'Час пик', firstText: 'Первое сообщение',
          lastText: 'Последнее', atNight: 'Ночью', youReply: 'Вы отвечаете', theyReply: 'Вам отвечают',
          longestReply: 'Дольше всего вы', longestWait: 'Дольше всего вам', topPerson: 'Человек года', talkedTo: 'Собеседников',
          newChats: 'Новых чатов', groups: 'Групп', calls: 'Звонков', onCalls: 'В звонках', voice: 'Голосовых',
          video: 'Кружочков', stickers: 'Стикеров', photos: 'Фото', gifs: 'Гифок', packs: 'Стикерпаков',
          packsMade: 'Своих паков', questions: 'Вопросов', caps: 'КАПСОМ', edited: 'Правок',
          forwarded: 'Пересылок', reactions: 'Реакций', premium: 'Премиум-эмодзи',
        },
        chars: (n) => `${fmt(n)} зн`,
        days: (n) => `${n} д`,
      },
    };
  }

  const LOCALES = { en: english(), ru: russian() };

  const preferred = (navigator.language || '').toLowerCase().startsWith('ru') ? 'ru' : 'en';
  let current = LOCALES[localStorage.getItem(STORAGE_KEY)] || LOCALES[preferred];

  TGW.i18n = {
    get L() { return current; },
    languages: Object.keys(LOCALES),
    setLanguage(code) {
      current = LOCALES[code] || LOCALES.en;
      localStorage.setItem(STORAGE_KEY, current.code);
    },
  };
})();
