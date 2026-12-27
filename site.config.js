// Site-wide settings. Values marked TODO are filled in once the owner has them.
export default {
  name: 'Teoriakoe FI',
  slogan: 'Harjoittele ajokortin teoriakokeeseen',
  domain: 'teoria-koe.fi',
  origin: 'https://teoria-koe.fi',
  lang: 'fi',
  locale: 'fi_FI',
  email: 'support@teoria-koe.fi',
  // Publisher of the site and the app, as named in the app's published privacy
  // policy; also the data controller on /tietosuoja/ and the Organization in the
  // structured data.
  publisher: 'teoria-koe.fi',
  appStore: {
    id: '6821930495',
    // Plain store link, used while there is no provider token.
    url: 'https://apps.apple.com/fi/app/id6821930495',
    // TODO: App Store Connect provider token (the `pt` value of a campaign
    // link). Once set, every App Store link carries ct=web-<campaign>.
    providerToken: null
  },
  play: {
    package: 'fi.roadsigns.finnish_road_signs'
  },
  // The site's own name, shown in the header and to search engines. The app keeps
  // `name` (Teoriakoe FI).
  siteName: 'teoria-koe.fi',
  // utm_source of the Play referrer; campaign names are described in README.
  campaignSource: 'teoria-koe-fi',
  // The one sentence that describes Premium. Plan types and prices are set in
  // the stores and may change, so the site names neither. Premium is sold as a
  // subscription or, from app version 1.10.0, also with a one-time payment, so
  // the note does not call it a subscription.
  premiumNote: 'Premium on vapaaehtoinen. Vaihtoehdot ja hinta näkyvät sovelluksessa.',
  premiumNoteSv: 'Premium är frivilligt. Alternativen och priset ser du i appen.',
  premiumNoteEn: 'Premium is optional. You can see the options and the price in the app.',
  // TODO: unlisted YouTube video id for the home page; null hides the video block.
  youtubeId: null,
  // Read-only source for `npm run sync`. Never written to.
  appRepo: '../traffic-quiz-app/finnish_road_signs'
};
