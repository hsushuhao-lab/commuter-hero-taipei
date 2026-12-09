const assert = require('node:assert/strict');
const test = require('node:test');
const { loadRuntime } = require('./v9_7_1_test_harness');

const runtime = loadRuntime(101);
const game = new runtime.Game();
test.after(() => runtime.audio.stopBgm());

function start(mode) {
  game.selectGameMode(mode);
  game.startGame();
  game.levelIntroTimer = 0;
}

for (const mode of ['chill', 'hardcore']) {
  test(mode + ' has a consistent 30-coin transition, including on retry', () => {
    for (let run = 0; run < 2; run++) {
      start(mode);
      game.player.addCoins(29);
      game.level.update(0.02, game.player, game.camera);
      const count = game.level.monsters.length;
      assert(game.level.monsters.every(m => m.attackPhase === 1));
      game.player.addCoins(1);
      game.level.update(0.02, game.player, game.camera);
      assert.equal(game.player.resonancePhase, 2);
      assert.equal(game.level.monsters.length, count, 'no surprise reinforcements on pickup');
      const hard = mode === 'hardcore';
      assert.equal(game.level.phase2PredatorTriggered, hard);
      assert(game.level.monsters.every(m => m.attackPhase === (hard ? 2 : 1)));
      assert(game.level.monsters.every(m => m.isPursuer === hard));
    }
  });
}

test('a fall charges the one second shown to the player exactly once', () => {
  start('chill');
  game.player.y = 650;
  const before = runtime.hud.timeRemaining;
  game.update(0.02);
  assert.equal(game.player.fallCount, 1);
  assert(Math.abs(before - runtime.hud.timeRemaining - 1.02) < 0.00001);
});

test('Boss phase two opens with a recovery beat and ramps up as health falls', () => {
  start('hardcore');
  const boss = game.boss;
  boss.entranceDone = true;
  boss.patternStep = 3;
  boss.patternTimer = 0.01;
  boss.takeDamage(boss.hp);
  while (boss.isTransforming) boss.update(0.02, game.player, game.camera);
  assert.equal(boss.phase, 2);
  assert.equal(boss.patternStep, 0);
  assert(boss.patternTimer >= boss.config.phase1.attackCooldown);
  const intervals = [1, 0.5, 0.05].map(fraction => {
    boss.hp = boss.maxHp * fraction;
    boss.patternTimer = 0;
    boss.patternStep = 0;
    boss.update(0.02, game.player, game.camera);
    return boss.patternTimer;
  });
  assert.equal(intervals[0], boss.config.phase1.attackCooldown);
  assert(intervals[0] > intervals[1] && intervals[1] > intervals[2]);
  assert(intervals[2] >= boss.config.phase2.attackCooldown);
});

test('vine whips travel along the warned lanes even if the Boss turns', () => {
  start('chill');
  const boss = game.boss;
  for (const phase of [1, 2]) {
    runtime.projectiles.reset();
    boss.phase = phase;
    boss.facing = -1;
    boss.queueVineWhip(game.player);
    const warning = boss.activeTelegraphs.pop();
    const warnedYs = phase === 1 ? [532, 460] : [532, 444, 486];
    assert.deepEqual(warning.laneYs, warnedYs);
    boss.facing = 1;
    boss.x += 15;
    warning.onExecute();
    const vines = runtime.projectiles.projectiles;
    assert.deepEqual(vines.map(p => p.y), warnedYs);
    assert(vines.every(p => p.x === warning.x && p.vx < 0));
  }
  const vine = runtime.projectiles.projectiles[0];
  runtime.projectiles.projectiles = [vine];
  vine.armedAfter = 0;
  game.player.x = vine.x;
  game.player.y = vine.y - 70 + 35;
  const hp = game.player.hp;
  game.handleCollisions();
  assert.equal(game.player.hp, hp, 'jumping clear of a whip should avoid damage');
  game.player.y = vine.y + 35;
  game.handleCollisions();
  assert(game.player.hp < hp, 'standing inside the whip should still cost HP');
});

