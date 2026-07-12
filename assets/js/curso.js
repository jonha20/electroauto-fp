const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');
if (burger && navLinks) {
    const setMenuOpen = (isOpen) => {
        navLinks.classList.toggle('open', isOpen);
        burger.setAttribute('aria-expanded', String(isOpen));
        burger.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
    };
    burger.addEventListener('click', () => setMenuOpen(!navLinks.classList.contains('open')));
    navLinks.querySelectorAll('a').forEach(a =>
        a.addEventListener('click', () => setMenuOpen(false))
    );
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && navLinks.classList.contains('open')) {
            setMenuOpen(false);
            burger.focus();
        }
    });
}
const revealEls = document.querySelectorAll('.reveal');
if (typeof IntersectionObserver === 'function') {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.05 });
    revealEls.forEach(el => observer.observe(el));
} else {
    revealEls.forEach(el => el.classList.add('visible'));
}
