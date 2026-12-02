(function (root) {
const arena = root.querySelector('[data-arena]');
const playerHealthBar = root.querySelector('[data-player-health]');
const rivalHealthBar = root.querySelector('[data-rival-health]');
const playerValue = root.querySelector('[data-player-value]');
const rivalValue = root.querySelector('[data-rival-value]');
const focusBar = root.querySelector('[data-focus]');
const focusValue = root.querySelector('[data-focus-value]');
const cue = root.querySelector('[data-cue]');
const cueName = root.querySelector('[data-cue-name]');
const cueSide = root.querySelector('[data-cue-side]');
const message = root.querySelector('[data-message]');
const caption = root.querySelector('[data-caption]');
const impact = root.querySelector('[data-impact]');
const playerFighter = root.querySelector('[data-you-fighter]');
const rivalFighter = root.querySelector('[data-rival-fighter]');
const startOverlay = root.querySelector('[data-start]');
const endOverlay = root.querySelector('[data-end-overlay]');
const recordLabel = root.querySelector('[data-record]');
const guardButton = root.querySelector('[data-action="guard"]');
const attackButtons = [...root.querySelectorAll('[data-action="punch"], [data-action="heavy"]')];
const pattern = [
  { name: 'THE LEFT HOOK', direction: 'FROM YOUR LEFT', damage: 16 },
  { name: 'THE RIGHT CROSS', direction: 'DOWN THE MIDDLE', damage: 19 },
  { name: 'THE BODY SHOT', direction: 'LOW AND CLOSE', damage: 15 },
  { name: 'THE CORNER PUSH', direction: 'STRAIGHT AHEAD', damage: 18 },
  { name: 'THE HIGH SWING', direction: 'ABOVE YOUR GUARD', damage: 17 }
];
const saveKey = 'after-hours-arena-clears-v1';
let record = 0;
let playerHealth = 100;
let rivalHealth = 100;
let focus = 100;
let stage = 'idle';
let guardArmed = false;
let hits = 0;
let cleanBlocks = 0;
let damageTaken = 0;
let patternIndex = 0;
let timers = [];
let clock = null;
let attackLocked = false;
let strikesThisOpening = 0;

try { record = Number(localStorage.getItem(saveKey)) || 0; } catch {}
recordLabel.textContent = record ? String(record) : '—';

function setLater(callback, delay) {
  timers.push(setTimeout(callback, delay));
}

function clearRoundTimers() {
  timers.forEach(clearTimeout);
  timers = [];
  if (clock) {
    clearInterval(clock);
    clock = null;
  }
}

function setMood(...moods) {
  arena.classList.remove('is-warning', 'is-impact', 'is-hit', 'is-block', 'is-open', 'is-strike', 'is-rival-hit');
  arena.classList.add(...moods.map(mood => `is-${mood}`));
}

function updateHud() {
  playerHealthBar.style.width = `${playerHealth}%`;
  rivalHealthBar.style.width = `${rivalHealth}%`;
  playerValue.textContent = String(playerHealth);
  rivalValue.textContent = String(rivalHealth);
  focusBar.style.width = `${focus}%`;
  focusValue.textContent = String(Math.round(focus));
  const blocked = guardArmed;
  guardButton.setAttribute('aria-pressed', String(blocked));
  guardButton.querySelector('small').textContent = blocked ? 'Brace is set · L' : 'Tap to brace · L';
}

function startRound() {
  clearRoundTimers();
  playerHealth = 100;
  rivalHealth = 100;
  focus = 100;
  hits = 0;
  cleanBlocks = 0;
  damageTaken = 0;
  patternIndex = 0;
  stage = 'opening';
  strikesThisOpening = 0;
  attackLocked = false;
  guardArmed = false;
  setMood();
  updateHud();
  startOverlay.hidden = true;
  endOverlay.hidden = true;
  cue.hidden = true;
  impact.hidden = true;
  message.classList.remove('danger');
  message.textContent = 'FIND YOUR FOOTING';
  caption.textContent = 'The rival is ready.';
  attackButtons.forEach(button => { button.disabled = false; });
  clock = setInterval(() => {
    if (!guardArmed) focus = Math.min(100, focus + .8);
    updateHud();
  }, 120);
  root.focus({ preventScroll: true });
  setLater(beginExchange, 700);
}

function beginExchange() {
  if (stage === 'ended') return;
  stage = 'windup';
  guardArmed = false;
  const move = pattern[patternIndex % pattern.length];
  patternIndex += 1;
  cueName.textContent = move.name;
  cueSide.textContent = move.direction;
  cue.hidden = false;
  impact.hidden = true;
  message.classList.add('danger');
  message.textContent = 'THE NEXT MOVE IS COMING';
  caption.textContent = 'Brace before the flash. Watch for the recovery.';
  setMood('warning');
  updateHud();
  setLater(() => makeImpact(move), 1260);
}

function makeImpact(move) {
  if (stage !== 'windup') return;
  stage = 'impact';
  cue.hidden = true;
  impact.hidden = false;
  message.classList.remove('danger');
  if (guardArmed && focus >= 24) {
    focus -= 24;
    cleanBlocks += 1;
    message.textContent = 'CLEAN BLOCK · THEY ARE OPEN';
    caption.textContent = 'You read the swing and kept your feet.';
    setMood('block');
  } else {
    playerHealth = Math.max(0, playerHealth - move.damage);
    damageTaken += move.damage;
    message.textContent = focus < 24 && guardArmed ? 'OUT OF FOCUS · YOU TAKE THE HIT' : 'HIT · WAIT FOR THE OPENING';
    caption.textContent = 'Brace after the warning; the red flash is impact.';
    setMood('hit');
  }
  guardArmed = false;
  updateHud();
  setLater(() => {
    impact.hidden = true;
    if (playerHealth === 0) {
      finishRound(false);
      return;
    }
    stage = 'recovery';
    strikesThisOpening = 0;
    message.classList.remove('danger');
    message.textContent = 'OPENING · PUNCH NOW';
    caption.textContent = 'They need a second to reset.';
    setMood('open');
    setLater(beginExchange, 1000);
  }, 240);
}

function attack(type) {
  if (stage === 'idle' || stage === 'ended') return;
  if (attackLocked) return;
  if (stage !== 'recovery') {
    caption.textContent = stage === 'windup' ? 'Hold your answer until the rival commits.' : 'Wait for OPENING to land a clean hit.';
    return;
  }
  if (strikesThisOpening >= 2) {
    stage = 'spent';
    message.textContent = 'THEY ARE STILL RESETTING';
    caption.textContent = 'The opening has passed. Read the next move.';
    setMood('open');
    return;
  }
  const heavy = type === 'heavy';
  const cost = heavy ? 34 : 0;
  if (focus < cost) {
    message.textContent = 'TAKE A BREATH · FOCUS IS LOW';
    caption.textContent = 'Focus returns between swings.';
    return;
  }
  focus -= cost;
  const damage = heavy ? 38 : 22;
  rivalHealth = Math.max(0, rivalHealth - damage);
  hits += 1;
  stage = 'strike';
  strikesThisOpening += 1;
  attackLocked = true;
  message.textContent = heavy ? 'DEEP HIT · WELL TIMED' : 'GOOD READ · CLEAN HIT';
  caption.textContent = `${damage} damage · ${100 - rivalHealth} dealt this round`;
  setMood('strike', 'rival-hit');
  updateHud();
  setLater(() => {
    attackLocked = false;
    if (rivalHealth === 0) {
      finishRound(true);
      return;
    }
    stage = strikesThisOpening >= 2 ? 'spent' : 'recovery';
    message.textContent = 'THEY ARE STILL RESETTING';
    caption.textContent = 'One beat before the next warning.';
    setMood('open');
  }, 390);
}

function toggleGuard() {
  if (stage === 'idle' || stage === 'ended' || stage === 'impact') return;
  if (!guardArmed && focus < 24) {
    message.textContent = 'FOCUS TOO LOW TO GUARD';
    return;
  }
  guardArmed = !guardArmed;
  if (guardArmed && stage === 'windup') {
    message.textContent = 'GUARD SET · READ THE SWING';
    caption.textContent = 'Keep the brace ready for the red flash.';
  } else if (guardArmed) {
    caption.textContent = 'Brace set for the next attack · tap again to release.';
  }
  updateHud();
}

function finishRound(won) {
  clearRoundTimers();
  guardArmed = false;
  stage = 'ended';
  setMood();
  updateHud();
  cue.hidden = true;
  impact.hidden = true;
  message.textContent = won ? 'ROUND WON · GOOD READS' : 'ROUND ENDED · THE NIGHT GOES ON';
  message.classList.remove('danger');
  caption.textContent = won ? 'The room remembers the clean finish.' : 'You can read the next one sooner.';
  root.querySelector('[data-result-kicker]').textContent = won ? 'ROUND COMPLETE' : 'ROUND ENDED';
  root.querySelector('[data-result-heading]').textContent = won ? 'You win.' : 'Try again.';
  root.querySelector('[data-result-copy]').textContent = won
    ? `${hits} clean ${hits === 1 ? 'hit' : 'hits'} · ${cleanBlocks} ${cleanBlocks === 1 ? 'block' : 'blocks'} · ${damageTaken} damage taken.`
    : `${hits} clean ${hits === 1 ? 'hit' : 'hits'} · ${cleanBlocks} ${cleanBlocks === 1 ? 'block' : 'blocks'} · Try a guard before the red flash.`;
  endOverlay.hidden = false;
  attackButtons.forEach(button => { button.disabled = true; });
  if (won && hits && (!record || hits < record)) {
    record = hits;
    recordLabel.textContent = String(record);
    try { localStorage.setItem(saveKey, String(record)); } catch {}
  }
}

root.querySelector('[data-start]').addEventListener('click', startRound);
root.querySelector('[data-replay]').addEventListener('click', startRound);
root.querySelectorAll('[data-action="punch"], [data-action="heavy"]').forEach(button => {
  button.addEventListener('click', () => attack(button.dataset.action));
});
guardButton.addEventListener('click', toggleGuard);
root.addEventListener('keydown', event => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === 'j' || key === 'k' || key === 'l') {
    event.preventDefault();
    if (key === 'l') toggleGuard();
    else attack(key === 'k' ? 'heavy' : 'punch');
  }
});

updateHud();

})(document.querySelector('[data-gf-tool]'));
