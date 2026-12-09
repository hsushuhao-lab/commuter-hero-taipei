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
