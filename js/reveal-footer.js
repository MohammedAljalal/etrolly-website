

(function () {
  'use strict';

  const mainWrapper = document.querySelector('.main-wrapper');
  const revealFooter = document.querySelector('.reveal-footer');

  if (!mainWrapper || !revealFooter) return;

  function syncFooterSpace() {
    const footerH = revealFooter.getBoundingClientRect().height;
    if (footerH > 0) {
      mainWrapper.style.marginBottom = footerH + 'px';
    }
  }

  syncFooterSpace();

  window.addEventListener('load', syncFooterSpace);
  window.addEventListener('resize', syncFooterSpace);

})();