test('a tap between frames fires once and a released movement key stops', t => {
  const listeners = {};
  t.mock.method(window, 'addEventListener', (type, callback) => { listeners[type] = callback; });
  const input = new runtime.input.constructor();
  for (const code of ['KeyE', 'KeyF', 'KeyS', 'ArrowRight']) {
    const event = { code, preventDefault() {} };
    listeners.keydown(event);
    listeners.keyup(event);
  }
  assert.ok(input.isDashTriggered());
  assert.ok(input.isUltTriggered());
  assert.ok(input.isSkillTriggered());
  assert.ok(!input.isRight());
  input.endFrame();
  assert.ok(!input.isDashTriggered() && !input.isUltTriggered() && !input.isSkillTriggered());
});

test('held movement and fire resume after the Boss entrance', t => {
  start('chill');
  t.mock.method(runtime.audio, 'playSkill', () => {});
  const input = runtime.input;
  input.keys.ArrowRight = input.keys.KeyS = true;
  game.beginFinalBossIntro();
  const x = game.player.x;
  game.update(0.05);
  assert.equal(game.player.x, x);
  game.updateFinalBossIntro(game.finalBossIntroDuration);
  assert.ok(input.isRight() && input.isSkillTriggered());
  game.update(0.02);
  assert.ok(game.player.x > x);
});

test('the three delayed obsidian spikes stay on the ground positions warned before firing', () => {
  start('hardcore');
  runtime.projectiles.reset();
  const m = new runtime.Monster('obsidian', 1200, 560);
  m.triggerAttackPhase2();
  m.attackCooldownTimer = 0;
  game.player.x = 1450;
  game.player.y = 560;
  m.update(0.02, game.player, game.pm.platforms);
  assert.ok(m.isTelegraphing);
  const warned = [110, 200, 290].map(offset => m.x + m.facing * offset);
  m.x += 80;
  game.player.x = m.x - 150;
  m.update(m.telegraphDuration, game.player, game.pm.platforms);
  runtime.projectiles.reset(); // The wave can leave the scene before the final spike.
  m.x -= 150;
  for (let i = 0; i < 3; i++) m.update(0.121, game.player, game.pm.platforms);
  const spikes = runtime.projectiles.projectiles.filter(p => p.type === 'vine');
  assert.deepEqual(spikes.map(p => p.x), warned);
  runtime.projectiles.projectiles = [spikes[0]];
  game.player.x = spikes[0].x + 48;
  game.player.y = spikes[0].y + 35;
  const hp = game.player.hp;
  game.handleCollisions();
  assert.equal(game.player.hp, hp);
  game.player.x = spikes[0].x;
  game.handleCollisions();
  assert.ok(game.player.hp < hp);
});

test('terrain and the blinking hero stay visible above friendly attacks, with hostile shots in front', t => {
  start('hardcore');
  game.routeLineTimer = 0;
  const order = [];
  t.mock.method(game.level, 'renderBackgrounds', () => {});
  t.mock.method(game.pm, 'render', () => order.push('terrain'));
  t.mock.method(game.level, 'renderMonsters', () => order.push('monsters'));
  t.mock.method(runtime.hud, 'render', () => {});
  t.mock.method(runtime.particles, 'render', () => {});
  t.mock.method(game.ctx, 'translate', x => {
    if (x === 101 || x === 202) order.push(x);
  });
  t.mock.method(game.ctx, 'drawImage', () => order.push('hero'));
  runtime.projectiles.reset();
  runtime.projectiles.spawn({ isPlayer: false, x: 202, y: 560 });
  runtime.projectiles.spawn({ isPlayer: true, x: 101, y: 560 });
  game.player.invulnerableTimer = 0.2;
  game.render();
  assert.deepEqual(order, [101, 'terrain', 'monsters', 'hero', 202]);
});
