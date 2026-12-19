// Keyboard and pointer input for SKYWARD. Held keys report climb / dive / boost continuously to the
// frame loop; discrete presses (start, restart, mute) go to the handlers main.js passes in. The
// pointer only starts or restarts the run, so the game also works with a click or a tap.

export function createInput(canvas, handlers) {
  const held = new Set();
  const norm = (key) => (key.length === 1 ? key.toLowerCase() : key);

  function isDown(...names) {
    for (const n of names) if (held.has(n)) return true;
    return false;
  }

  function onKeyDown(event) {
    const key = norm(event.key);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    if (!held.has(key)) {
      if (key === ' ' || key === 'Enter') handlers.start?.();
      if (key === 'm') handlers.mute?.();
      if (key === 'r') handlers.restart?.();
    }
    held.add(key);
  }

  function onKeyUp(event) {
    held.delete(norm(event.key));
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => held.clear());

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    handlers.start?.();
  });

  return {
    climb: () => isDown('ArrowUp', 'w'),
    dive: () => isDown('ArrowDown', 's'),
    boost: () => isDown(' ', 'Shift', 'ArrowRight', 'd'),
  };
}
