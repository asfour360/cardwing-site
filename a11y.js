/* Shared accessibility baseline for every public Cardwing route. */
(() => {
  const french = document.documentElement.lang.toLowerCase().startsWith('fr');
  const copy = french
    ? { skip: 'Aller au contenu principal', newWindow: ' (s’ouvre dans une nouvelle fenêtre)' }
    : { skip: 'Skip to main content', newWindow: ' (opens in a new window)' };

  const nativeThemeControl = document.querySelector('.theme-toggle');
  // A saved moon/sun choice wins; otherwise follow the device's light or dark setting.
  const savedTheme = () => { try { return localStorage.getItem('cardwing-theme'); } catch (_) { return null; } };
  const systemDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const saved = savedTheme();
  const dark = saved === 'dark' || (saved !== 'light' && !!(systemDark && systemDark.matches));
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const themeListeners = [];
  if (systemDark) {
    const follow = (event) => {
      const s = savedTheme();
      if (s === 'dark' || s === 'light') return;
      document.documentElement.dataset.theme = event.matches ? 'dark' : 'light';
      themeListeners.forEach((fn) => fn());
    };
    if (systemDark.addEventListener) systemDark.addEventListener('change', follow);
    else if (systemDark.addListener) systemDark.addListener(follow);
  }

  const style = document.createElement('style');
  style.textContent = `
    .a11y-skip{position:fixed;z-index:99999;top:0;left:1rem;transform:translateY(-150%);padding:.75rem 1rem;border:2px solid currentColor;border-radius:0 0 .5rem .5rem;background:#fff;color:#063a76;font-weight:700;text-decoration:none;box-shadow:0 2px 12px #0004}
    .a11y-skip:focus{transform:translateY(0);outline:3px solid #f2a900;outline-offset:3px}
    :focus-visible{outline:3px solid #f2a900 !important;outline-offset:3px}
    button, input:not([type="radio"]):not([type="checkbox"]), select, textarea, summary{min-height:2.75rem}
    img,svg,video,canvas{max-width:100%}
    @media (max-width:480px){header nav,.links,.footer-links{gap:.75rem!important}table{display:block;max-width:100%;overflow-x:auto}input,select,textarea{max-width:100%}}
    @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important}}
    .a11y-theme,.theme-toggle{position:relative;display:inline-flex!important;align-items:center!important;width:54px!important;min-width:54px!important;height:32px!important;min-height:32px!important;padding:3px!important;border:1px solid #8ba1b8!important;border-radius:999px!important;background:#e8f1fb!important;color:transparent!important;font:inherit;cursor:pointer;box-shadow:inset 0 1px 2px #13233a24;transition:background-color .24s ease,border-color .24s ease,box-shadow .24s ease}
    .a11y-theme::before,.theme-toggle::before{content:"☀";display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#fff;color:#a15b00;font-size:15px;line-height:1;box-shadow:0 1px 4px #13233a42;transform:translateX(0);transition:transform .28s cubic-bezier(.2,.9,.3,1.15),background-color .24s ease,color .24s ease}
    html[data-theme="dark"] .a11y-theme,html[data-theme="dark"] .theme-toggle{background:#172c46!important;border-color:#7291b0!important;box-shadow:inset 0 1px 2px #0008,0 0 0 1px #98c7ff1f}
    html[data-theme="dark"] .a11y-theme::before,html[data-theme="dark"] .theme-toggle::before{content:"☾";background:#f4c966;color:#14243a;transform:translateX(22px)}
    .a11y-theme:hover,.theme-toggle:hover{box-shadow:inset 0 1px 2px #13233a24,0 0 0 3px #92bbed36}.theme-toggle svg{display:none!important}
    @media (prefers-reduced-motion:reduce){.a11y-theme,.theme-toggle,.a11y-theme::before,.theme-toggle::before{transition:none!important}}
    html.a11y-themed[data-theme="light"]{color-scheme:light}html.a11y-themed[data-theme="dark"]{color-scheme:dark}
    html.a11y-themed[data-theme="light"] body{background:#f6f8fb!important;color:#182130!important}html.a11y-themed[data-theme="dark"] body{background:#080b12!important;color:#f7f8fc!important}
    html.a11y-themed[data-theme="light"] header,html.a11y-themed[data-theme="light"] footer:not(.cw-footer),html.a11y-themed[data-theme="light"] .top,html.a11y-themed[data-theme="light"] .footer:not(.cw-footer),html.a11y-themed[data-theme="light"] .faq,html.a11y-themed[data-theme="light"] .details,html.a11y-themed[data-theme="light"] .airport-list,html.a11y-themed[data-theme="light"] .airport-panel-head,html.a11y-themed[data-theme="light"] .provider-group,html.a11y-themed[data-theme="light"] .condition-card{background:#fff!important;color:#182130!important;border-color:#b8c7d8!important}
    html.a11y-themed[data-theme="light"] p:not(.cw-footer p),html.a11y-themed[data-theme="light"] .note,html.a11y-themed[data-theme="light"] .faq-intro,html.a11y-themed[data-theme="light"] .footer:not(.cw-footer){color:#43556a!important}html.a11y-themed[data-theme="light"] a:not(.cw-footer a,.nav-sheet a,.language-switch a[aria-current]):not(.nav-download,.download,.showcase-download,.plan-action,.help-contact-button,.app-store-badge,.store-badge-bottom){color:#0057b8!important}html.a11y-themed a.nav-download:not(.cw-footer a),html.a11y-themed a.download:not(.cw-footer a),html.a11y-themed a.showcase-download:not(.cw-footer a),html.a11y-themed a.plan-action:not(.cw-footer a),html.a11y-themed a.help-contact-button:not(.cw-footer a){color:#fff!important;background-color:#0066cc!important}html.a11y-themed a.nav-download:hover,html.a11y-themed a.download:hover,html.a11y-themed a.showcase-download:hover,html.a11y-themed a.plan-action:hover,html.a11y-themed a.help-contact-button:hover{background-color:#0052a8!important}html.a11y-themed a.nav-download,html.a11y-themed a.plan-action,html.a11y-themed a.showcase-download,html.a11y-themed a.help-contact-button{transition:background-color .2s ease,transform .2s ease}html.a11y-themed a.nav-download:active,html.a11y-themed a.plan-action:active,html.a11y-themed a.showcase-download:active{transform:scale(.97)}
    html.a11y-themed[data-theme="dark"] header,html.a11y-themed[data-theme="dark"] footer:not(.cw-footer),html.a11y-themed[data-theme="dark"] .top,html.a11y-themed[data-theme="dark"] .footer:not(.cw-footer),html.a11y-themed[data-theme="dark"] .faq,html.a11y-themed[data-theme="dark"] .details,html.a11y-themed[data-theme="dark"] .airport-list,html.a11y-themed[data-theme="dark"] .airport-panel-head,html.a11y-themed[data-theme="dark"] .provider-group,html.a11y-themed[data-theme="dark"] .condition-card{background:#111722!important;color:#f7f8fc!important;border-color:#526275!important}
    html.a11y-themed[data-theme="dark"] p:not(.cw-footer p),html.a11y-themed[data-theme="dark"] .note,html.a11y-themed[data-theme="dark"] .faq-intro,html.a11y-themed[data-theme="dark"] .footer:not(.cw-footer){color:#c5d2e1!important}html.a11y-themed[data-theme="dark"] a:not(.cw-footer a,.nav-sheet a,.language-switch a[aria-current]):not(.nav-download,.download,.showcase-download,.plan-action,.help-contact-button,.app-store-badge,.store-badge-bottom){color:#9bc5ff!important}
    html.a11y-themed[data-theme="light"] .airport-list button{background:#fff!important;color:#182130!important;border-color:#c2cedb!important}html.a11y-themed[data-theme="light"] .airport-list button b{color:#725000!important;background:#f8e6b4!important}html.a11y-themed[data-theme="light"] .airport-list button small,html.a11y-themed[data-theme="light"] .airport-city{color:#344b63!important}html.a11y-themed[data-theme="light"] #status{background:#fff!important;color:#182130!important;border:1px solid #aab9c9}
    html.a11y-themed[data-theme="dark"] .airport-list button{background:#16283f!important;color:#f7f8fc!important;border-color:#526275!important}html.a11y-themed[data-theme="dark"] .airport-list button b{color:#ffe188!important;background:#263a52!important}html.a11y-themed[data-theme="dark"] .airport-list button small,html.a11y-themed[data-theme="dark"] .airport-city{color:#d6e2f0!important}html.a11y-themed[data-theme="dark"] #status{background:#111722!important;color:#f7f8fc!important;border:1px solid #526275}
    html.a11y-themed main>h1{width:max-content;max-width:calc(100% - 48px);padding:.18em .28em;border-radius:.18em;background:#fffffff0!important;color:#10233b!important;text-shadow:none!important}html.a11y-themed main>p:not(#status):not(.note){width:max-content;max-width:calc(100% - 52px);padding:.22rem .35rem;border-radius:.35rem;background:#ffffffe8!important;color:#10233b!important;text-shadow:none!important}
    html.a11y-themed[data-theme="dark"] #map{background:#080b12!important}html.a11y-themed[data-theme="dark"] .leaflet-tile-pane{filter:brightness(.52) saturate(.72) contrast(1.12)!important}html.a11y-themed[data-theme="dark"] .leaflet-control-attribution{background:#080b12e8!important;color:#d6e2f0!important}
    .travel-still-life{background:#fff;border-radius:24px;box-shadow:0 18px 44px #0a243a36}.travel-still-life .travel-bg{transition:opacity .24s ease}.travel-still-life .travel-bg--dark{display:none}.travel-still-life .travel-phone{display:block!important;z-index:3!important;left:60%!important;top:7%!important;width:17%!important;opacity:1!important;visibility:visible!important;filter:drop-shadow(0 12px 18px #08172770)!important}html[data-theme="dark"] .travel-still-life{background:#214967!important}html[data-theme="dark"] .travel-still-life .travel-bg--light{display:none}html[data-theme="dark"] .travel-still-life .travel-bg--dark{display:block}@media (prefers-reduced-motion:reduce){.travel-still-life .travel-bg{transition:none}}
    /* Airport explorer: high-contrast controls and consistently scannable results. */
    #search{border:2px solid #8eabc8!important;background:#0d1c2df7!important;color:#fff!important;caret-color:#f2c777}#search::placeholder{color:#c1d0df}#search:focus{border-color:#f2c777!important;box-shadow:0 0 0 4px #f2c77742,0 12px 30px #0008!important;outline:0}.airport-list{border-color:#607a96!important;background:#0d1c2df7!important;scrollbar-color:#9db4c9 #12243a}.airport-list button{min-height:58px!important;border:1px solid #42607b!important;background:#13273bf5!important;color:#f7fbff!important}.airport-list button:hover{transform:translateY(-1px);box-shadow:0 6px 18px #0005}.airport-list button[aria-pressed=true]{border-color:#f2c777!important;background:#284866!important;box-shadow:inset 3px 0 #f2c777}.airport-list button small{color:#dbe8f5!important}.airport-list button b{background:#1d3a56!important;color:#ffe18b!important}.details{border-color:#6e8ba7!important;background:#0b1828fa!important}.airport-panel-head{background:#15304afc!important}.note{border:1px solid #607a9680!important;background:#081525e8!important;color:#e1ecf6!important}.note a{color:#d8eaff!important}.leaflet-control-zoom a{border-color:#5f7992!important;background:#0d1c2df4!important;color:#f7fbff!important}.leaflet-control-zoom a:hover{background:#254762!important}@media(min-width:701px){main>h1,main>p:not(#status):not(.note){left:32px}#search,#status{left:32px}.layout{left:32px}.airport-list{width:292px!important}.details:has(.lounges){right:28px!important;width:min(448px,38vw)!important}}@media(max-width:700px){.airport-list button{min-height:54px!important}}
    html[data-theme="light"] #search{background:#fff!important;color:#182130!important;border-color:#6685a4!important}html[data-theme="light"] #search::placeholder{color:#526174}html[data-theme="light"] .airport-list{background:#f8fbff!important;border-color:#98adc1!important;scrollbar-color:#6f89a2 #e8f0f8}html[data-theme="light"] .airport-list button{background:#fff!important;color:#182130!important;border-color:#bdcddd!important}html[data-theme="light"] .airport-list button b{background:#e5f0fa!important;color:#5a4100!important}html[data-theme="light"] .airport-list button small{color:#405872!important}html[data-theme="light"] .airport-list button[aria-pressed=true]{background:#e7f2fc!important;border-color:#8b5f00!important}html[data-theme="light"] .details{background:#fff!important;border-color:#98adc1!important}html[data-theme="light"] .airport-panel-head{background:#edf5fc!important}html[data-theme="light"] .note{background:#fff!important;color:#344b63!important;border-color:#98adc1!important}html[data-theme="light"] .note a{color:#0057b8!important}html[data-theme="light"] .leaflet-control-zoom a{background:#fff!important;color:#182130!important;border-color:#98adc1!important}
    .bonus-pill{position:relative;display:inline-block;padding:.12em .62em;border-radius:999px;font-weight:750;line-height:1.3;box-shadow:inset 0 0 0 1.5px #f2c77766;isolation:isolate}
    .bonus-pill::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.5px;background:conic-gradient(from var(--bonus-a,0deg),#f2c77700 0deg,#f2c77700 140deg,#6e4f16 215deg,#c99a3a 290deg,#f2c777 340deg,#fff4d1 358deg,#f2c77700 360deg);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:bonus-snake 6s linear infinite;pointer-events:none}
    @property --bonus-a{syntax:"<angle>";inherits:false;initial-value:0deg}
    @keyframes bonus-snake{to{--bonus-a:360deg}}
    a[aria-current="page"] .bonus-pill{background:#f2c777;color:#10223f!important;box-shadow:none}
    a[aria-current="page"] .bonus-pill::before{display:none}
    @media (prefers-reduced-motion:reduce){.bonus-pill::before{animation:none}}
    .links a .pro-gold,.top a .pro-gold,header nav a .pro-gold{display:inline-block;padding:.12em .62em;border-radius:999px;background:#f2c777;color:#10223f!important;font-weight:750;line-height:1.3;text-decoration:none}
    html.a11y-themed[data-theme="light"] .pricing-hero h1 .pro-gold{display:inline-block;padding:0 .16em .04em;border-radius:.2em;background:#f2c777;color:#10223f!important;line-height:1.05}
    html.theme-anim body,html.theme-anim *,html.theme-anim *::before,html.theme-anim *::after{transition:background-color .4s ease,color .4s ease,border-color .4s ease,fill .4s ease,stroke .4s ease,box-shadow .4s ease!important}
    @media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
    body.ap-page header .language-switch{display:inline-flex;gap:10px}body.ap-page header .language-switch a{opacity:.72}body.ap-page header .language-switch a[aria-current]{color:inherit!important;opacity:1}
    .nav-menu,.nav-sheet{display:none}
    @media (max-width:560px){
      header .links>a:not(:first-child),header .links>.language-switch,body.ap-page header nav>a:not(:first-child),body.ap-page header nav>.language-switch{display:none!important}
      body.ap-page header nav{flex:1;overflow:visible}
      header.top .nav-name{display:none!important}
      .nav-menu{display:inline-flex;align-items:center;justify-content:center;flex:0 0 40px;width:40px;height:40px;margin:0 -4px 0 0;padding:0;border:0;border-radius:12px;background:transparent;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
      .nav-menu:focus-visible{outline:3px solid #f2a900;outline-offset:2px}
      .nav-menu i,.nav-menu i:before,.nav-menu i:after{display:block;position:relative;width:18px;height:2px;border-radius:2px;background:currentColor;transition:transform .26s cubic-bezier(.2,.9,.3,1.1),background-color .2s ease}
      .nav-menu i:before,.nav-menu i:after{content:"";position:absolute;left:0}.nav-menu i:before{top:-6px}.nav-menu i:after{top:6px}
      .menu-open .nav-menu i{background:transparent}.menu-open .nav-menu i:before{transform:translateY(6px) rotate(45deg)}.menu-open .nav-menu i:after{transform:translateY(-6px) rotate(-45deg)}
      .nav-sheet{display:flex;flex-direction:column;position:absolute;z-index:60;top:calc(100% + 8px);right:0;min-width:200px;padding:8px;border:1px solid #d7e1ec;border-radius:18px;background:#fff;box-shadow:0 18px 44px #10223f33;opacity:0;visibility:hidden;pointer-events:none;transform:translateY(-6px) scale(.97);transform-origin:top right;transition:opacity .18s ease,transform .24s cubic-bezier(.2,.9,.3,1.1),visibility 0s linear .24s}
      .menu-open .nav-sheet{opacity:1;visibility:visible;pointer-events:auto;transform:none;transition:opacity .18s ease,transform .24s cubic-bezier(.2,.9,.3,1.1)}
      html[data-theme] .nav-sheet a{display:flex;align-items:center;min-height:44px;padding:0 14px;border-radius:12px;color:#182130!important;font-size:16px;font-weight:700;text-decoration:none;opacity:1}
      html[data-theme] .nav-sheet a:hover,html[data-theme] .nav-sheet a[aria-current]{background:#eef4fb}
      .nav-sheet .nav-sheet-lang{display:flex;gap:6px;margin-top:4px;padding-top:6px;border-top:1px solid #e3eaf2}
      html[data-theme] .nav-sheet .nav-sheet-lang a{flex:1;justify-content:center;min-height:40px;font-size:14px}
      html[data-theme="dark"] .nav-sheet{background:#111a28;border-color:#2c3c52;box-shadow:0 18px 44px #000a}
      html[data-theme="dark"] .nav-sheet a{color:#f2f6fb!important}
      html[data-theme="dark"] .nav-sheet a:hover,html[data-theme="dark"] .nav-sheet a[aria-current]{background:#1c2a3e}
      html[data-theme="dark"] .nav-sheet .nav-sheet-lang{border-color:#2c3c52}
    }
    @media (min-width:561px) and (max-width:900px){header.top,body.ap-page>header{gap:8px!important}header.top .links,body.ap-page header nav{gap:9px!important}header.top .nav-brand{padding-right:4px!important}body.ap-page header .language-switch{gap:7px}}
    @media (max-width:350px){header.top{gap:6px!important}header.top .nav-brand{padding-right:2px!important}}
    @media (max-width:560px) and (prefers-reduced-motion:reduce){.nav-sheet,.menu-open .nav-sheet,.nav-menu i,.nav-menu i:before,.nav-menu i:after{transition:none!important}}
    @font-face{font-family:"Nunito";font-style:normal;font-weight:400 900;font-display:swap;src:url(/website-assets/fonts/nunito-latin.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
    @font-face{font-family:"Nunito";font-style:normal;font-weight:400 900;font-display:swap;src:url(/website-assets/fonts/nunito-latin-ext.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
    /* Site font: Nunito everywhere. Form controls inherit it. */
    button,input,select,textarea{font-family:inherit}
    :is(h1,h2,h3,.kicker,.eyebrow,.soon-kicker,.cap-title,.ticket-tag,.ticket-amount,.ticket-savings,.ticket-switch label,.currency-switch label,.flipboard-controls label,.flipboard-controls button,.showcase-controls button,.duo-jump,.language-switch a,.links a,header nav a,.nav-name,.nav-download,.download,.plan-action,.help-contact-button,.w-pill,.fd-label b,.ap-tabs button,.ap-cardbtn,.ap-code,.legal-brand,.cw-footer h2,.nav-sheet a){font-family:"Nunito",system-ui,sans-serif!important}
    /* Apple-style light look (light mode): light blue page, white boxes, dark navy text, blue buttons. Remove this block to go back. */
    html[data-theme="light"] body:not(#cw-x){background:#eef4fb!important}
    html[data-theme="light"] #top:not(#cw-x)>.hero{background:transparent!important}
    html[data-theme="light"] #top:not(#cw-x) .story .gallery-block,html[data-theme="light"] #top:not(#cw-x) .story .gallery-block:has(>.screen-gallery),html[data-theme="light"] #top:not(#cw-x) .story.duo-showcase,html[data-theme="light"] #top:not(#cw-x) .plans,html[data-theme="light"] #top:not(#cw-x) .privacy-feature,html[data-theme="light"] #top:not(#cw-x) .widget-gallery,html[data-theme="light"] .pricing-page:not(#cw-x) .plans{background:#fff!important;border:1px solid #d6e2ee!important;box-shadow:0 12px 32px #0b1d4a14!important;color:#182130!important}
    html[data-theme="light"] #top:not(#cw-x) .story .gallery-block :is(h2,h3),html[data-theme="light"] #top:not(#cw-x) .story.duo-showcase h2,html[data-theme="light"] #top:not(#cw-x) .plans h2,html[data-theme="light"] #top:not(#cw-x) .privacy-feature h3,html[data-theme="light"] #top:not(#cw-x) .plans :is(p,td,th,th span),html[data-theme="light"] .pricing-page:not(#cw-x) .plans :is(h2,p,td,th,th span),html[data-theme="light"] .pricing-page:not(#cw-x) .compare tr:has(th[scope=rowgroup]) th{color:#182130!important}
    html[data-theme="light"] #top:not(#cw-x) :is(.gallery-block,.duo-showcase,.privacy-feature,.widget-gallery) :is(.kicker,.privacy-eyebrow,.story-intro,.block-sub),html[data-theme="light"] #top:not(#cw-x) :is(.gallery-block,.duo-showcase,.privacy-feature,.widget-gallery)>p,html[data-theme="light"] #top:not(#cw-x) :is(.gallery-block,.duo-showcase,.widget-gallery)>.wrap>p,html[data-theme="light"] #top:not(#cw-x) .story .gallery-block>.block-sub,html[data-theme="light"] #top:not(#cw-x) .privacy-feature :is(p:last-child,.privacy-points),html[data-theme="light"] #top:not(#cw-x) .plans p.plan-note,html[data-theme="light"] .pricing-page:not(#cw-x) .plans p{color:#43556a!important}
    html[data-theme="light"] #top:not(#cw-x) :is(.gallery-block,.duo-showcase,.privacy-feature) :is(.kicker,.privacy-eyebrow){color:#0057b8!important}
    html[data-theme="light"] #top:not(#cw-x) :is(.plans .pro-gold,.plans .pro-heading,.plans td:last-child,:is(.gallery-block,.duo-showcase,.privacy-feature,.widget-gallery) p .pro-gold),html[data-theme="light"] .pricing-page:not(#cw-x) :is(.plans .pro-gold,.compare .pro-heading,.compare td:last-child){color:#8a5a00!important}
    html[data-theme="light"] #top:not(#cw-x) .plans .compare :is(th,td),html[data-theme="light"] .pricing-page:not(#cw-x) .compare :is(th,td){border-color:#d6e2ee!important}
    html[data-theme="light"] #top:not(#cw-x) .privacy-feature .privacy-symbol{background:#e3eefb!important;color:#0057b8!important}
    html[data-theme="light"] #top:not(#cw-x) .duo-optimized{background:#0057b8!important;border-color:#0057b8!important;color:#fff!important}
    html[data-theme="light"] #top:not(#cw-x) .duo-jump a{color:#0057b8!important;border-color:#b7cfe4!important;background:#eef6ff!important}
    html[data-theme="light"] #top:not(#cw-x) .w-card{background:#fff!important;border:1px solid #d6e2ee!important;color:#182130!important}
    html[data-theme="light"] #top:not(#cw-x) .w-card :is(h3,p){color:#182130!important}
    html[data-theme="light"] #top:not(#cw-x) .w-icon{background:#e3eefb!important;border-color:#cfe0f5!important;color:#0057b8!important}
    html[data-theme="light"] body .ap-tab[aria-selected="true"]{background:#0057b8!important;border-color:#0057b8!important;color:#fff!important}
    /* Clean dark look (dark mode): dark navy page, dark cards, light text, blue buttons. Remove this block to go back. */
    html[data-theme="dark"] body:not(#cw-x){background:#0d1626!important}
    html[data-theme="dark"] #top:not(#cw-x)>.hero{background:transparent!important}
    html[data-theme="dark"] header.top:not(#cw-x){background:#162235e6!important;border-color:#2a3a52!important}
    html[data-theme="dark"] #top:not(#cw-x) .story .gallery-block,html[data-theme="dark"] #top:not(#cw-x) .story .gallery-block:has(>.screen-gallery),html[data-theme="dark"] #top:not(#cw-x) .story.duo-showcase,html[data-theme="dark"] #top:not(#cw-x) .plans,html[data-theme="dark"] #top:not(#cw-x) .privacy-feature,html[data-theme="dark"] #top:not(#cw-x) .widget-gallery,html[data-theme="dark"] .pricing-page:not(#cw-x) .plans{background:#162235!important;border:1px solid #2a3a52!important;box-shadow:none!important;color:#f2f5fb!important}
    html[data-theme="dark"] #top:not(#cw-x) .story .gallery-block :is(h2,h3),html[data-theme="dark"] #top:not(#cw-x) .story.duo-showcase h2,html[data-theme="dark"] #top:not(#cw-x) .plans h2,html[data-theme="dark"] #top:not(#cw-x) .privacy-feature h3,html[data-theme="dark"] #top:not(#cw-x) .plans :is(p,td,th,th span){color:#f2f5fb!important}
    html[data-theme="dark"] #top:not(#cw-x) :is(.gallery-block,.duo-showcase,.privacy-feature,.widget-gallery) :is(.story-intro,.block-sub),html[data-theme="dark"] #top:not(#cw-x) :is(.gallery-block,.duo-showcase,.privacy-feature,.widget-gallery)>p,html[data-theme="dark"] #top:not(#cw-x) :is(.gallery-block,.duo-showcase,.widget-gallery)>.wrap>p,html[data-theme="dark"] #top:not(#cw-x) .story .gallery-block>.block-sub,html[data-theme="dark"] #top:not(#cw-x) .privacy-feature :is(p:last-child,.privacy-points){color:#b6c3d4!important}
    html[data-theme="dark"] #top:not(#cw-x) :is(.gallery-block,.duo-showcase,.privacy-feature) :is(.kicker,.privacy-eyebrow){color:#6fb1ff!important}
    html[data-theme="dark"] #top:not(#cw-x) .plans .compare :is(th,td),html[data-theme="dark"] .pricing-page:not(#cw-x) .compare :is(th,td){border-color:#2a3a52!important}
    html[data-theme="dark"] #top:not(#cw-x) .privacy-feature .privacy-symbol{background:#1f3150!important;color:#9cc8ff!important}
    html[data-theme="dark"] #top:not(#cw-x) .duo-optimized{background:#0066cc!important;border-color:#0066cc!important;color:#fff!important}
    html[data-theme="dark"] #top:not(#cw-x) .duo-jump a{color:#cfe2ff!important;border-color:#2a3a52!important;background:#162235!important}
    html[data-theme="dark"] #top:not(#cw-x) .w-card{background:#162235!important;border:1px solid #2a3a52!important}
    html[data-theme="dark"] #top:not(#cw-x) .w-icon{background:#1f3150!important;border-color:#2a3a52!important}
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
        toggle.textContent = '';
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
      themeListeners.push(render);
    }
  }


  // Phone menu: on narrow screens Airports, Help and the language switch move into a small menu.
  (() => {
    const header = document.querySelector('header.top') || document.querySelector('body.ap-page > header');
    const nav = header && header.querySelector('nav');
    if (!header || !nav || header.querySelector('.nav-menu')) return;
    const links = [...nav.children].filter((el) => el.tagName === 'A').slice(1);
    const langs = [...nav.querySelectorAll('.language-switch a')];
    if (!links.length && !langs.length) return;
    const sheet = document.createElement('div');
    sheet.className = 'nav-sheet';
    sheet.id = 'nav-sheet';
    links.forEach((a) => { const c = a.cloneNode(true); c.removeAttribute('id'); sheet.append(c); });
    if (langs.length) {
      const row = document.createElement('div');
      row.className = 'nav-sheet-lang';
      langs.forEach((a) => row.append(a.cloneNode(true)));
      sheet.append(row);
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-menu';
    btn.setAttribute('aria-controls', 'nav-sheet');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', french ? 'Menu' : 'Menu');
    btn.innerHTML = '<i aria-hidden="true"></i>';
    if (getComputedStyle(header).position === 'static') header.style.position = 'relative';
    header.append(btn, sheet);
    const set = (open) => {
      header.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', String(open));
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); set(!header.classList.contains('menu-open')); });
    sheet.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    document.addEventListener('click', (e) => { if (!header.contains(e.target)) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && header.classList.contains('menu-open')) { set(false); btn.focus(); } });
  })();

  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    if (!link.getAttribute('aria-label')) {
      const label = (link.textContent || '').trim();
      if (label) link.setAttribute('aria-label', label + copy.newWindow);
    }
  });

  // The footer still life has a separate dark backdrop; its phone and card layers remain unchanged.
  document.querySelectorAll('.travel-still-life .travel-bg').forEach((image) => {
    if (image.dataset.themeReady) return;
    image.classList.add('travel-bg--light');
    const darkImage = image.cloneNode();
    darkImage.className = 'travel-bg travel-bg--dark';
    darkImage.src = '/website-assets/cardwing-footer-airpods-clear.webp';
    darkImage.alt = '';
    image.after(darkImage);
    image.dataset.themeReady = 'true';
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

  // Load route-specific canonical, language and snippet metadata for search engines.
  if (!document.querySelector('script[data-cardwing-seo]')) {
    const seo = document.createElement('script');
    seo.src = '/seo.js';
    seo.defer = true;
    seo.dataset.cardwingSeo = 'true';
    document.head.append(seo);
  }

  // Paint the page's own color behind it (overscroll bounce) and in the browser bar.
  const syncBackdrop = () => {
    const bg = getComputedStyle(document.body).backgroundColor;
    if (!bg || bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') return;
    document.documentElement.style.backgroundColor = bg;
    let meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; document.head.append(meta); }
    meta.content = bg;
    document.querySelectorAll('meta[name="theme-color"][media]').forEach((m) => m.remove());
  };
  const queueBackdrop = () => requestAnimationFrame(syncBackdrop);
  if (document.body) queueBackdrop(); else document.addEventListener('DOMContentLoaded', queueBackdrop);
  new MutationObserver(queueBackdrop).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  // Theme switch: a short cross-fade of colors instead of a hard flip (skipped with reduced motion).
  document.addEventListener('click', (event) => {
    if (!event.target.closest || !event.target.closest('.theme-toggle,.a11y-theme')) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    root.classList.add('theme-anim');
    clearTimeout(root._themeAnim);
    root._themeAnim = setTimeout(() => root.classList.remove('theme-anim'), 450);
  }, true);
})();
