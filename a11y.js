/* Shared accessibility baseline for every public Cardwing route. */
(() => {
  const french = document.documentElement.lang.toLowerCase().startsWith('fr');
  const copy = french
    ? { skip: 'Aller au contenu principal', newWindow: ' (s’ouvre dans une nouvelle fenêtre)' }
    : { skip: 'Skip to main content', newWindow: ' (opens in a new window)' };

  const nativeThemeControl = document.querySelector('.theme-toggle');
  let dark = false;
  try { dark = localStorage.getItem('cardwing-theme') === 'dark'; } catch (_) {}
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';

  const style = document.createElement('style');
  style.textContent = `
    .a11y-skip{position:fixed;z-index:99999;top:0;left:1rem;transform:translateY(-150%);padding:.75rem 1rem;border:2px solid currentColor;border-radius:0 0 .5rem .5rem;background:#fff;color:#063a76;font-weight:700;text-decoration:none;box-shadow:0 2px 12px #0004}
    .a11y-skip:focus{transform:translateY(0);outline:3px solid #f2a900;outline-offset:3px}
    :focus-visible{outline:3px solid #f2a900 !important;outline-offset:3px}
    button, input:not([type="radio"]):not([type="checkbox"]), select, textarea, summary{min-height:2.75rem}
    img,svg,video,canvas{max-width:100%}
    @media (max-width:480px){header nav,.links,.footer-links{gap:.75rem!important}table{display:block;max-width:100%;overflow-x:auto}input,select,textarea{max-width:100%}}
    @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important}}
    .a11y-theme{display:inline-grid;place-items:center;width:44px;min-height:44px;padding:0;border:1px solid currentColor;border-radius:50%;background:transparent;color:inherit;font:inherit;cursor:pointer}
    .a11y-theme:hover{background:color-mix(in srgb,currentColor 10%,transparent)}
    html.a11y-themed[data-theme="light"]{color-scheme:light}html.a11y-themed[data-theme="dark"]{color-scheme:dark}
    html.a11y-themed[data-theme="light"] body{background:#f6f8fb!important;color:#182130!important}html.a11y-themed[data-theme="dark"] body{background:#080b12!important;color:#f7f8fc!important}
    html.a11y-themed[data-theme="light"] header,html.a11y-themed[data-theme="light"] footer,html.a11y-themed[data-theme="light"] .top,html.a11y-themed[data-theme="light"] .footer,html.a11y-themed[data-theme="light"] .faq,html.a11y-themed[data-theme="light"] .details,html.a11y-themed[data-theme="light"] .airport-list,html.a11y-themed[data-theme="light"] .airport-panel-head,html.a11y-themed[data-theme="light"] .provider-group,html.a11y-themed[data-theme="light"] .condition-card{background:#fff!important;color:#182130!important;border-color:#b8c7d8!important}
    html.a11y-themed[data-theme="light"] p,html.a11y-themed[data-theme="light"] .note,html.a11y-themed[data-theme="light"] .faq-intro,html.a11y-themed[data-theme="light"] .footer{color:#43556a!important}html.a11y-themed[data-theme="light"] a{color:#0057b8!important}
    html.a11y-themed[data-theme="dark"] header,html.a11y-themed[data-theme="dark"] footer,html.a11y-themed[data-theme="dark"] .top,html.a11y-themed[data-theme="dark"] .footer,html.a11y-themed[data-theme="dark"] .faq,html.a11y-themed[data-theme="dark"] .details,html.a11y-themed[data-theme="dark"] .airport-list,html.a11y-themed[data-theme="dark"] .airport-panel-head,html.a11y-themed[data-theme="dark"] .provider-group,html.a11y-themed[data-theme="dark"] .condition-card{background:#111722!important;color:#f7f8fc!important;border-color:#526275!important}
    html.a11y-themed[data-theme="dark"] p,html.a11y-themed[data-theme="dark"] .note,html.a11y-themed[data-theme="dark"] .faq-intro,html.a11y-themed[data-theme="dark"] .footer{color:#c5d2e1!important}html.a11y-themed[data-theme="dark"] a{color:#9bc5ff!important}
    html.a11y-themed[data-theme="light"] .airport-list button{background:#fff!important;color:#182130!important;border-color:#c2cedb!important}html.a11y-themed[data-theme="light"] .airport-list button b{color:#725000!important;background:#f8e6b4!important}html.a11y-themed[data-theme="light"] .airport-list button small,html.a11y-themed[data-theme="light"] .airport-city{color:#344b63!important}html.a11y-themed[data-theme="light"] #status{background:#fff!important;color:#182130!important;border:1px solid #aab9c9}
    html.a11y-themed[data-theme="dark"] .airport-list button{background:#16283f!important;color:#f7f8fc!important;border-color:#526275!important}html.a11y-themed[data-theme="dark"] .airport-list button b{color:#ffe188!important;background:#263a52!important}html.a11y-themed[data-theme="dark"] .airport-list button small,html.a11y-themed[data-theme="dark"] .airport-city{color:#d6e2f0!important}html.a11y-themed[data-theme="dark"] #status{background:#111722!important;color:#f7f8fc!important;border:1px solid #526275}
    html.a11y-themed main>h1{width:max-content;max-width:calc(100% - 48px);padding:.18em .28em;border-radius:.18em;background:#fffffff0!important;color:#10233b!important;text-shadow:none!important}html.a11y-themed main>p:not(#status):not(.note){width:max-content;max-width:calc(100% - 52px);padding:.22rem .35rem;border-radius:.35rem;background:#ffffffe8!important;color:#10233b!important;text-shadow:none!important}
    html.a11y-themed[data-theme="dark"] #map{background:#080b12!important}html.a11y-themed[data-theme="dark"] .leaflet-tile-pane{filter:brightness(.52) saturate(.72) contrast(1.12)!important}html.a11y-themed[data-theme="dark"] .leaflet-control-attribution{background:#080b12e8!important;color:#d6e2f0!important}
  `;
  document.head.append(style);

  const main = document.querySelector('main');
  if (main) {
    if (!main.id) main.id = 'main';
    const skip = document.createElement('a');
    skip.className = 'a11y-skip';
    skip.href = `#${main.id}`;
    skip.textContent = copy.skip;
    document.body.prepend(skip);
  }

  if (!nativeThemeControl) {
    document.documentElement.classList.add('a11y-themed');
    const header = document.querySelector('header');
    if (header) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'a11y-theme';
      const render = () => {
        const isDark = document.documentElement.dataset.theme === 'dark';
        toggle.textContent = isDark ? '☀' : '◐';
        toggle.setAttribute('aria-label', isDark ? (french ? 'Utiliser le thème clair' : 'Use light theme') : (french ? 'Utiliser le thème sombre' : 'Use dark theme'));
        toggle.setAttribute('aria-pressed', String(isDark));
      };
      toggle.addEventListener('click', () => {
        const isDark = document.documentElement.dataset.theme !== 'dark';
        document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
        try { localStorage.setItem('cardwing-theme', isDark ? 'dark' : 'light'); } catch (_) {}
        render();
      });
      header.append(toggle);
      render();
    }
  }

  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    if (!link.getAttribute('aria-label')) {
      const label = (link.textContent || '').trim();
      if (label) link.setAttribute('aria-label', label + copy.newWindow);
    }
  });

  document.querySelectorAll('label[for]').forEach((label) => {
    const control = document.getElementById(label.htmlFor);
    if (control && !control.getAttribute('aria-label') && !control.getAttribute('aria-labelledby')) {
      const text = (label.textContent || '').trim();
      if (text) control.setAttribute('aria-label', text);
    }
  });

  // The airport list is the keyboard and screen-reader equivalent of the visual map.
  // Hide Leaflet's decorative tile grid to prevent hundreds of unlabeled images in the reading order.
  const map = document.getElementById('map');
  const airportList = document.getElementById('list');
  if (map && airportList) {
    map.setAttribute('aria-hidden', 'true');
    airportList.setAttribute('aria-label', french ? 'Liste des aéroports et salons' : 'Airport and lounge list');
  }

  if (french) {
    document.querySelectorAll('a[href="/support/"]').forEach((link) => {
      link.href = '/fr/help/';
    });
  }
})();
