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
function getBackdrop() {
    let layer = document.querySelector('.backdrop');
    if (!layer) {
        layer = document.createElement('div');
        layer.className = 'backdrop';
        layer.setAttribute('aria-hidden', 'true');
        document.body.prepend(layer);
    }
    return layer;
}

(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const cards = document.querySelectorAll('.card');
    if (!cards.length) return;
    const layer = getBackdrop();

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


/* Calendar events: hover shows the event's image as backdrop; "More info" toggles an accordion. */
(() => {
    const events = document.querySelectorAll('.event');
    if (!events.length) return;
    const canHover = window.matchMedia('(hover: hover)').matches;
    const layer = canHover ? getBackdrop() : null;
    const body = document.body;

    const show = (ev) => {
        if (!layer || !ev.dataset.image) return;
        events.forEach((e) => e.classList.toggle('is-active', e === ev));
        layer.style.backgroundImage = `url("${ev.dataset.image}")`;
        layer.classList.add('is-visible');
        body.classList.add('has-backdrop', 'has-event');
    };
    const hide = (ev) => {
        if (!layer || ev.classList.contains('is-open')) return;
        ev.classList.remove('is-active');
        layer.classList.remove('is-visible');
        body.classList.remove('has-backdrop', 'has-event');
    };

    events.forEach((ev) => {
        ev.addEventListener('mouseenter', () => show(ev));
        ev.addEventListener('mouseleave', () => hide(ev));
        ev.addEventListener('focusin', () => show(ev));
        ev.addEventListener('focusout', (e) => { if (!ev.contains(e.relatedTarget)) hide(ev); });

        const btn = ev.querySelector('[data-more]');
        if (!btn) return;
        btn.addEventListener('click', () => {
            const open = !ev.classList.contains('is-open');
            if (open) events.forEach((o) => {
                if (o === ev) return;
                o.classList.remove('is-open');
                const b = o.querySelector('[data-more]');
                if (b) { b.setAttribute('aria-expanded', 'false'); b.textContent = 'More info'; }
            });
            ev.classList.toggle('is-open', open);
            btn.setAttribute('aria-expanded', String(open));
            btn.textContent = open ? 'Less info' : 'More info';
            if (open) show(ev);
            else if (!ev.matches(':hover')) hide(ev);
        });
    });
})();


/* Section marker: fixed label (left) + number (right) at mid-viewport.
   Updates as soon as a [data-section] crosses the vertical centre of the viewport. */
(() => {
    const marker = document.querySelector('.section-marker');
    const sections = [...document.querySelectorAll('[data-section]')];
    if (!marker || !sections.length) return;
    const label = marker.querySelector('.section-marker__label');
    const index = marker.querySelector('.section-marker__index');

    const set = (section) => {
        label.textContent = section.dataset.section;
        index.textContent = String(sections.indexOf(section) + 1).padStart(2, '0');
    };
    set(sections[0]);

    // A 1px-tall detection band at the viewport centre
    const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) set(e.target); });
    }, { rootMargin: '-50% 0px -50% 0px' });
    sections.forEach((s) => io.observe(s));
})();
