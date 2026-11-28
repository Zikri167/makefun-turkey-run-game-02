// Gobble Dash — keyboard, mouse and touch input in one place.
// The game reads plain flags from here; it never touches DOM events itself.

export class Input {
  constructor(canvas) {
    this.jumpHeld = false; // Space / ArrowUp / W held down
    this.slideHeld = false; // ArrowDown / S held down
    this.jumpPressed = false; // edge: set on keydown, eaten by the game
    this.slidePressed = false;
    this.hidePressed = false; // H
    this.dashPressed = false; // Shift
    this.confirmPressed = false; // Enter
    this.restartPressed = false; // R
    this.pausePressed = false; // P
    this.mutePressed = false; // M
    this.clicked = false; // mouse click / tap on the canvas
    this.anyPressed = false; // any key or click, for title-screen wakeup
    this._keys = new Set();
    this._bind(canvas);
  }

  _bind(canvas) {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) {
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') this.jumpHeld = true;
        return;
      }
      this.anyPressed = true;
      this._keys.add(e.code);
      switch (e.code) {
        case 'Space':
        case 'ArrowUp':
        case 'KeyW':
          this.jumpHeld = true;
          this.jumpPressed = true;
          e.preventDefault();
          break;
        case 'ArrowDown':
        case 'KeyS':
          this.slideHeld = true;
          this.slidePressed = true;
          e.preventDefault();
          break;
        case 'KeyH':
          this.hidePressed = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.dashPressed = true;
          break;
        case 'Enter':
          this.confirmPressed = true;
          break;
        case 'KeyR':
          this.restartPressed = true;
          break;
        case 'KeyP':
          this.pausePressed = true;
          break;
        case 'KeyM':
          this.mutePressed = true;
          break;
        default:
          break;
      }
    });
    window.addEventListener('keyup', (e) => {
      this._keys.delete(e.code);
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') this.jumpHeld = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.slideHeld = false;
    });
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.anyPressed = true;
      this.clicked = true;
      this.jumpHeld = true;
      this.jumpPressed = true;
    });
    canvas.addEventListener('pointerup', () => {
      this.jumpHeld = false;
    });
    // Never let the page scroll when the player mashes Space.
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'ArrowUp') e.preventDefault();
    });
  }

  // The game eats each edge flag once per frame so a press never double-fires.
  eatEdges() {
    const out = {
      jump: this.jumpPressed,
      slide: this.slidePressed,
      hide: this.hidePressed,
      dash: this.dashPressed,
      confirm: this.confirmPressed,
      restart: this.restartPressed,
      pause: this.pausePressed,
      mute: this.mutePressed,
      click: this.clicked,
      any: this.anyPressed,
    };
    this.jumpPressed = false;
    this.slidePressed = false;
    this.hidePressed = false;
    this.dashPressed = false;
    this.confirmPressed = false;
    this.restartPressed = false;
    this.pausePressed = false;
    this.mutePressed = false;
    this.clicked = false;
    this.anyPressed = false;
    return out;
  }
}
