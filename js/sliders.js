
document.addEventListener('DOMContentLoaded', () => {


  function createSlider(gridId, prevId, nextId, counterId, visibleCount) {
    const grid    = document.getElementById(gridId);
    const prevBtn = document.getElementById(prevId);
    const nextBtn = document.getElementById(nextId);
    const counter = counterId ? document.getElementById(counterId) : null;

    if (!grid || !prevBtn || !nextBtn) return;

    const cards   = Array.from(grid.children);
    const total   = cards.length;
    let current   = 0;

    function isGridMode() {
      return window.innerWidth <= 1024;
    }

    function getVisible() {
      const w = window.innerWidth;
      if (w <= 600)  return 1;
      if (w <= 1024) return 2;
      return visibleCount;
    }

    function resetGrid() {
      grid.style.display    = '';
      grid.style.flexWrap   = '';
      grid.style.transition = '';
      grid.style.willChange = '';
      grid.style.gap        = '';
      grid.style.transform  = '';
      grid.style.width      = '';
      cards.forEach(card => {
        card.style.flex     = '';
        card.style.minWidth = '';
        card.style.boxSizing = '';
        card.style.width    = '';
      });
      prevBtn.style.opacity = '1';
      nextBtn.style.opacity = '1';
    }

    function initSlider() {
      current = 0;
      grid.style.display         = 'flex';
      grid.style.flexWrap        = 'nowrap';
      grid.style.transition      = 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
      grid.style.willChange      = 'transform';
      grid.style.gap             = '20px';
      setCardWidths();
      update();
    }

    function update() {
      if (isGridMode()) return;
      const vis    = getVisible();
      const maxIdx = Math.max(0, total - vis);
      current      = Math.min(Math.max(current, 0), maxIdx);

      const gridStyle = window.getComputedStyle(grid);
      const gap       = parseFloat(gridStyle.gap || gridStyle.columnGap || '20');
      const gridW     = grid.offsetWidth;
      const cardW     = (gridW - gap * (vis - 1)) / vis;

      const offset = current * (cardW + gap);
      grid.style.transform = `translateX(-${offset}px)`;

      if (counter) {
        counter.textContent = `${current + 1} / ${maxIdx + 1}`;
      }

      prevBtn.style.opacity = current === 0 ? '0.4' : '1';
      nextBtn.style.opacity = current >= maxIdx ? '0.4' : '1';
    }

    function setCardWidths() {
      if (isGridMode()) return;
      const vis = getVisible();
      cards.forEach(card => {
        card.style.flex         = `0 0 calc(${100 / vis}% - ${20 * (vis - 1) / vis}px)`;
        card.style.minWidth     = '0';
        card.style.boxSizing    = 'border-box';
      });
    }

    prevBtn.addEventListener('click', () => {
      if (isGridMode()) return;
      if (current > 0) { current--; update(); }
    });

    nextBtn.addEventListener('click', () => {
      if (isGridMode()) return;
      const vis    = getVisible();
      const maxIdx = Math.max(0, total - vis);
      if (current < maxIdx) { current++; update(); }
    });

    // Swipe / touch support
    let startX = 0;
    grid.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    grid.addEventListener('touchend', e => {
      if (isGridMode()) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) {
        if (dx < 0) nextBtn.click();
        else prevBtn.click();
      }
    }, { passive: true });

    // Init based on viewport
    if (isGridMode()) {
      resetGrid();
    } else {
      initSlider();
    }

    // Recalculate on resize
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (isGridMode()) {
          resetGrid();
        } else {
          initSlider();
        }
      }, 120);
    });
  }

  createSlider('clients-grid', 'clients-prev', 'clients-next', null, 4);
  createSlider('designs-grid', 'designs-prev', 'designs-next', null, 5);

});
