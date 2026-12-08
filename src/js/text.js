'use strict';

(() => {
  function messageText(message) {
    const source = Array.isArray(message.text_entities) && message.text_entities.length
      ? message.text_entities
      : message.text;
    if (typeof source === 'string') return source;
    if (!Array.isArray(source)) return '';
    return source.map((part) => (typeof part === 'string' ? part : part?.text || '')).join('');
  }

  const words = (list) => list.split(/\s+/).filter(Boolean);
  const STOPWORDS = new Set([
    ...words(`без безо близ в во вне внутри возле вокруг вдоль вместо вслед для до за из изо из-за из-под
      к ко кроме между меж мимо на над надо насчет о об обо около от ото перед передо по под подо
      после посреди при про против ради с со сквозь среди у через сверх согласно благодаря вроде навстречу`),
    ...words(`и а но да или либо ни то не же ли бы ведь вот вон даже лишь только уж уже ещё еще хоть хотя
      если чтобы чтоб будто словно как так зато тоже также потому поэтому затем причем притом пока
      когда раз нибудь либо-то кое разве неужели именно ровно точно почти едва дескать мол`),
    ...words(`я меня мне мной мною ты тебя тебе тобой тобою он его ему им нем нём него нему ним она ее её ей ею
      нее неё ней нею оно мы нас нам нами вы вас вам вами они их ими них ним ними себя себе собой собою
      мой моя мое моё мои моего моей моему моим моих моими моем моём твой твоя твое твоё твои твоего твоей
      твоему твоим твоих свой своя свое своё свои своего своей своему своим своих наш наша наше наши нашего
      нашей нашему нашим наших ваш ваша ваше ваши вашего вашей вашему вашим ваших
      этот эта это эти этого этой этому этим этих этими этом тот та то те того той тому тем тех теми том
      весь вся все всё всего всей всему всем всех всеми сам сама само сами самого самой самим
      кто кого кому кем ком что чего чему чем чём какой какая какое какие какого какой каким каких
      такой такая такое такие такого таким таких который которая которое которые которого которой
      которому которым которых чей чья чье чьё чьи никто ничто ничего никого никому нечего некого
      кто-то что-то кто-нибудь что-нибудь какой-то какая-то какое-то какие-то где-то когда-то`),
    ...words(`где куда откуда когда почему зачем как сколько тут там здесь туда сюда оттуда отсюда везде всюду
      сейчас щас теперь потом тогда сначала сразу опять снова всегда никогда иногда часто редко давно недавно
      сегодня завтра вчера утром вечером ночью днем днём очень слишком совсем вообще просто прям прямо реально
      наверное наверно конечно кажется вроде типа короче кстати например вообщем вобщем тоже также ещё уже
      много мало больше меньше чуть немного лучше хуже хорошо плохо нормально норм ладно точно правда`),
    ...words(`быть был была было были буду будешь будет будем будете будут есть нет нету нельзя можно надо нужно
      нужен нужна могу можешь может можем можете могут мог могла могли хочу хочешь хочет хотим хотят хотел хотела
      знаю знаешь знает знать знал знала думаю думаешь сделать делать делаю делаешь делает сказать сказал сказала
      говорю говоришь говорит давай давайте пойду иди идти пошли щас ага угу неа ок окей ок да нет спасибо
      пожалуйста привет пока один одна одно два три раз еще`),
    ...words(`че чё чет чето чета чего-то ваще вобще видимо походу блин понял поняла понятно целом сути общем
      принципе итоге вроде-как типо крч кароче ну-ка ой эх ох ах мм ммм хм хмм`),
    ...words(`the a an and or but if then of to in on at for with from by as is are was were be been being
      it its this that these those i you he she we they me him her us them my your our their
      do does did done have has had not no yes so just what which who whom how why when where
      there here can could will would should may might must also than too very about into over
      out up down off again more most some any all each other such only own same like get got gonna
      dont im its thats youre okay ok yeah yep nope lol`),
  ].map((w) => w.replace(/ё/g, 'е')));
  const PROFANITY = [
    /(?<root>ху)[йяеюи]/,
    /(?<root>пизд)/,
    /^(?:за|на|вы|у|от|отъ|про|по|раз|разъ|рас|съ|въ|до|из|изъ|пере|под|подъ|при|о|об|объ|недо)?(?<root>еб)/,
    /^(?<root>бля)/,
    /^(?<root>сук)(?:а|и|у|е|ой|ам|ами)?$|^(?<root2>суч)(?:к|ар)\p{L}*$/u,
    /^(?<root>муд)[ао]?(?:к|ил|озвон)/,
    /^(?<root>пид)[оае]?р/,
    /^(?<root>залуп|гандон|гондон|шлюх|дроч|ублюд|долбоеб|выбляд)|^(?<root2>манд)[аеуы]$/,
    /(?<root>fuck|shit|bitch|cunt|asshole|bastard)|^(?<root2>dick|cock|whore|slut)/,
    /^(?<root>bl[yi]a|xu[yi]|huy|nahu|suka$)|(?<root2>pizd)/,
  ];

  const VOWEL = /[аеёиоуыэюяaeiouy]/;

  function censor(word) {
    for (const pattern of PROFANITY) {
      const match = pattern.exec(word);
      if (!match) continue;
      const root = match.groups.root ?? match.groups.root2;
      const start = match.index + match[0].indexOf(root);
      for (let i = start; i < word.length; i++) {
        if (VOWEL.test(word[i])) return `${word.slice(0, i)}*${word.slice(i + 1)}`;
      }

      return `${word.slice(0, start + 1)}*${word.slice(start + 2)}`;
    }

    return null;
  }

  const LAUGH = /^(?:[ах]*х[ах]*а[ах]*|[ha]*h[ha]*a[ha]*)$/;
  const normalizeLaugh = (word) => (word.length >= 4 && LAUGH.test(word) ? (/[a-z]/.test(word) ? 'haha' : 'хахаха') : word);
  const WORD_PATTERN = /[\p{L}][\p{L}\p{M}'’-]*/gu;
  const EMOJI_PATTERN = /\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*/gu;
  const URL_PATTERN = /https?:\/\/\S+|www\.\S+|@\w+/gi;

  function forEachWord(text, onWord) {
    const clean = text.replace(URL_PATTERN, ' ').toLowerCase();
    for (const match of clean.matchAll(WORD_PATTERN)) {
      const word = match[0].replace(/['’-]+$/, '').replace(/ё/g, 'е');
      if (word.length < 3 || STOPWORDS.has(word)) continue;
      onWord(censor(word) ?? normalizeLaugh(word));
    }
  }

  function countWords(text) {
    const matches = text.match(WORD_PATTERN);
    return matches ? matches.length : 0;
  }

  function forEachEmoji(text, onEmoji) {
    for (const match of text.matchAll(EMOJI_PATTERN)) onEmoji(match[0]);
  }

  TGW.text = { messageText, forEachWord, countWords, forEachEmoji, censor };
})();
