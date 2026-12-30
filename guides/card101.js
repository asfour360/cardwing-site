/* "Credit card 101": each button shows its own picture under its group. Without this script every picture shows. */
(() => {
  document.querySelectorAll('.c101').forEach((box) => {
    const buttons = [...box.querySelectorAll('.c101-b button')];
    const panels = buttons.map((b) => document.getElementById(b.getAttribute('aria-controls')));
    const show = (n) => {
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
      panels.forEach((p, i) => { p.hidden = i !== n; });
    };
    buttons.forEach((b, i) => b.addEventListener('click', () => {
      // A picture above can close: keep the pressed button where it was on the screen.
      const top = b.getBoundingClientRect().top;
      show(i);
      const moved = b.getBoundingClientRect().top - top;
      if (moved) window.scrollBy({ top: moved, behavior: 'instant' });
    }));
    box.classList.add('c101-js');
    show(0);
  });
})();
