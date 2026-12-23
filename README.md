# tg-wrapped

![tg-wrapped](README/images/en-banner.webp)

A year in review for [Telegram](https://telegram.org). [tg-wrapped](https://mochensky.github.io/tg-wrapped/) turns your Telegram Desktop export into up to 13 story cards showing who you talked to most, your busiest days and your favorite words and emoji.

## Documentation

- ### [English](README/en/README.md)
- ### [Русский](README/ru/README.md)

## Features

<p>
  <img src="README/images/en-01.webp" width="160" alt="Cover">
  <img src="README/images/en-02.webp" width="160" alt="Messages">
  <img src="README/images/en-05.webp" width="160" alt="Person of the year">
  <img src="README/images/en-09.webp" width="160" alt="Little habits">
  <img src="README/images/en-13.webp" width="160" alt="The full picture">
</p>

**Your year in numbers**

- Compare your message count with the previous year and see how many book pages your messages would fill.
- Find your busiest month, your longest streak and the hours you usually text.
- See who starts conversations more often, who replies faster and how much time you spent on calls.
- Explore your top chats and groups, voice and video messages, favorite words, emoji and reactions.

**Cards**

- Switch between years and view the cards in English or Russian.
- Use your profile photo from the export and add photos for friends and groups.
- Blur other people's names and photos with **Anonymous** mode. Your own name, username and photo stay visible.
- Choose which cards to save: a ZIP archive, separate files or one collage, in PNG, JPG or WebP.
- Post them as they are: cards are 1080×1920, ready for Stories, Reels or TikTok.

## Quick start

1. In Telegram Desktop, go to **Settings → Advanced → Export Telegram data**.
2. Select **Account information** and **Personal chats**. Choose **Machine-readable JSON** and start the export.
3. [Open tg-wrapped](https://mochensky.github.io/tg-wrapped/), click **Choose export folder** and select the folder containing `result.json`.
4. Pick a year, review the cards and click **Download card** or **all cards and settings**.

See [Exporting your data](README/en/README.md#exporting-your-data) for group chats, sticker packs and year-to-year comparisons.

## Running locally

Open `src/index.html` directly in a desktop browser or build a single HTML file with Node.js 18 or later.

```bash
git clone https://github.com/mochensky/tg-wrapped
cd tg-wrapped
node tools/build.mjs
```

Open `dist/tg-wrapped.html` in your browser. To try it without your own messages, [generate a sample export](README/en/README.md#demo-data).

## License

MIT
