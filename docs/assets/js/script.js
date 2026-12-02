document.addEventListener('DOMContentLoaded', () => {

    // --- Dark mode ---
    // The saved or system theme is applied by a small inline script in <head>
    // before first paint; this keeps the toggle and its state in sync.
    const themeToggle = document.querySelector('.theme-toggle');
    const root = document.documentElement;
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');

    function safeGet(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }
    function safeSet(key, value) {
        try { localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
    }

    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        if (themeToggle) themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }

    applyTheme(root.getAttribute('data-theme') || safeGet('theme') || (prefersDarkScheme.matches ? 'dark' : 'light'));

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const newTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(newTheme);
            safeSet('theme', newTheme);
        });
    }

    // --- Header border once the page has scrolled ---
    const header = document.getElementById('main-header');
    if (header) {
        const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    // --- Mobile navigation ---
    const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    function setMenu(open) {
        navLinks.classList.toggle('active', open);
        mobileNavToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    if (mobileNavToggle && navLinks) {
        mobileNavToggle.addEventListener('click', () => {
            setMenu(!navLinks.classList.contains('active'));
        });

        // Close the menu when a link is chosen
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => setMenu(false));
        });

        // Escape closes the menu and returns focus to its button
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navLinks.classList.contains('active')) {
                setMenu(false);
                mobileNavToggle.focus();
            }
        });
    }

    // --- Current station: the section in view gets the heavier line and the lit nav link ---
    const stations = Array.from(document.querySelectorAll('main > section[id]'));
    const linkFor = (id) => document.querySelector('#primary-nav a[href="#' + id + '"]');

    function setActive(id) {
        stations.forEach(section => section.classList.toggle('is-active', section.id === id));
        document.querySelectorAll('#primary-nav a').forEach(a => a.removeAttribute('aria-current'));
        const link = linkFor(id);
        if (link) link.setAttribute('aria-current', 'true');
    }

    if ('IntersectionObserver' in window && stations.length) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) setActive(entry.target.id);
            });
        }, {
            // A section counts as current when it crosses the middle band of the viewport
            rootMargin: '-45% 0px -50% 0px',
            threshold: 0
        });
        stations.forEach(section => observer.observe(section));
    }

    // --- Footer year ---
    const currentYearSpan = document.getElementById('current-year');
    if (currentYearSpan) {
        currentYearSpan.textContent = new Date().getFullYear();
    }

});
