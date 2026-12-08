# tg-wrapped

Wrapped-style year in review for [Telegram](https://telegram.org): reads your Telegram Desktop data export right in the browser and turns it into 13 vertical story cards ready for TikTok, Reels and Stories.

### [Open tg-wrapped](https://mochensky.github.io/tg-wrapped/)

<p>
  <img src="README/images/en-01.webp" width="160" alt="Cover">
  <img src="README/images/en-02.webp" width="160" alt="Messages">
  <img src="README/images/en-05.webp" width="160" alt="Person of the year">
  <img src="README/images/en-09.webp" width="160" alt="Little habits">
  <img src="README/images/en-13.webp" width="160" alt="The full picture">
</p>

## Documentation:
 - ### [English](README/en/README.md)
 - ### [Русский](README/ru/README.md)

## Features

**Cards**

- messages, words and characters you sent, compared with the previous year;
- the loudest month, your daily routine, the longest streak and the whole year as a calendar;
- person of the year: who texts first, who replies faster and how long you talked on calls;
- top chats and groups, voice messages, video messages and calls;
- word and emoji of the year, reactions to your messages and little habits;
- a final card with every number at once.

**Privacy**

- everything is counted in the browser, the export never leaves your device;
- anonymous mode blurs other people's names and photos right on the cards;
- swear words in the top words are censored with an asterisk.

**Other**

- English and Russian, switchable at any moment;
- your avatar is picked up from the export, photos for other people can be added by hand;
- cards are saved as 1080×1920 PNG one by one or all at once;
- the whole app is a single HTML file that can be shared as is.

## Quick start

Open the [website](https://mochensky.github.io/tg-wrapped/), export your data from Telegram Desktop as machine-readable JSON and choose the export folder. Which boxes to tick is described in the [documentation](README/en/README.md#exporting-your-data).

Or build it yourself:

```bash
git clone https://github.com/mochensky/tg-wrapped
cd tg-wrapped
node tools/build.mjs
```

The result is `dist/tg-wrapped.html`, open it in any desktop browser.

> [!NOTE]
> This is an unofficial project, it is not affiliated with Telegram.

## License

MIT
