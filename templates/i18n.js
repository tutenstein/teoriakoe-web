// Interface text in the site's two languages. Finnish pages sit at the root,
// English pages under /en/ (README, "English pages"). Page text itself comes
// from content/; this file only holds the words of the shared page parts.
import { enDate, fiDate } from '../scripts/lib/text.js';

export const UI = {
  fi: {
    lang: 'fi',
    locale: 'fi_FI',
    homeUrl: '/',
    home: 'Etusivu',
    skip: 'Siirry sisältöön',
    menu: 'Valikko',
    mainNav: 'Päävalikko',
    footerNav: 'Sivuston osiot',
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
    signCredit: 'Liikennemerkkien lähde: Väylävirasto',
    // The language switch in the header points to the other language.
    switchTo: { lang: 'en', short: 'EN', name: 'In English' }
  },
  en: {
    lang: 'en',
    locale: 'en_GB',
    homeUrl: '/en/',
    home: 'Home',
    skip: 'Skip to content',
    menu: 'Menu',
    mainNav: 'Main menu',
    footerNav: 'Site sections',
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
    signCredit: 'Road sign source: Väylävirasto (Finnish Transport Infrastructure Agency)',
    switchTo: { lang: 'fi', short: 'FI', name: 'Suomeksi' }
  }
};

export function ui(lang) {
  return UI[lang] || UI.fi;
}

export function langOf(url) {
  return url.startsWith('/en/') ? 'en' : 'fi';
}
