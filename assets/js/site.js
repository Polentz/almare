/* Shared behaviour: menu overlay. Markup: [data-menu-open], [data-menu-close], #menu */
(() => {
    const menu = document.getElementById('menu');
    if (!menu) return;
    const openers = document.querySelectorAll('[data-menu-open]');
    const closer = menu.querySelector('[data-menu-close]');

    const set = (open) => {
        menu.classList.toggle('is-open', open);
        menu.setAttribute('aria-hidden', String(!open));
        document.body.classList.toggle('is-locked', open);
        openers.forEach((b) => b.setAttribute('aria-expanded', String(open)));
        (open ? closer : openers[0])?.focus();
    };

    openers.forEach((b) => b.addEventListener('click', () => set(true)));
    closer.addEventListener('click', () => set(false));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.classList.contains('is-open')) set(false);
    });
})();
