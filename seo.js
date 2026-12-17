/* Search metadata for public Cardwing routes. Kept data-backed so EN/FR URLs stay aligned. */
(() => {
  const origin = 'https://cardwingapp.com';
  const route = location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '') || '/';
  const pages = {
    '/airports/': {
      title: 'Airport Lounges & Airport Search — Cardwing',
      description: 'Search airports by city or code and explore airport lounge details, amenities, hours, access notes and official listings with Cardwing.',
      canonical: '/airports/', en: '/airports/', fr: '/fr/airports/'
    },
    '/fr/airports/': {
      title: 'Salons d’aéroport et recherche d’aéroports — Cardwing',
      description: 'Recherchez un aéroport par ville ou code et consultez les salons, services, heures, conditions d’accès et fiches officielles avec Cardwing.',
      canonical: '/fr/airports/', en: '/airports/', fr: '/fr/airports/'
    },
    '/pricing/': {
      title: 'Cardwing Free & Pro Plans — Lounge Search, Credits & Trips',
      description: 'Compare Cardwing Free and Pro features for airport lounge search, credit card benefits, rewards programs and trip planning.',
      canonical: '/pricing/', en: '/pricing/', fr: '/fr/pricing/'
    },
    '/fr/pricing/': {
      title: 'Forfaits gratuits et Pro Cardwing — Salons, crédits et voyages',
      description: 'Comparez les fonctions gratuites et Pro de Cardwing pour les salons d’aéroport, avantages de cartes, programmes de récompenses et voyages.',
      canonical: '/fr/pricing/', en: '/pricing/', fr: '/fr/pricing/'
    },
    '/support/': {
      title: 'Cardwing Help — Cards, Lounges, Trips & Credits',
      description: 'Get help with Cardwing, including credit card benefits, airport lounge search, account-free use, privacy and contacting support.',
      canonical: '/support/', en: '/support/', fr: '/fr/help/'
    },
    '/fr/help/': {
      title: 'Aide Cardwing — Cartes, salons, voyages et crédits',
      description: 'Obtenez de l’aide avec Cardwing : avantages de cartes, recherche de salons, utilisation sans compte, confidentialité et assistance.',
      canonical: '/fr/help/', en: '/support/', fr: '/fr/help/'
    },
    '/privacy/': { canonical: '/privacy/' },
    '/terms/': { canonical: '/terms/' }
  };
  const page = pages[route];
  const addLink = (rel, href, language) => {
    if (document.head.querySelector(`link[rel="${rel}"][href="${href}"]`)) return;
    const link = document.createElement('link');
    link.rel = rel; link.href = href;
    if (language) link.hreflang = language;
    document.head.append(link);
  };
  const setMeta = (name, content) => {
    let meta = document.head.querySelector(`meta[name="${name}"]`);
    if (!meta) { meta = document.createElement('meta'); meta.name = name; document.head.append(meta); }
    meta.content = content;
  };
  if (page) {
    if (page.title) document.title = page.title;
    if (page.description) setMeta('description', page.description);
    addLink('canonical', origin + page.canonical);
    if (page.en && page.fr) {
      addLink('alternate', origin + page.en, 'en');
      addLink('alternate', origin + page.fr, 'fr-CA');
      addLink('alternate', origin + page.en, 'x-default');
    }
  }
  if (route === '/404') setMeta('robots', 'noindex,follow');
})();
