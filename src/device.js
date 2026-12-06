/**
 * Detecta si el usuario está jugando en un dispositivo móvil/celular o en laptop/PC.
 * @returns {{ isMobile: boolean, label: string }}
 */
export function detectDevice() {
  const uaMobileFlag = Boolean(navigator.userAgentData && navigator.userAgentData.mobile);
  const uaRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent || ''
  );
  const coarseNoHover =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches &&
    window.matchMedia('(hover: none)').matches;
  const hasTouch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
  const compactTouch = hasTouch && window.innerWidth <= 900;

  const isMobile = uaMobileFlag || uaRegex || coarseNoHover || compactTouch;

  return {
    isMobile,
    label: isMobile ? 'Celular / Táctil' : 'Laptop / PC',
  };
}

/**
 * Controlador unificado de teclado (A / D y flechas) + botones táctiles (Celular).
 */
export function createInputController({ leftBtn, rightBtn, onPause, onConfirm }) {
  let keyLeft = false;
  let keyRight = false;
  let lastDir = 0;

  const leftPointers = new Set();
  const rightPointers = new Set();

  function syncButtonClasses() {
    if (leftBtn) {
      leftBtn.classList.toggle('pressed', leftPointers.size > 0 || keyLeft);
    }
    if (rightBtn) {
      rightBtn.classList.toggle('pressed', rightPointers.size > 0 || keyRight);
    }
  }

  function isLeftKey(e) {
    return (
      e.code === 'KeyA' ||
      e.code === 'ArrowLeft' ||
      e.key === 'a' ||
      e.key === 'A'
    );
  }

  function isRightKey(e) {
    return (
      e.code === 'KeyD' ||
      e.code === 'ArrowRight' ||
      e.key === 'd' ||
      e.key === 'D'
    );
  }

  function onKeyDown(e) {
    if (isLeftKey(e)) {
      if (!keyLeft) lastDir = -1;
      keyLeft = true;
      syncButtonClasses();
      return;
    }
    if (isRightKey(e)) {
      if (!keyRight) lastDir = 1;
      keyRight = true;
      syncButtonClasses();
      return;
    }
    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (!e.repeat && typeof onPause === 'function') onPause();
      return;
    }
    if (e.code === 'Space' || e.code === 'Enter') {
      if (!e.repeat && typeof onConfirm === 'function') {
        // Evitar activar dos veces si el foco está en un botón HTML
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
          return;
        }
        e.preventDefault();
        onConfirm();
      }
    }
  }

  function onKeyUp(e) {
    if (isLeftKey(e)) {
      keyLeft = false;
      syncButtonClasses();
      return;
    }
    if (isRightKey(e)) {
      keyRight = false;
      syncButtonClasses();
    }
  }

  function bindTouchButton(btn, pointerSet, dir) {
    if (!btn) return () => {};

    const press = (e) => {
      e.preventDefault();
      pointerSet.add(e.pointerId);
      lastDir = dir;
      if (btn.setPointerCapture) {
        try {
          btn.setPointerCapture(e.pointerId);
        } catch {
          // Algunos entornos sintéticos no soportan setPointerCapture
        }
      }
      syncButtonClasses();
    };

    const release = (e) => {
      pointerSet.delete(e.pointerId);
      syncButtonClasses();
    };

    const blockContext = (e) => e.preventDefault();

    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', release);
    btn.addEventListener('lostpointercapture', release);
    btn.addEventListener('contextmenu', blockContext);

    return () => {
      btn.removeEventListener('pointerdown', press);
      btn.removeEventListener('pointerup', release);
      btn.removeEventListener('pointercancel', release);
      btn.removeEventListener('pointerleave', release);
      btn.removeEventListener('lostpointercapture', release);
      btn.removeEventListener('contextmenu', blockContext);
    };
  }

  function reset() {
    keyLeft = false;
    keyRight = false;
    lastDir = 0;
    leftPointers.clear();
    rightPointers.clear();
    syncButtonClasses();
  }

  function onVisibilityChange() {
    if (document.hidden) reset();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', onVisibilityChange);

  const unbindLeft = bindTouchButton(leftBtn, leftPointers, -1);
  const unbindRight = bindTouchButton(rightBtn, rightPointers, 1);

  function getAxis() {
    const leftActive = keyLeft || leftPointers.size > 0;
    const rightActive = keyRight || rightPointers.size > 0;
    if (leftActive && rightActive) return lastDir || 0;
    if (leftActive) return -1;
    if (rightActive) return 1;
    return 0;
  }

  function destroy() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', reset);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    unbindLeft();
    unbindRight();
  }

  return {
    getAxis,
    reset,
    destroy,
  };
}
