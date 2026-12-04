(() => {
  const stage = document.querySelector('[data-testimonials] .home-testimonials-stage');
  const track = stage?.querySelector('.home-testimonials-track');
  if (!stage || !track) return;
  const originals = [...track.querySelectorAll('.home-testimonial-card')];
  if (!originals.length) return;
  const items = [...originals];
  for (let copy = 0; copy < 2; copy += 1) {
    originals.forEach(card => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('*').forEach(element => element.setAttribute('aria-hidden', 'true'));
      track.append(clone);
      items.push(clone);
    });
  }
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const speed = 30;
  let gap = 24;
  let cardWidth = 150;
  let step = cardWidth + gap;
  let loopLength = items.length * step;
  let offset = 0;
  let activePointer = null;
  let lastX = 0;
  let lastMoveTime = 0;
  let momentum = 0;
  let lastTime = performance.now();
  const mod = (value, divisor) => ((value % divisor) + divisor) % divisor;
  const measure = () => {
    cardWidth = items[0].getBoundingClientRect().width;
    gap = parseFloat(getComputedStyle(stage.closest('.home-testimonials')).getPropertyValue('--testimonial-gap')) || 24;
    step = cardWidth + gap;
    loopLength = items.length * step;
  };
  const frame = now => {
    const delta = Math.min((now - lastTime) / 1000, .05);
    lastTime = now;
    if (!reducedMotion.matches && activePointer === null) {
      if (Math.abs(momentum) > 12) {
        offset = mod(offset + momentum * delta, loopLength);
        momentum *= Math.exp(-5 * delta);
      } else {
        momentum = 0;
        offset = mod(offset + speed * delta, loopLength);
      }
    }
    const centerX = stage.clientWidth / 2;
    items.forEach((card, index) => {
      const wrapped = mod(index * step - offset, loopLength);
      const left = wrapped - 2 * step;
      const distance = Math.abs(left + cardWidth / 2 - centerX);
      const focus = Math.max(0, 1 - distance / (step * 1.1));
      const scale = .92 + .16 * focus;
      const lift = -14 * focus;
      card.style.transform = `translate3d(${left}px, ${lift}px, 0) scale(${scale})`;
      card.style.zIndex = String(Math.round(focus * 10));
      card.classList.toggle('is-active', focus > .6);
    });
    requestAnimationFrame(frame);
  };
  stage.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    activePointer = event.pointerId;
    lastX = event.clientX;
    lastMoveTime = performance.now();
    momentum = 0;
    stage.classList.add('is-dragging');
    stage.setPointerCapture?.(event.pointerId);
  });
  stage.addEventListener('pointermove', event => {
    if (event.pointerId !== activePointer) return;
    const now = performance.now();
    const deltaX = event.clientX - lastX;
    const deltaTime = Math.max((now - lastMoveTime) / 1000, .001);
    offset = mod(offset - deltaX, loopLength);
    momentum = Math.max(-1200, Math.min(1200, -deltaX / deltaTime));
    lastX = event.clientX;
    lastMoveTime = now;
  });
  const finishDrag = event => {
    if (event.pointerId !== activePointer) return;
    activePointer = null;
    stage.classList.remove('is-dragging');
  };
  stage.addEventListener('pointerup', finishDrag);
  stage.addEventListener('pointercancel', finishDrag);
  stage.addEventListener('lostpointercapture', finishDrag);
  stage.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      offset = mod(offset + (event.key === 'ArrowRight' ? step : -step), loopLength);
      momentum = 0;
    }
  });
  window.addEventListener('resize', measure, { passive: true });
  measure();
  requestAnimationFrame(frame);
})();