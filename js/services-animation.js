

(function () {
  'use strict';
  
const cards = document.querySelectorAll(".step-card");

const observer = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if(entry.isIntersecting){

            entry.target.classList.add("show");

            observer.unobserve(entry.target);

        }

    });

},{
    threshold:0.25
});

cards.forEach(card=>{
    observer.observe(card);
});


  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function checkGSAP(callback, retries = 10) {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      callback();
    } else if (retries > 0) {
      setTimeout(() => checkGSAP(callback, retries - 1), 100);
    } else {
      console.warn('[Services] GSAP / ScrollTrigger not loaded.');
    }
  }

 
(function () {
  'use strict';

  function checkGSAP(cb, retries) {
    retries = retries === undefined ? 20 : retries;
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      cb();
    } else if (retries > 0) {
      setTimeout(function () { checkGSAP(cb, retries - 1); }, 120);
    }
  }

  function init() {
    gsap.registerPlugin(ScrollTrigger);

    var section = document.querySelector('.services-section');
    var grid    = document.querySelector('.services-grid');
    var wrapper = document.querySelector('.services-slider-wrapper');
    var cards   = document.querySelectorAll('.service-card');
    var pagEl   = document.getElementById('services-pag');
    var counter = document.getElementById('services-counter');

    if (!section || !grid || !wrapper || !cards.length) return;

    var mm = gsap.matchMedia();

   
    mm.add('(min-width: 768px)', function () {

     
      var controls = document.querySelector('.services-slider-controls');
      if (controls) controls.style.display = 'none';

      
      gsap.set(cards[0], { opacity: 1 });

      
      function getScrollAmount() {
        return Math.max(0, grid.scrollWidth - wrapper.offsetWidth);
      }

     
      var scrollTween = gsap.to(grid, {
        x: function () { return -getScrollAmount(); },
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: function () { return '+=' + getScrollAmount(); },
          pin: true,
          scrub: 1,                     
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            var total   = cards.length;
            var visible = Math.min(
              Math.floor(wrapper.offsetWidth / (cards[0].offsetWidth + 22)),
              total
            );
            var idx = Math.min(
              Math.round(self.progress * (total - visible)) + 1,
              total
            );
            var label = idx + '/' + total;
            if (pagEl)   pagEl.textContent   = label;
            if (counter) counter.textContent = label;
          }
        }
      });

      cards.forEach(function (card, i) {
        if (i === 0) return;           

        gsap.fromTo(card,
          { opacity: 0, scale: 0.96 },
          {
            opacity: 1,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              containerAnimation: scrollTween,
              start: 'left 95%',
              end:   'left 60%',
              scrub: true,
            }
          }
        );
      });

      cards.forEach(function (card) {
        var img = card.querySelector('.service-img img');
        if (!img) return;

        gsap.set(img, { scale: 1.18 });   

        gsap.fromTo(img,
          { x: '-14%' },
          {
            x: '14%',
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              containerAnimation: scrollTween,
              start: 'left right',
              end:   'right left',
              scrub: true,
            }
          }
        );
      });

      return function () {
        gsap.killTweensOf(grid);
        cards.forEach(function (card) {
          gsap.killTweensOf(card);
          gsap.set(card, { clearProps: 'all' });
          var img = card.querySelector('.service-img img');
          if (img) { gsap.killTweensOf(img); gsap.set(img, { clearProps: 'all' }); }
        });
        var c = document.querySelector('.services-slider-controls');
        if (c) c.style.display = '';
      };
    });

   
    mm.add('(max-width: 767px)', function () {
      var cards   = Array.from(document.querySelectorAll('.service-card'));
      var wrapper = document.querySelector('.services-slider-wrapper');
      var prevBtn = document.getElementById('services-prev');
      var nextBtn = document.getElementById('services-next');
      var counter = document.getElementById('services-counter');
      var pagEl   = document.getElementById('services-pag');
      var current = 0;

      cards.forEach(function (c) { c.style.opacity = '1'; });

      function scrollTo(idx) {
        current = Math.max(0, Math.min(idx, cards.length - 1));
        var card = cards[current];
        wrapper.scrollTo({ left: card.offsetLeft - 24, behavior: 'smooth' });
        var label = (current + 1) + '/' + cards.length;
        if (counter) counter.textContent = label;
        if (pagEl)   pagEl.textContent   = label;
      }

      if (prevBtn) prevBtn.addEventListener('click', function () { scrollTo(current - 1); });
      if (nextBtn) nextBtn.addEventListener('click', function () { scrollTo(current + 1); });

      return function () {};
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { checkGSAP(init); });
  } else {
    checkGSAP(init);
  }

})();



})();
