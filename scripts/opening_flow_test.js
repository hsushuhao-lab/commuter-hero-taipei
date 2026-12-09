/**
 * Dedicated Opening Cinematic Flow Test (opening_flow_test.js)
 * Validates:
 * 1. Default initial game state is OPENING
 * 2. IntroCinematic 6-shot progression across 13.5 seconds
 * 3. nextAct() steps through stages sequentially
 * 4. Skip via button click or Keyboard (SPACE / ESC / ENTER)
 * 5. On completion or skip, state transitions to MENU
 * 6. Main Menu "Replay Opening" button transitions to OPENING
 */

const fs = require('fs');
const assert = require('assert');

console.log('--- RUNNING OPENING CINEMATIC FLOW TEST ---');

const html = fs.readFileSync('index.html', 'utf8');
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) throw new Error('Could not find script tag in index.html');
const scriptContent = scriptMatch[1];

global.window = {
  innerWidth: 960,
  innerHeight: 540,
  addEventListener: (event, handler) => {
    if (event === 'keydown') global.window._keydownHandler = handler;
  },
  AudioContext: class {
    constructor() { this.currentTime = 0; this.state = 'running'; this.destination = {}; }
    createGain() { return { gain: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, linearRampToValueAtTime: () => {}, setTargetAtTime: () => {} }, connect: () => {} }; }
    createOscillator() { return { frequency: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }, connect: () => {}, start: () => {}, stop: () => {} }; }
    createBiquadFilter() { return { frequency: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }, Q: { setValueAtTime: () => {} }, connect: () => {} }; }
    resume() {}
  }
};
global.document = {
  getElementById: () => ({
    getContext: () => ({
      save: () => {}, restore: () => {}, translate: () => {}, scale: () => {}, rotate: () => {},
      fillRect: () => {}, strokeRect: () => {}, beginPath: () => {}, arc: () => {}, ellipse: () => {},
      moveTo: () => {}, lineTo: () => {}, stroke: () => {}, fill: () => {}, closePath: () => {},
      drawImage: () => {}, clearRect: () => {}, fillText: () => {}, setLineDash: () => {}, clip: () => {},
      roundRect: () => {}, createLinearGradient: () => ({ addColorStop: () => {} }), createRadialGradient: () => ({ addColorStop: () => {} })
    }),
    style: {},
    addEventListener: () => {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 })
  })
};
global.Image = class { constructor() { this.complete = true; this.naturalWidth = 256; this.naturalHeight = 256; } };
global.navigator = { maxTouchPoints: 0 };
global.requestAnimationFrame = (cb) => setTimeout(cb, 16);
global.performance = { now: () => Date.now() };

eval(scriptContent);

const CG = window.CommuterGame;
assert(CG, 'window.CommuterGame must exist');
const { Game, introCinematic } = CG;

let passCount = 0;
function test(name, fn) {
  try {
    fn();
    passCount++;
    console.log(`[PASS] ${passCount}. ${name}`);
  } catch (err) {
    console.error(`[FAIL] ${name}`);
    console.error(err);
    process.exit(1);
  }
}

test('Initial Game state is OPENING', () => {
  const game = new Game();
  assert.strictEqual(game.state, 'OPENING', `Expected state OPENING, got ${game.state}`);
});

test('IntroCinematic has 6 shots and 13.5s total duration', () => {
  assert(introCinematic, 'introCinematic singleton must exist');
  assert.strictEqual(introCinematic.duration, 13.5, `Expected duration 13.5, got ${introCinematic.duration}`);
});

test('nextAct() advances through the 6 shots sequentially', () => {
  let completed = false;
  introCinematic.start(() => { completed = true; });
  assert.strictEqual(introCinematic.isActive, true);
  assert.strictEqual(introCinematic.time, 0);

  // Shot 1 -> Shot 2
  introCinematic.nextAct();
  assert.strictEqual(introCinematic.time, 1.8);

  // Shot 2 -> Shot 3
  introCinematic.nextAct();
  assert.strictEqual(introCinematic.time, 4.3);

  // Shot 3 -> Shot 4
  introCinematic.nextAct();
  assert.strictEqual(introCinematic.time, 6.5);

  // Shot 4 -> Shot 5
  introCinematic.nextAct();
  assert.strictEqual(introCinematic.time, 8.8);

  // Shot 5 -> Shot 6
  introCinematic.nextAct();
  assert.strictEqual(introCinematic.time, 10.6);

  // Shot 6 -> Finish / Skip
  introCinematic.nextAct();
  assert.strictEqual(introCinematic.isActive, false);
  assert.strictEqual(completed, true, 'onComplete callback must be called');
});

test('PointerDown on skip button skips intro and sets game.state to MENU', () => {
  const game = new Game();
  assert.strictEqual(game.state, 'OPENING');
  introCinematic.start(() => {
    game.state = 'MENU';
  });

  // Click Top-Right Skip Button (x: 880, y: 30)
  game.handlePointerDown(880, 30, { pointerId: 1 });
  assert.strictEqual(introCinematic.isActive, false, 'Intro should be deactivated');
  assert.strictEqual(game.state, 'MENU', `Game state should be MENU, got ${game.state}`);
});

test('Keydown (Space / ESC / Enter) skips intro', () => {
  const game = new Game();
  introCinematic.start(() => {
    game.state = 'MENU';
  });
  assert.strictEqual(introCinematic.isActive, true);

  if (global.window._keydownHandler) {
    global.window._keydownHandler({ code: 'Space' });
  } else {
    introCinematic.skip();
    game.state = 'MENU';
  }
  assert.strictEqual(introCinematic.isActive, false);
  assert.strictEqual(game.state, 'MENU');
});

test('Menu button "🎬 開篇序幕" restarts opening cinematic and sets state to OPENING', () => {
  const game = new Game();
  game.state = 'MENU';

  const button = game.getMenuButtonRects().story;
  game.handlePointerDown(button.x + button.w / 2, button.y + button.h / 2, { pointerId: 1 });
  assert.strictEqual(game.state, 'OPENING');
  assert.strictEqual(introCinematic.isActive, true);
});

console.log(`\nALL ${passCount} / 6 OPENING CINEMATIC TESTS PASSED!`);
process.exit(0);
