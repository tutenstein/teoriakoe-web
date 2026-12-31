// Interface text in the site's three languages. Finnish pages sit at the root,
// Swedish pages under /sv/ and English pages under /en/ (README, "Swedish and
// English pages"). Page text itself comes from content/; this file only holds
// the words of the shared page parts.
import { enDate, fiDate } from '../scripts/lib/text.js';

// Order of the language links in the header and footer.
export const LANGS = ['fi', 'sv', 'en'];

export const UI = {
  fi: {
    lang: 'fi',
    locale: 'fi_FI',
    homeUrl: '/',
    short: 'FI',
    name: 'Suomeksi',
    home: 'Etusivu',
    skip: 'Siirry sisältöön',
    menu: 'Valikko',
    mainNav: 'Päävalikko',
    footerNav: 'Sivuston osiot',
    languages: 'Kieli',
    breadcrumb: 'Murupolku',
    sources: 'Lähteet',
    updated: 'Päivitetty',
    date: fiDate,
    downloadApp: 'Lataa sovellus',
    appStoreAlt: 'Lataa App Storesta',
    playAlt: 'Hanki se Google Playsta',
    appLabel: 'Teoriakoe FI -sovellus',
    qr: { alt: 'QR-koodi sovelluksen lataussivulle', text: 'Skannaa puhelimen kameralla.' },
    sticky: { text: 'Harjoittele teoriakokeeseen', button: 'Lataa', href: '/sovellus/', close: 'Sulje latauspalkki' },
    app: { label: 'Sovellus', href: '/sovellus/' },
    search: {
      href: '/haku/',
      label: 'Hae sivustolta',
      placeholder: 'Esim. kärkikolmio, pysäköinti tai C38',
      button: 'Hae',
      found: '%n osumaa',
      one: '1 osuma',
      none: 'Ei osumia. Kokeile toista sanaa tai merkin tunnusta, esimerkiksi C38.'
    },
    screensLabel: 'Kuvia sovelluksesta',
    article: { toc: 'Tällä sivulla', keyPoints: 'Pääkohdat', source: 'Lähde', sourceMany: 'Lähteet' },
    // %a answered, %n questions, %c correct, %k the right option's letter.
    minitest: {
      title: (n) => `Minitesti: ${n} kysymystä`,
      count: (n) => `${n} kysymystä`,
      intro: 'Tarkista, jäikö sääntö mieleen. Vastauksia ei tallenneta.',
      show: 'Näytä vastaus',
      answer: (k) => `Oikea vastaus: ${k}.`,
      noScript: 'Oikeat vastaukset perusteluineen näet kohdasta Näytä vastaus.',
      progress: '%a/%n vastattu',
      pending: 'Vastaa kaikkiin kysymyksiin, niin näet tuloksen.',
      result: 'Tulos: %c/%n oikein',
      right: 'Oikein!',
      wrong: 'Ei aivan. Oikea vastaus on %k.',
      reset: 'Tee uudelleen',
      more: ['Tee 30 harjoituskysymystä', '/teoriakoe/harjoitus/']
    },
    // The practice test (templates/practice.js), Finnish only for now.
    // %a question number, %n questions, %c correct, %p per cent, %w wrong.
    practice: {
      count: (n) => `${n} kysymystä`,
      progress: 'Kysymys %a/%n',
      score: 'Oikein %c',
      next: 'Seuraava kysymys',
      last: 'Näytä tulos',
      stop: 'Lopeta ja katso tulos',
      result: 'Tuloksesi',
      verdict: 'Sait %p\u00a0% oikein. Oikeassa kokeessa kuvakysymysten raja on 43/50 eli 86\u00a0%.',
      appTitle: 'Seuraavaksi koko harjoituskoe',
      appText: 'Teoriakoe FI -sovelluksen koe on samassa muodossa kuin oikea: 70 tehtävää ja 30 minuuttia. Ensimmäinen harjoituskoe on ilmainen.',
      revise: 'Kertaa nämä aiheet',
      wrongList: 'Näytä väärin menneet kysymykset (%w)',
      again: (n) => `Uudet ${n} kysymystä`,
      failed: 'Uusia kysymyksiä ei voitu ladata. Tarkista verkkoyhteys ja yritä uudelleen.'
    },
    rules: {
      chip: (n, total) => `Liikennesäännöt · aihe ${n}/${total}`,
      signs: 'Tämän aiheen merkit',
      group: (name) => `Koko ryhmä: ${name}`,
      allSigns: 'Kaikki liikennemerkit',
      appText: (topic) => `Teoria-aihe ${topic}, harjoituskoe ja 989 harjoitustehtävää puhelimessa.`,
      pager: 'Liikennesääntöjen aiheet',
      prev: '← Edellinen aihe',
      next: 'Seuraava aihe →',
      all: (n) => `Kaikki ${n} aihetta`
    },
    disclaimer:
      'Teoriakoe FI on itsenäinen sovellus. Se ei ole sidoksissa Traficomiin, muihin viranomaisiin eikä kuljettajantutkintoja järjestäviin yrityksiin, eivätkä ne ole hyväksyneet sitä. Harjoituskysymykset eivät ole varsinaisen teoriakokeen kysymyksiä.',
    signCredit: 'Liikennemerkkien lähde: Väylävirasto'
  },
  sv: {
    lang: 'sv',
    locale: 'sv_SE',
    homeUrl: '/sv/',
    short: 'SV',
    name: 'På svenska',
    home: 'Startsida',
    skip: 'Hoppa till innehållet',
    menu: 'Meny',
    mainNav: 'Huvudmeny',
    footerNav: 'Webbplatsens avsnitt',
    languages: 'Språk',
    breadcrumb: 'Brödsmulor',
    sources: 'Källor',
    updated: 'Uppdaterad',
    date: fiDate,
    downloadApp: 'Ladda ned appen',
    appStoreAlt: 'Hämta i App Store',
    playAlt: 'Ladda ned på Google Play',
    appLabel: 'Appen Teoriakoe FI',
    qr: { alt: 'QR-kod till appens nedladdningssida', text: 'Skanna med mobilens kamera.' },
    sticky: { text: 'Öva inför teoriprovet', button: 'Ladda ned', href: '/sv/#appen', close: 'Stäng nedladdningsfältet' },
    app: { label: 'Appen', href: '/sv/#appen' },
    search: {
      href: '/sv/sok/',
      label: 'Sök på webbplatsen',
      placeholder: 't.ex. teoriprov, väjningsplikt eller C38',
      button: 'Sök',
      found: '%n träffar',
      one: '1 träff',
      none: 'Inga träffar. Pröva ett annat ord eller ett märkes kod, till exempel C38.'
    },
    screensLabel: 'Bilder från appen',
    article: { toc: 'På den här sidan', keyPoints: 'Huvudpunkter', source: 'Källa', sourceMany: 'Källor' },
    minitest: {
      title: (n) => `Minitest: ${n} frågor`,
      count: (n) => `${n} frågor`,
      intro: 'Kontrollera om regeln fastnade. Svaren sparas inte.',
      show: 'Visa svaret',
      answer: (k) => `Rätt svar: ${k}.`,
      noScript: 'De rätta svaren med motiveringar finns under Visa svaret.',
      progress: '%a/%n besvarade',
      pending: 'Svara på alla frågor för att se resultatet.',
      result: 'Resultat: %c/%n rätt',
      right: 'Rätt!',
      wrong: 'Inte riktigt. Rätt svar är %k.',
      reset: 'Gör om'
    },
    rules: {
      chip: (n, total) => `Trafikregler · avsnitt ${n}/${total}`,
      signs: 'Märken i det här avsnittet',
      group: (name) => `Hela gruppen: ${name}`,
      allSigns: 'Alla vägmärken',
      appText: (topic) => `Avsnittet ${topic}, provtest och 989 övningsuppgifter i telefonen.`,
      pager: 'Trafikreglernas avsnitt',
      prev: '← Föregående avsnitt',
      next: 'Nästa avsnitt →',
      all: (n) => `Alla ${n} avsnitt`
    },
    disclaimer:
      'Teoriakoe FI är en fristående app. Den är inte knuten till eller godkänd av Traficom, andra myndigheter eller de företag som ordnar förarexamina. Övningsfrågorna är inte frågor från det riktiga teoriprovet.',
    signCredit: 'Vägmärkenas källa: Trafikledsverket (Väylävirasto)'
  },
  en: {
    lang: 'en',
    locale: 'en_GB',
    homeUrl: '/en/',
    short: 'EN',
    name: 'In English',
    home: 'Home',
    skip: 'Skip to content',
    menu: 'Menu',
    mainNav: 'Main menu',
    footerNav: 'Site sections',
    languages: 'Language',
    breadcrumb: 'Breadcrumb',
    sources: 'Sources',
    updated: 'Updated',
    date: enDate,
    downloadApp: 'Download the app',
    appStoreAlt: 'Download on the App Store',
    playAlt: 'Get it on Google Play',
    appLabel: 'Teoriakoe FI app',
    qr: { alt: 'QR code for the app download page', text: 'Scan with your phone camera.' },
    sticky: { text: 'Practise for the theory test', button: 'Get the app', href: '/en/#app', close: 'Close the download bar' },
    app: { label: 'App', href: '/en/#app' },
    search: {
      href: '/en/search/',
      label: 'Search the site',
      placeholder: 'e.g. pass marks, licence exchange or C38',
      button: 'Search',
      found: '%n results',
      one: '1 result',
      none: 'No results. Try another word or a sign code such as C38.'
    },
    screensLabel: 'Screenshots of the app',
    article: { toc: 'On this page', keyPoints: 'Key points', source: 'Source', sourceMany: 'Sources' },
    minitest: {
      title: (n) => `Mini quiz: ${n} questions`,
      count: (n) => `${n} questions`,
      intro: 'Check that the rule stuck. Your answers are not saved.',
      show: 'Show the answer',
      answer: (k) => `Right answer: ${k}.`,
      noScript: 'The right answers and the reasons are under Show the answer.',
      progress: '%a/%n answered',
      pending: 'Answer every question to see your result.',
      result: 'Result: %c/%n right',
      right: 'Right!',
      wrong: 'Not quite. The right answer is %k.',
      reset: 'Try again'
    },
    rules: {
      chip: (n, total) => `Traffic rules · topic ${n}/${total}`,
      signs: 'Signs in this topic',
      group: (name) => `The whole group: ${name}`,
      allSigns: 'All road signs',
      appText: (topic) => `The topic ${topic}, a mock exam and 989 practice tasks on your phone.`,
      pager: 'Traffic rule topics',
      prev: '← Previous topic',
      next: 'Next topic →',
      all: (n) => `All ${n} topics`
    },
    disclaimer:
      'Teoriakoe FI is an independent app. It is not affiliated with or endorsed by Traficom, other authorities or the companies that run driving tests. The practice questions are not the actual theory test questions.',
    signCredit: 'Road sign source: Väylävirasto (Finnish Transport Infrastructure Agency)'
  }
};

export function ui(lang) {
  return UI[lang] || UI.fi;
}

export function langOf(url) {
  if (url.startsWith('/en/')) return 'en';
  if (url.startsWith('/sv/')) return 'sv';
  return 'fi';
}
