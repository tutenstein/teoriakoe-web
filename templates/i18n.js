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
    sticky: { text: 'Harjoittele teoriakokeeseen', button: 'Lataa', href: '/#lataa', close: 'Sulje latauspalkki' },
    screensLabel: 'Kuvia sovelluksesta',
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
    sticky: { text: 'Öva inför teoriprovet', button: 'Ladda ned', href: '/sv/#ladda-ned', close: 'Stäng nedladdningsfältet' },
    screensLabel: 'Bilder från appen',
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
    sticky: { text: 'Practise for the theory test', button: 'Get the app', href: '/en/#download', close: 'Close the download bar' },
    screensLabel: 'Screenshots of the app',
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
