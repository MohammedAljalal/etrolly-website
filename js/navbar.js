
(function () {
  'use strict';

  
  const navbar        = document.getElementById('main-navbar');
  const hamburger     = document.getElementById('hamburger-btn');
  const mobileMenu    = document.getElementById('mobile-menu');
  const mobileOverlay = document.getElementById('mobile-overlay');
  const closeBtn      = document.getElementById('mobile-close-btn');
  const langBtns      = document.querySelectorAll('.lang-switcher');

  if (!navbar || !hamburger || !mobileMenu || !mobileOverlay || !closeBtn) return;

   
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });

   
  function openMenu() {
    mobileMenu.classList.add('open');
    mobileOverlay.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    mobileOverlay.removeAttribute('aria-hidden');
  }

  function closeMenu() {
    mobileMenu.classList.remove('open');
    mobileOverlay.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    mobileOverlay.setAttribute('aria-hidden', 'true');
  }

  hamburger.addEventListener('click', () => {
    mobileMenu.classList.contains('open') ? closeMenu() : openMenu();
  });

  closeBtn.addEventListener('click', closeMenu);
  mobileOverlay.addEventListener('click', closeMenu);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  window.matchMedia('(min-width: 992px)').addEventListener('change', (e) => {
    if (e.matches) closeMenu();
  });

  document.querySelectorAll('.mobile-nav-links .has-submenu > a').forEach((toggle) => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      const submenu = toggle.nextElementSibling;
      if (!submenu) return;

      const chevron = toggle.querySelector('.chevron');

      document.querySelectorAll('.mobile-submenu.open').forEach((sm) => {
        if (sm !== submenu) {
          sm.classList.remove('open');
          const prevChevron = sm.previousElementSibling?.querySelector('.chevron');
          if (prevChevron) prevChevron.style.transform = '';
        }
      });

      const isOpen = submenu.classList.toggle('open');
      if (chevron) chevron.style.transform = isOpen ? 'rotate(180deg)' : '';
    });
  });

  langBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const isEn = document.documentElement.lang === 'en';
      const newLang = isEn ? 'ar' : 'en';

      document.documentElement.lang = newLang;
      document.documentElement.dir  = newLang === 'ar' ? 'rtl' : 'ltr';

      document.querySelectorAll('.lang-text').forEach((el) => {
        el.textContent = newLang === 'ar' ? 'English' : 'العربية';
      });
    });
  });

  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-links a, .mobile-nav-links > li > a').forEach((link) => {
    const href = (link.getAttribute('href') || '').split('/').pop();
    if (href && href === currentPage) {
      link.classList.add('active');
    }
  });

})();
