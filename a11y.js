/* Shared accessibility baseline for every public Cardwing route. */
(() => {
  const french = document.documentElement.lang.toLowerCase().startsWith('fr');
  const copy = french
    ? { skip: 'Aller au contenu principal', newWindow: ' (s’ouvre dans une nouvelle fenêtre)' }
    : { skip: 'Skip to main content', newWindow: ' (opens in a new window)' };

  const style = document.createElement('style');
  style.textContent = `
    .a11y-skip{position:fixed;z-index:99999;top:0;left:1rem;transform:translateY(-150%);padding:.75rem 1rem;border:2px solid currentColor;border-radius:0 0 .5rem .5rem;background:#fff;color:#063a76;font-weight:700;text-decoration:none;box-shadow:0 2px 12px #0004}
    .a11y-skip:focus{transform:translateY(0);outline:3px solid #f2a900;outline-offset:3px}
    :focus-visible{outline:3px solid #f2a900 !important;outline-offset:3px}
    button, input:not([type="radio"]):not([type="checkbox"]), select, textarea, summary{min-height:2.75rem}
    img,svg,video,canvas{max-width:100%}
    @media (max-width:480px){header nav,.links,.footer-links{gap:.75rem!important}table{display:block;max-width:100%;overflow-x:auto}input,select,textarea{max-width:100%}}
    @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;scroll-behavior:auto!important;transition-duration:.01ms!important}}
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

  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    if (!link.getAttribute('aria-label')) {
      const label = (link.textContent || '').trim();
      if (label) link.setAttribute('aria-label', label + copy.newWindow);
    }
  });

  if (french) {
    document.querySelectorAll('a[href="/support/"]').forEach((link) => {
      link.href = '/fr/help/';
    });
  }
})();
