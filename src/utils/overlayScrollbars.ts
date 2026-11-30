const MIN_THUMB = 36;
const HIDE_DELAY = 1200;

interface Thumb {
  el: HTMLDivElement;
  timer?: number;
  dragging: boolean;
  hovered: boolean;
}

const thumbs = new Map<Element, Thumb>();

const isRoot = (target: Element) =>
  target === document.documentElement || target === document.body;

const getScroller = (target: EventTarget | null): Element | null => {
  if (target === document || target === window) {
    return document.scrollingElement;
  }
  return target instanceof Element ? target : null;
};

const createThumb = (target: Element): Thumb => {
  const el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  el.className = 'overlay-scrollbar-thumb';
  const thumb: Thumb = { el, dragging: false, hovered: false };

  el.addEventListener('pointerenter', () => {
    thumb.hovered = true;
    reveal(target);
  });
  el.addEventListener('pointerleave', () => {
    thumb.hovered = false;
    scheduleHide(target);
  });
  el.addEventListener('pointerdown', (event) => {
    const startY = event.clientY;
    const startScroll = target.scrollTop;
    const ratio =
      (target.scrollHeight - target.clientHeight) /
      (target.clientHeight - el.offsetHeight);
    thumb.dragging = true;
    el.setPointerCapture(event.pointerId);
    event.preventDefault();

    const move = (e: PointerEvent) => {
      target.scrollTop = startScroll + (e.clientY - startY) * ratio;
    };
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      thumb.dragging = false;
      scheduleHide(target);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  });

  document.body.appendChild(el);
  thumbs.set(target, thumb);
  return thumb;
};

const position = (target: Element, thumb: Thumb) => {
  const { scrollHeight, clientHeight, scrollTop } = target;
  if (scrollHeight <= clientHeight + 1 || !target.isConnected) {
    thumb.el.style.display = 'none';
    return false;
  }
  const rect = isRoot(target)
    ? { top: 0, right: window.innerWidth, height: window.innerHeight }
    : target.getBoundingClientRect();
  const size = Math.max(
    MIN_THUMB,
    (clientHeight / scrollHeight) * clientHeight,
  );
  const offset =
    (scrollTop / (scrollHeight - clientHeight)) * (clientHeight - size);

  thumb.el.style.display = 'block';
  thumb.el.style.height = `${size}px`;
  thumb.el.style.top = `${rect.top + offset}px`;
  thumb.el.style.right = `${window.innerWidth - rect.right + 2}px`;
  return true;
};

const scheduleHide = (target: Element) => {
  const thumb = thumbs.get(target);
  if (!thumb) return;
  window.clearTimeout(thumb.timer);
  thumb.timer = window.setTimeout(() => {
    if (thumb.dragging || thumb.hovered) return;
    thumb.el.classList.remove('is-active');
  }, HIDE_DELAY);
};

function reveal(target: Element) {
  const thumb = thumbs.get(target) ?? createThumb(target);
  if (!position(target, thumb)) return;
  thumb.el.classList.add('is-active');
  scheduleHide(target);
}

export const initOverlayScrollbars = () => {
  // Scroll events do not bubble, so listen in the capture phase for every scroller
  document.addEventListener(
    'scroll',
    (event) => {
      const target = getScroller(event.target);
      if (!target || target.closest('.overlay-scrollbar-thumb')) return;
      reveal(target);
      thumbs.forEach((thumb, other) => {
        if (other !== target && thumb.el.classList.contains('is-active')) {
          position(other, thumb);
        }
      });
    },
    { capture: true, passive: true },
  );

  window.addEventListener('resize', () => {
    thumbs.forEach((thumb, target) => position(target, thumb));
  });
};
