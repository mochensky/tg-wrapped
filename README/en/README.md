# tg-wrapped

![tg-wrapped](../images/en-banner.webp)

A year in review for [Telegram](https://telegram.org). [tg-wrapped](https://mochensky.github.io/tg-wrapped/) turns your Telegram Desktop export into up to 13 story cards showing who you talked to most, your busiest days and your favorite words and emoji.

## Contents

- **Getting started**
  - [Features](#features)
  - [Quick start](#quick-start)
  - [Exporting your data](#exporting-your-data)
  - [Loading the export](#loading-the-export)
- **Using the cards**
  - [The cards](#the-cards)
  - [Years](#years)
  - [Photos](#photos)
  - [Anonymous mode](#anonymous-mode)
  - [Language](#language)
  - [Saving](#saving)
- **Details**
  - [How the numbers are counted](#how-the-numbers-are-counted)
  - [Limitations](#limitations)
  - [Privacy](#privacy)
- **Development**
  - [Building](#building)
  - [Demo data](#demo-data)
  - [GitHub Pages](#github-pages)
  - [Project structure](#project-structure)

## Features

- **Year in review** - up to 13 cards for any year in the export, including your longest messaging streak, top chats, words and emoji.
- **Languages** - switch between English and Russian for both the page and the cards.
- **Profile photos** - use your name, username and photo from the export and add photos for contacts and groups.
- **Anonymous mode** - blur the names and photos of other people and groups before sharing.
- **Word rankings** - the profanity filter replaces one letter in each flagged word with an asterisk.
- **Downloads** - save one card, a ZIP archive, separate files or a collage in PNG, JPG or WebP.
- **Local use** - run the app from a single HTML file.

## Quick start

1. In Telegram Desktop, go to **Settings → Advanced → Export Telegram data**.
2. Select **Account information** and **Personal chats**. Choose **Machine-readable JSON** and start the export.
3. [Open tg-wrapped](https://mochensky.github.io/tg-wrapped/), click **Choose export folder** and select the folder containing `result.json`.
4. Pick a year, review the cards and click **Download card** or **all cards and settings**.

## Exporting your data

Use **Telegram Desktop** on a computer. In **Settings → Advanced → Export Telegram data**, choose what to include.

| Export option | Selection | What it adds |
|---|---|---|
| Account information | Include | Your name, username and profile photo |
| Personal chats | Include | Top contacts, message counts and reply times |
| Private groups, Public groups | Optional | Your most active groups. **Only my messages** speeds up the export but leaves out your share of the conversation. |
| Miscellaneous data | Optional | Sticker packs you installed or created |
| Bot chats, Private channels, Public channels | Skip | Leave these out to focus on conversations with people. |
| Contacts list, Story archive, Music on Profile, Active sessions | Skip | The app doesn't use these records. |
| Media export settings | Skip all | The message history already includes counts and durations. |

Select **Machine-readable JSON**. Keep the full date range to compare consecutive years. Telegram normally saves the folder in `Downloads/Telegram Desktop/DataExport_<date>`.

## Loading the export

Example export folder

```
DataExport_2026-12-08/
├── result.json
├── profile_pictures/
│   └── photo_1@...jpg
└── lists/
    └── other_data.json
```

`result.json` holds the account information and all messages, `profile_pictures` your profile photos and `lists/other_data.json` the miscellaneous data. A web page can only read the files you give it, so the best way is to choose the whole folder with **Choose export folder** or drop it onto the page: then your avatar and sticker packs are found too.

Choosing only `result.json` works as well. Without the folder there is no avatar, but it can be added later with the button at the top.

Several exports can be loaded at once, for example a full export plus separate exports of single chats. Chats are merged by id, duplicates are dropped and the bigger copy of a chat is kept.

If the export has no account information, the owner is guessed as the person who appears in the most chats, and a "This is me" list appears at the top to correct it.

## The cards

| # | Card | What's on it |
|---|---|---|
| 1 | Cover | the year, your avatar, name and username |
| 2 | Messages | messages sent, words, pages of a book, change from the previous year |
| 3 | Months | messages by month, first text, peak hour and last text of a typical day, the busiest day |
| 4 | Streak | the longest run of days with messages and the whole year as a calendar |
| 5 | Person of the year | your top chat, your share of messages, who texts first, reply speed, calls |
| 6 | Top chats | the five personal chats with the most messages and new chats of the year |
| 7 | Voice and calls | total time of voice messages or calls, video messages, the longest call |
| 8 | Word of the year | the most used word and the next fourteen, the longest message |
| 9 | Little habits | questions, ALL CAPS, edits, premium emoji, forwards, links and more |
| 10 | Emoji | the emoji of the year, the next five and reactions to your messages |
| 11 | Groups | the groups where you write the most |
| 12 | Summary | top people, top words and the main numbers |
| 13 | The full picture | every number in one table |

Cards without data are skipped, so the set can be shorter.

<p>
  <img src="../images/en-01.webp" width="140" alt="Cover">
  <img src="../images/en-02.webp" width="140" alt="Messages">
  <img src="../images/en-03.webp" width="140" alt="Months">
  <img src="../images/en-04.webp" width="140" alt="Streak">
  <img src="../images/en-05.webp" width="140" alt="Person of the year">
  <img src="../images/en-06.webp" width="140" alt="Top chats">
  <img src="../images/en-07.webp" width="140" alt="Voice and calls">
  <img src="../images/en-08.webp" width="140" alt="Word of the year">
  <img src="../images/en-09.webp" width="140" alt="Little habits">
  <img src="../images/en-10.webp" width="140" alt="Emoji">
  <img src="../images/en-11.webp" width="140" alt="Groups">
  <img src="../images/en-12.webp" width="140" alt="Summary">
  <img src="../images/en-13.webp" width="140" alt="The full picture">
</p>

## Years

Use the buttons at the top to switch between the four most recent years with messages. For earlier years, select **Older**.

## Photos

Telegram doesn't export other people's profile photos. The **Photos** button opens a list of everyone on the cards, where a photo can be added for each person and group. Photos live only in the open tab and are not saved anywhere.

## Anonymous mode

The **Anonymous** button blurs the names of other people and groups, the letters on their avatars and the photos added by hand. Chat names are also dropped from the sentences. The browser remembers this setting.

> [!IMPORTANT]
> Your own name, username and profile photo remain visible. Review the cards before sharing them.

<p>
  <img src="../images/en-anonymous.webp" width="200" alt="Anonymous mode">
</p>

## Language

The page and the cards are available in English and Russian, the switch is in the top bar. The language is picked from the browser on the first visit and remembered afterwards.

## Saving

**Download card** saves the current card. **all cards and settings** opens a window where you pick the cards and how to save them.

| Setting | Options |
|---|---|
| Save as | ZIP archive, separate files or one collage |
| Format | PNG, JPG or WebP |
| Card size | 1080×1920 or 720×1280, cards in a collage are half the selected size |
| Site address on the cards | a small line at the bottom of each card, on by default |

The browser remembers these settings, and **Download card** uses the same format and size. Files are named by the slide number: `telegram-2026-01.png`, `telegram-2026-02.png` and so on. When saving separate files, the browser may ask for permission to download several of them. A browser that can't save WebP saves PNG instead.

## How the numbers are counted

- Only your own messages count towards messages, words, months and habits, forwarded messages are not your writing and are skipped.
- A conversation starts after six hours of silence, the one who writes first starts it.
- Reply speed is the median gap before an answer in personal chats, answers later than twelve hours are not counted.
- The longest reply time and the longest wait include gaps of any length, even months.
- The daily routine treats the time before 05:00 as the previous day, so a message at 2 am ends the evening instead of starting the morning.
- Night means from midnight to 6 am.
- Top words skip prepositions, pronouns, conjunctions and filler words in Russian and English, all kinds of "hahaha" are counted as one word.
- Swear words are matched by their roots and shown with one letter replaced by an asterisk.
- A new chat is a personal chat whose first message is in the selected year.

## Limitations

- Other people's profile photos are not in the export, see [Photos](#photos).
- Premium emoji are exported only as the regular emoji they replace, without the picture or its id, so they are counted but drawn as regular emoji.
- With **Only my messages** turned on for groups the export has no messages of other members, and the groups card shows only your own numbers.
- The export can't be made from a phone.
- Exports over 100 MB are read in parts, so files larger than 500 MB open too. The limit is the memory of your computer.

## Privacy

Your browser processes the export locally. The app uses no analytics. It loads fonts from Google Fonts and emoji images from jsDelivr.

## Building

There are no dependencies and no bundler: `src/index.html` can be opened directly.

```bash
node tools/build.mjs
```

The script inlines the styles and scripts into one file, `dist/tg-wrapped.html`. Node.js 18 or newer is enough.

## Demo data

```bash
node tools/make-sample.mjs --out sample
```

Generates a fake export with personal chats, groups, calls, stickers, voice messages and miscellaneous data. Options:

| Option | Default | Description |
|---|---|---|
| `--out` | `sample` | output folder |
| `--avatar` | - | a picture to use as the profile photo |
| `--username` | `demo` | the username of the fake account |

The cards in this README are drawn from `node tools/make-sample.mjs --out sample --avatar tools/demo/avatar.jpg --username mochensky`.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` builds the page on every push to `main` and publishes it. To turn it on, open **Settings → Pages** of the repository and choose **GitHub Actions** as the source. Besides `index.html`, the site also serves the single file at `/tg-wrapped.html`.

## Project structure

```
├── src/
│   ├── js/
│   │   ├── app.js         - screens, card viewer and downloads
│   │   ├── cards.js       - card layouts
│   │   ├── draw.js        - canvas rendering, text, backgrounds, blur and avatars
│   │   ├── emoji.js       - Apple emoji images for the canvas
│   │   ├── export.js      - saving images, ZIP archive and collage
│   │   ├── i18n.js        - English and Russian translations and formatting
│   │   ├── loader.js      - file and folder loading, merging exports
│   │   ├── stats.js       - yearly statistics
│   │   ├── stream.js      - reading large exports in parts
│   │   ├── text.js        - message text, word counts, profanity filter and emoji
│   │   └── util.js        - DOM helpers
│   ├── og.jpg             - link preview image
│   ├── index.html         - page markup
│   └── styles.css         - styles
├── tools/
│   ├── demo/
│   │   └── avatar.jpg     - profile photo for the sample export
│   ├── build.mjs          - builds dist/tg-wrapped.html
│   └── make-sample.mjs    - sample export generator
└── package.json
```
