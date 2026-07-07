

(function () {
  'use strict';

  const MOBILE_BP = 768;

  /* Skip on mobile or reduced-motion */
  if (window.innerWidth < MOBILE_BP) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* ── Helpers ─────────────────────────────────────────────────────────── */
  function checkGSAP(cb, retries = 20) {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      cb();
    } else if (retries > 0) {
      setTimeout(() => checkGSAP(cb, retries - 1), 100);
    } else {
      console.warn('[WMUD] GSAP / ScrollTrigger not loaded.');
    }
  }

  let triggers = [];
  let initialised = false;

  /* ── Init ─────────────────────────────────────────────────────────────── */
  function init() {
    if (window.innerWidth < MOBILE_BP) return;
     if (initialised) return;

    const section = document.querySelector('.different-section');
    if (!section) return;

    const cards = Array.from(section.querySelectorAll('.different-container'));
    if (cards.length < 2) return;

    gsap.registerPlugin(ScrollTrigger);

    /* ── STEP 1: Wrap each card in a sticky container ─────────────────── */
    cards.forEach((card, i) => {
      if (card.parentElement.classList.contains('wmud-sticky-wrap')) return;

      const wrap = document.createElement('div');
      wrap.className = 'wmud-sticky-wrap';
      wrap.style.zIndex = i + 1;          /* cards stack in order */
      card.parentElement.insertBefore(wrap, card);
      wrap.appendChild(card);
    });

    const wraps = Array.from(section.querySelectorAll('.wmud-sticky-wrap'));

    /* ── STEP 2: Set initial states ───────────────────────────────────── */
    /*
     * FIX #5 from diff list:
     * All cards except the first one must start invisible.
     * Original code never set this, so cards 2-N flashed at full opacity
     * before their scroll trigger fired.
     */
    cards.forEach((card, i) => {
      if (i === 0) {
        /* Card 1: fully visible, elevated shadow */
        gsap.set(card, { opacity: 1, scale: 1, y: 0 });
        wraps[0].classList.add('wmud-card-active');
      } else {
        /* Cards 2+: invisible, shifted down, ready to slide up */
        gsap.set(card, {
          opacity: 0,
          scale: 1,      /* incoming card is full-size on entry */
          y: 60,         /* FIX #1: slide up from 60px below  */
          force3D: true,
        });
      }
    });

    /* ── STEP 3: Build per-card ScrollTrigger timelines ──────────────── */
    wraps.forEach((wrap, i) => {
      const card = cards[i];
      const nextWrap = wraps[i + 1];
      const nextCard = cards[i + 1];

      if (!nextWrap) return;   /* last card has no transition to trigger */

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: nextWrap,
          start: 'top bottom',   /* nextWrap enters bottom of viewport  */
          end: 'top top',      /* nextWrap reaches top of viewport    */
          scrub: 1,     
          // لم يكن موجوداً — أضفناه
onRefresh(self) {
  if (self.progress === 0) {
    gsap.set(card,     { opacity: 1, scale: 1, y: 0 });
    gsap.set(nextCard, { opacity: 0, scale: 1, y: 60 });
  }
  if (self.progress === 1) {
    gsap.set(card,     { opacity: 0, scale: 0.92, y: 0 });
    gsap.set(nextCard, { opacity: 1, scale: 1,    y: 0 });
  }
},         /* FIX #4: scrub:1 (was 1.2)          */
          onEnter: () => nextWrap.classList.add('wmud-card-active'),
          onLeaveBack: () => nextWrap.classList.remove('wmud-card-active'),
        },
      });

      /* ── EXIT: outgoing card (card[i]) ──────────────────────────────── */
      tl.to(card, {
        opacity: 0,
        scale: 0.92,          /* FIX #2: scale down to 0.92 (was not present) */
        ease: 'power2.in',    /* FIX #3: was 'none' (linear)                  */
        force3D: true,
      }, 0);

      /* ── ENTRY: incoming card (card[i+1]) ───────────────────────────── */
      tl.to(nextCard, {
        opacity: 1,
        y: 0,                 /* FIX #1: slide up from 60px                   */
        ease: 'power2.out',   /* FIX #3: was 'none' (linear)                  */
        force3D: true,
      }, 0);

      /* ── Shadow: incoming card elevates ─────────────────────────────── */
      tl.fromTo(
        nextCard,
        { boxShadow: '0 8px 30px rgba(0,0,0,0.08)' },
        { boxShadow: '0 30px 80px rgba(0,0,0,0.22)', ease: 'power2.out', force3D: true },
        0
      );

      triggers.push(tl.scrollTrigger);

      initialised = true;
    });
  }

  /* ── Destroy (resize cleanup) ─────────────────────────────────────────── */
  function destroy() {
    ScrollTrigger.getAll().forEach(t => t.kill());
    triggers = [];
    initialised = false;

    const section = document.querySelector('.different-section');
    if (!section) return;

    const cards = Array.from(section.querySelectorAll('.different-container'));
    cards.forEach(card => {
      gsap.set(card, { clearProps: 'all' });
      card.style.boxShadow = '';
      const wrap = card.parentElement;
      if (wrap && wrap.classList.contains('wmud-sticky-wrap')) {
        wrap.classList.remove('wmud-card-active');
        wrap.parentElement.insertBefore(card, wrap);
        wrap.remove();
      }
    });
  }

  /* ── Responsive resize handler ────────────────────────────────────────── */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth < MOBILE_BP) {
        destroy();
      } else {
        if (triggers.length === 0) init();
        else ScrollTrigger.refresh();
      }
    }, 200);
  }, { passive: true });

  /* ── Boot ─────────────────────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => checkGSAP(init));
  } else {
    checkGSAP(init);
  }

})();