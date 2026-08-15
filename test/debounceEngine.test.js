const test = require('node:test');
const assert = require('node:assert');

// Mock Debounce Engine state machine for testing
class TestDebounceEngine {
  constructor(options = {}) {
    this.requiredMatches = options.requiredMatches || 3;
    this.minConfidence = options.minConfidence || 70;
    this.cooldownMs = options.cooldownMs || 10000;
    this.currentSong = null;
    this.candidateSong = null;
    this.consecutiveMatches = 0;
    this.accumulatedConfidence = 0;
    this.cooldownUntil = 0;
    this.status = 'IDLE';
    this.confirmedEvents = [];
  }

  start() {
    this.status = 'LISTENING';
  }

  processMatch(matchedSong, confidence) {
    if (this.status === 'IDLE') return;
    const now = Date.now();
    const isInCooldown = now < this.cooldownUntil;

    if (confidence < this.minConfidence) {
      return;
    }

    // Duplicate check: Same as current confirmed song
    if (this.currentSong && this.currentSong.id === matchedSong.id) {
      this.candidateSong = null;
      this.consecutiveMatches = 0;
      return;
    }

    // Cooldown check
    if (isInCooldown) {
      return;
    }

    // Consecutive match accumulation
    if (this.candidateSong && this.candidateSong.id === matchedSong.id) {
      this.consecutiveMatches++;
      this.accumulatedConfidence += confidence;
    } else {
      this.candidateSong = matchedSong;
      this.consecutiveMatches = 1;
      this.accumulatedConfidence = confidence;
    }

    if (this.consecutiveMatches >= this.requiredMatches) {
      // Confirmed!
      const avgConfidence = Math.round(this.accumulatedConfidence / this.consecutiveMatches);
      this.currentSong = matchedSong;
      this.candidateSong = null;
      this.consecutiveMatches = 0;
      this.status = 'CONFIRMED';
      this.cooldownUntil = now + this.cooldownMs;
      this.confirmedEvents.push({ song: matchedSong, confidence: avgConfidence, timestamp: now });
    } else {
      this.status = 'CONFIRMING';
    }
  }
}

test('DebounceEngine does NOT confirm on a single isolated match', () => {
  const engine = new TestDebounceEngine({ requiredMatches: 3 });
  engine.start();

  const songMeAma = { id: 'me-ama', title: 'Me Ama', artist: 'André Valadão' };
  engine.processMatch(songMeAma, 92);

  assert.strictEqual(engine.currentSong, null);
  assert.strictEqual(engine.status, 'CONFIRMING');
  assert.strictEqual(engine.consecutiveMatches, 1);
  assert.strictEqual(engine.confirmedEvents.length, 0);
});

test('DebounceEngine CONFIRMS song after required consecutive matches', () => {
  const engine = new TestDebounceEngine({ requiredMatches: 3 });
  engine.start();

  const songMeAma = { id: 'me-ama', title: 'Me Ama', artist: 'André Valadão' };
  
  engine.processMatch(songMeAma, 90);
  assert.strictEqual(engine.currentSong, null);

  engine.processMatch(songMeAma, 94);
  assert.strictEqual(engine.currentSong, null);

  // 3rd match -> Confirm!
  engine.processMatch(songMeAma, 96);
  assert.ok(engine.currentSong !== null);
  assert.strictEqual(engine.currentSong.title, 'Me Ama');
  assert.strictEqual(engine.confirmedEvents.length, 1);
  assert.strictEqual(engine.confirmedEvents[0].confidence, 93); // (90+94+96)/3
});

test('DebounceEngine ignores re-triggers of the identical current song', () => {
  const engine = new TestDebounceEngine({ requiredMatches: 2 });
  engine.start();

  const songMeAma = { id: 'me-ama', title: 'Me Ama', artist: 'André Valadão' };
  engine.processMatch(songMeAma, 90);
  engine.processMatch(songMeAma, 90);
  assert.strictEqual(engine.confirmedEvents.length, 1);

  // Simulate same song continuing
  engine.cooldownUntil = 0; // cooldown passed
  engine.processMatch(songMeAma, 95);
  engine.processMatch(songMeAma, 95);

  // Should NOT add another confirmation event for the same song
  assert.strictEqual(engine.confirmedEvents.length, 1);
});

test('DebounceEngine blocks switching during active cooldown period', () => {
  const engine = new TestDebounceEngine({ requiredMatches: 2, cooldownMs: 10000 });
  engine.start();

  const song1 = { id: 'me-ama', title: 'Me Ama' };
  const song2 = { id: 'tu-es', title: 'Tu És / Águas Purificadoras' };

  // Confirm song 1
  engine.processMatch(song1, 90);
  engine.processMatch(song1, 90);
  assert.strictEqual(engine.currentSong.title, 'Me Ama');

  // Immediately try to trigger song 2 during cooldown
  engine.processMatch(song2, 90);
  engine.processMatch(song2, 90);

  // Should still be song 1 because cooldown blocked the switch
  assert.strictEqual(engine.currentSong.title, 'Me Ama');
  assert.strictEqual(engine.confirmedEvents.length, 1);
});
