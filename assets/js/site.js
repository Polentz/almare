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

/* Hover backdrop: the hovered card's image is shown full-viewport behind the page.
   The stretched link overlay covers the whole card, so we hit-test the pointer
   against the image's rectangle instead of relying on hover over the image itself. */
(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const cards = document.querySelectorAll('.card');
    if (!cards.length) return;
    const layer = document.createElement('div');
    layer.className = 'backdrop';
    layer.setAttribute('aria-hidden', 'true');
    document.body.prepend(layer);

    cards.forEach((card) => {
        const media = card.querySelector('.card__media');
        const img = media && media.querySelector('img');
        if (!img) return;
        const show = () => {
            layer.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
            layer.classList.add('is-visible');
            document.body.classList.add('has-backdrop');
            card.classList.add('is-active');
        };
        const hide = () => {
            layer.classList.remove('is-visible');
            document.body.classList.remove('has-backdrop');
            card.classList.remove('is-active');
        };
        card.addEventListener('mousemove', (e) => {
            const r = media.getBoundingClientRect();
            const over = e.clientX >= r.left && e.clientX <= r.right &&
                         e.clientY >= r.top && e.clientY <= r.bottom;
            over ? show() : hide();
        });
        card.addEventListener('mouseleave', hide);
        card.addEventListener('focusin', show);
        card.addEventListener('focusout', hide);
    });
})();
