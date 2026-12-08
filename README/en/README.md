# tg-wrapped

A Wrapped-style year in review for [Telegram](https://telegram.org). The page reads the data export of Telegram Desktop right in your browser, counts everything locally and draws 13 vertical 1080×1920 cards ready for TikTok, Reels and Stories.

The website: [mochensky.github.io/tg-wrapped](https://mochensky.github.io/tg-wrapped/)

## Contents

- **Getting started**
  - [Features](#features)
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
  - [Project structure](#project-structure)
  - [Building](#building)
  - [Demo data](#demo-data)
  - [GitHub Pages](#github-pages)

## Features

- 13 cards: messages, months and daily routine, streak, person of the year, top chats, voice and calls, word of the year, little habits, emoji and reactions, groups, a summary and the full picture;
- everything is counted in the browser, nothing is uploaded anywhere;
- your avatar, name and username are taken from the export;
- photos for other people and groups can be added by hand;
- anonymous mode blurs other people's names and photos;
- swear words stay in the top words but are censored with an asterisk;
- English and Russian;
- any year from the export can be shown;
- cards are saved as PNG one by one or all at once;
- the whole app builds into one HTML file.

## Exporting your data

The export is only available in **Telegram Desktop**, the phone apps can't do it. Open **Settings → Advanced → Export Telegram data**.

**Tick**

| Option | Why |
| --- | --- |
| Account information | your name, @username and profile photos, the photo becomes your avatar on the cards |
| Personal chats | the main source: who you talk to, how much and how fast you reply |

**Optional**

| Option | Why |
| --- | --- |
| Private groups, Public groups | adds the groups card. Keep **Only my messages** on if your groups are big: the export becomes many times faster, the card just won't show your share of each chat |
| Miscellaneous data | the sticker packs you installed and made |

**Leave off**

| Option | Why |
| --- | --- |
| Bot chats, Private channels, Public channels | not conversations with people, they would only skew the numbers |
| Contacts list, Story archive, Music on Profile, Active sessions | not used |
| Everything in Media export settings | counts and durations are already in the text part of the export, media files only make it take hours and weigh gigabytes |

At the bottom of the window choose the format **Machine-readable JSON**. The period can be left as all time: the previous year is used for the comparison on the messages card. By default Telegram saves the export to `Downloads/Telegram Desktop/DataExport_<date>`.

## Loading the export

The export is a folder:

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
| --- | --- | --- |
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
  <img src="../images/en-01.webp" width="140" alt="1">
  <img src="../images/en-02.webp" width="140" alt="2">
  <img src="../images/en-03.webp" width="140" alt="3">
  <img src="../images/en-04.webp" width="140" alt="4">
  <img src="../images/en-05.webp" width="140" alt="5">
  <img src="../images/en-06.webp" width="140" alt="6">
  <img src="../images/en-07.webp" width="140" alt="7">
  <img src="../images/en-08.webp" width="140" alt="8">
  <img src="../images/en-09.webp" width="140" alt="9">
  <img src="../images/en-10.webp" width="140" alt="10">
  <img src="../images/en-11.webp" width="140" alt="11">
  <img src="../images/en-12.webp" width="140" alt="12">
  <img src="../images/en-13.webp" width="140" alt="13">
</p>

## Years

The four most recent years with your messages are shown as buttons at the top, older ones are in the "Older" list.

## Photos

Telegram doesn't export other people's profile photos. The **Photos** button opens a list of everyone on the cards, where a photo can be added for each person and group. Photos live only in the open tab and are not saved anywhere.

## Anonymous mode

The **Anonymous** button blurs the names of other people and groups, the letters on their avatars and the photos added by hand. Chat names are also dropped from the sentences. Your own name, username and avatar stay. The setting is remembered.

<p>
  <img src="../images/en-anonymous.webp" width="200" alt="Anonymous mode">
</p>

## Language

The page and the cards are available in English and Russian, the switch is in the top bar. The language is picked from the browser on the first visit and remembered afterwards.

## Saving

**Download card** saves the current card, **download all cards** saves all of them. Files are named by the slide number: `telegram-2026-01.png`, `telegram-2026-02.png` and so on. The browser may ask for permission to download several files.

## How the numbers are counted

- only your own messages count towards messages, words, months and habits, forwarded messages are not your writing and are skipped;
- a conversation starts after six hours of silence, the one who writes first starts it;
- reply speed is the median gap before an answer in personal chats, answers later than twelve hours are not counted;
- the longest reply and the longest wait have no limit, so being left on read for months counts too;
- the daily routine treats the time before 05:00 as the previous day, so a message at 2 am ends the evening instead of starting the morning;
- night means from midnight to 6 am;
- top words skip prepositions, pronouns, conjunctions and filler words in Russian and English, all kinds of "hahaha" are counted as one word;
- swear words are matched by their roots and shown with one letter replaced by an asterisk;
- a new chat is a personal chat whose first message is in the selected year.

## Limitations

- other people's profile photos are not in the export, see [Photos](#photos);
- premium emoji are exported only as the regular emoji they replace, without the picture or its id, so they are counted but drawn as regular emoji;
- with **Only my messages** turned on for groups the export has no messages of other members, and the groups card shows only your own numbers;
- the export can't be made from a phone.

## Privacy

The export is read by the browser and never leaves your device: there is no server and no analytics. The page loads only the fonts from Google Fonts and the emoji pictures from jsDelivr.

## Project structure

```
src/
├── index.html        page markup
├── styles.css        styles
└── js/
    ├── util.js       DOM builder and small helpers
    ├── i18n.js       English and Russian strings and formatting
    ├── emoji.js      Apple emoji pictures for the canvas
    ├── text.js       message text, words, censoring, emoji
    ├── loader.js     reading files and folders, merging exports
    ├── stats.js      counting the statistics for a year
    ├── draw.js       canvas drawing: backgrounds, text, blur, avatars
    ├── cards.js      the cards
    └── app.js        screens, viewer, saving
tools/
├── build.mjs         builds dist/tg-wrapped.html
├── make-sample.mjs   generates a fake export
└── demo/avatar.jpg   avatar for the demo export
```

There are no dependencies and no bundler: `src/index.html` can be opened directly.

## Building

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
| --- | --- | --- |
| `--out` | `sample` | output folder |
| `--avatar` | | a picture to use as the profile photo |
| `--username` | `demo` | the username of the fake account |

The cards in this README are drawn from `node tools/make-sample.mjs --out sample --avatar tools/demo/avatar.jpg --username mochensky`.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` builds the page on every push to `main` and publishes it. To turn it on, open **Settings → Pages** of the repository and choose **GitHub Actions** as the source. Besides `index.html`, the site also serves the single file at `/tg-wrapped.html`.
