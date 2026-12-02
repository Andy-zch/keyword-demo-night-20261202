(function (root) {
const questionSets = [
  [
    { topic: "A very small plan", prompt: "What would you pack for one quiet night in a cabin?", options: [["A book I have already read", 31], ["A folding ruler", 2], ["A jar of nice olives", 12], ["A second mug", 17]] },
    { topic: "Out of office", prompt: "Which task would you happily trade a free Saturday for?", options: [["Labelling a shoebox of cables", 3], ["Walking by the water", 36], ["Making one great lunch", 31], ["Getting a plant back to life", 20]] },
    { topic: "Desk drawer", prompt: "What is the most useful surprise to find in there?", options: [["A good pen", 28], ["A postcard from 2004", 4], ["A tiny flashlight", 12], ["The right adapter", 20]] },
    { topic: "The last seat", prompt: "Which seat would you choose for a long train ride?", options: [["By the window, facing forward", 44], ["Near the quiet carriage sign", 17], ["At the end of a table", 19], ["The one beside the luggage rack", 5]] },
    { topic: "One kitchen extra", prompt: "What deserves more room in a tiny kitchen?", options: [["A wooden spoon", 30], ["A citrus juicer", 18], ["A stack of mismatched cups", 12], ["One very sharp bread knife", 5]] },
    { topic: "A slow hobby", prompt: "Which hobby could you happily learn one small step at a time?", options: [["Making paper envelopes", 4], ["Birdwatching", 28], ["Baking one reliable cake", 34], ["Mending old clothes", 15]] },
    { topic: "Rainy day", prompt: "What is the best detail of an all-day rainstorm?", options: [["No one expects you to hurry", 32], ["The tap of water on a metal roof", 21], ["Finding a café with a corner seat", 28], ["A surprisingly empty street", 8]] },
    { topic: "Good storage", prompt: "What is most worth keeping in a small labeled box?", options: [["Spare buttons", 25], ["Old transit tickets", 6], ["Two fresh batteries", 36], ["A tiny screwdriver", 12]] },
    { topic: "Small luxury", prompt: "What tiny upgrade makes an ordinary evening better?", options: [["Candlelight at dinner", 34], ["A warm towel", 18], ["Music with no lyrics", 9], ["A bowl made by hand", 5]] },
    { topic: "Early arrival", prompt: "You arrive 25 minutes early. How do you spend them?", options: [["Take the longer way around the block", 19], ["Look up the building's original use", 3], ["Order a tea and watch the room", 39], ["Write down a thought before it goes", 8]] },
    { topic: "A curious shelf", prompt: "Which object would you keep just because you like its shape?", options: [["A smooth sea stone", 22], ["A brass paperweight shaped like a pear", 2], ["A glass bottle with no label", 30], ["A little ceramic bird", 19]] },
    { topic: "Sunday market", prompt: "What is the most rewarding thing to bring home?", options: [["A paper bag of pears", 28], ["A book with a note in it", 6], ["Flowers that are almost out of season", 11], ["A tool you didn't know existed", 4]] },
    { topic: "Friendly sound", prompt: "Which sound would make the nicest household soundtrack?", options: [["A kettle just coming to boil", 38], ["A slow clock", 12], ["Pages turning in the next room", 4], ["A window latch on a windy day", 8]] },
    { topic: "A simple gift", prompt: "What would you give someone who insists they need nothing?", options: [["A favorite snack", 42], ["A list of three places to go together", 8], ["A set of colored pencils", 12], ["Something you repaired for them", 3]] }
  ],
  [
    { topic: "A tiny museum", prompt: "What would you put in a museum of everyday mysteries?", options: [["Keys with no labels", 27], ["The last page of a book", 9], ["A box full of air", 3], ["Unmatched gloves", 33]] },
    { topic: "Strange but useful", prompt: "Which tool do you wish more people carried?", options: [["A short piece of string", 3], ["A pen that works", 46], ["A coin from another country", 8], ["A paper map of their neighborhood", 12]] },
    { topic: "One impossible hour", prompt: "How would you spend an extra hour that nobody else remembers?", options: [["Hear the whole song in one room", 13], ["Look at an old house up close", 26], ["Read menus from cafés that closed", 3], ["Take a walk without checking the time", 37]] },
    { topic: "A favorite corner", prompt: "What makes a place feel like it has kept a seat for you?", options: [["A lamp with a warm shade", 21], ["Dust in a stripe of sun", 5], ["A familiar smell of bread", 32], ["The worn patch on the table", 11]] },
    { topic: "Choose a sound", prompt: "Which noise deserves its own small holiday?", options: [["The click of a deadbolt", 25], ["A paperback being shut", 4], ["Wheels on a wooden bridge", 9], ["The ice tray dropping", 17]] },
    { topic: "Make something", prompt: "What would be most fun to make with absolutely no audience?", options: [["A deliberately lopsided shelf", 4], ["A 60-second film about a spoon", 3], ["A list of excellent names for clouds", 7], ["A soup made by smell alone", 14]] },
    { topic: "Window seat", prompt: "What do you notice first in a room you have never been in?", options: [["Where the light falls at 4 pm", 16], ["How many doors are in it", 5], ["Whether chairs turn quietly", 2], ["The objects people set down", 10]] },
    { topic: "Keep one note", prompt: "What is worth writing on a sticky note to remember tomorrow?", options: [["There is fruit in the bottom drawer", 7], ["Take the other route home", 13], ["The moon will be visible at lunch", 2], ["You already sent that email", 36]] },
    { topic: "If a room could", prompt: "What small ability would you give your favorite room?", options: [["Always remember where your keys are", 31], ["Keep the afternoon light for ten minutes", 6], ["Notice when it is time to stop working", 4], ["Make every first cup taste better", 18]] },
    { topic: "The best spare", prompt: "Which backup is the most comforting to have?", options: [["An extra charger", 38], ["One more blanket", 22], ["A written copy of directions", 11], ["A second plan with no reservation", 3]] },
    { topic: "One gentle rule", prompt: "Which rule would improve every shared kitchen?", options: [["Put the mug you borrowed back clean", 30], ["Don't label food you won't finish", 7], ["Wipe one square foot before you leave", 3], ["Leave the last peach for later", 5]] },
    { topic: "Overheard", prompt: "What would be the nicest thing to overhear on a walk?", options: [["They remembered the extra napkin", 3], ["The bus is early", 17], ["We don't have to decide today", 8], ["That is the exact shade of blue", 6]] },
    { topic: "A better pocket", prompt: "What little everyday thing belongs in every jacket pocket?", options: [["A soft cloth for glasses", 18], ["A paper list of three good lunches", 2], ["A tiny packet of tea", 7], ["A smooth coin", 21]] },
    { topic: "End of the day", prompt: "What is a good final thing to do before sleep?", options: [["Set tomorrow's mug out", 18], ["Put one book back", 7], ["Remember the funniest part", 4], ["Check the sky from the window", 2]] }
  ],
  [
    { topic: "Make it ordinary", prompt: "Which job should come with a very small uniform?", options: [["Watering one plant", 5], ["Choosing the right sandwich", 13], ["Opening the curtains", 31], ["Keeping the mailbox company", 2]] },
    { topic: "Unexpected postcard", prompt: "What would be a reassuring first sentence in a postcard from the future?", options: [["You can put the blue bowl down now", 3], ["The trees on this street are taller", 8], ["You chose the long route and it was nice", 10], ["The kettle still takes its time", 21]] },
    { topic: "A safer drawer", prompt: "What belongs in a drawer reserved for oddly specific problems?", options: [["A single picture hook", 13], ["Directions to the nearest pay phone", 2], ["A button from a coat you don't own", 4], ["A birthday candle", 40]] },
    { topic: "One minute", prompt: "What is the nicest thing to do during a free minute outside?", options: [["Count boats until one turns", 4], ["Check which windows are open", 10], ["Pick up a small dropped thing", 7], ["Read the back of a bus timetable", 2]] },
    { topic: "More room", prompt: "What household thing deserves a larger version of itself?", options: [["A kitchen timer", 9], ["An entryway bench", 31], ["A place to dry one wet umbrella", 4], ["The bathroom window", 2]] },
    { topic: "A tiny ritual", prompt: "Which ritual could make an unremarkable Monday feel distinct?", options: [["Use the tall glass", 28], ["Take a different first turn", 11], ["Listen to one song facing the window", 5], ["Write tomorrow's first task on paper", 16]] },
    { topic: "Sensible souvenir", prompt: "What is the most interesting souvenir from a town you passed through?", options: [["A folded bus route", 7], ["A piece of string tied around a note", 2], ["The name of a great bakery", 40], ["A pebble shaped like a comma", 4]] },
    { topic: "A small power", prompt: "Which very small superpower would you borrow?", options: [["Know which shelf a cup belongs on", 3], ["Find an empty bench instantly", 36], ["Make a pen stop rolling away", 5], ["Pick the quiet checkout lane", 21]] },
    { topic: "In the margins", prompt: "What would you add to the margin of a city map?", options: [["Where the wind comes from", 2], ["Benches without armrests", 5], ["A good place for a lost button", 3], ["One useful shortcut", 44]] },
    { topic: "The small parade", prompt: "What would be the perfect float for a two-person parade?", options: [["A giant houseplant", 28], ["A tiny moving porch", 3], ["A stack of thank-you notes", 7], ["An extremely large sandwich", 49]] },
    { topic: "Quiet victory", prompt: "What makes the best quiet victory at home?", options: [["The drawer closes on the first try", 8], ["The right lid is exactly on top", 17], ["The lamp reaches the book", 12], ["You remember why you came into the room", 38]] },
    { topic: "Last bit", prompt: "What leftover scrap is the most satisfying to use?", options: [["The end of a pencil", 18], ["One last inch of shelf liner", 2], ["The corner of a clean napkin", 5], ["The final slice of lemon", 29]] },
    { topic: "A sign for no reason", prompt: "Which sign would make a hallway unexpectedly friendlier?", options: [["It is okay to stand here", 4], ["Further along is another window", 8], ["Your footsteps are quieter here", 2], ["This corridor also goes somewhere", 5]] },
    { topic: "Found again", prompt: "What misplaced thing feels nicest to find again?", options: [["A grocery list with one thing left", 7], ["The right word", 31], ["An old photo's date on the back", 2], ["A library receipt", 4]] }
  ]
];

const body = root.querySelector('[data-game-body]');
const bottom = root.querySelector('[data-play-bottom]');
const progress = root.querySelector('[data-progress]');
const progressBar = root.querySelector('.progress');
const roundLabel = root.querySelector('[data-round-label]');
const roundCount = root.querySelector('[data-round-count]');
const bestLabel = root.querySelector('[data-best]');
const decks = questionSets.map(deck => deck.map(question => ({
  ...question,
  options: question.options
    .map(([text, modeledShare]) => ({ text, modeledShare }))
    .sort(() => Math.random() - 0.5)
})));
const memory = 'krillion-seven-best-v1';
let rounds = [];
let roundIndex = 0;
let canChoose = false;
let bestScore = 0;

try { bestScore = Number(localStorage.getItem(memory)) || 0; } catch {}
bestLabel.textContent = bestScore ? String(bestScore) : '—';

function updateProgress(count) {
  const percentage = `${(count / 7) * 100}%`;
  progress.style.width = percentage;
  progressBar.setAttribute('aria-valuenow', String(count));
}

function setFooter(left, right) {
  bottom.innerHTML = `<span>${left}</span><span>${right}</span>`;
}

function startGame() {
  const deck = decks[Math.floor(Math.random() * decks.length)];
  rounds = deck.slice().sort(() => Math.random() - 0.5).slice(0, 7);
  roundIndex = 0;
  canChoose = false;
  updateProgress(0);
  roundLabel.textContent = 'SEVEN-ROUND SET';
  showRound();
}

function showRound() {
  const round = rounds[roundIndex];
  canChoose = true;
  roundCount.textContent = `ROUND ${String(roundIndex + 1).padStart(2, '0')} / 07`;
  updateProgress(roundIndex);
  body.innerHTML = `
    <section class="question">
      <p class="topic">${round.topic}</p>
      <h2 id="round-prompt">${round.prompt}</h2>
      <div class="options" role="group" aria-labelledby="round-prompt">
        ${round.options.map((option, index) => `
          <button type="button" class="option" data-option="${index}">
            <span>${option.text}</span><span class="share" aria-hidden="true">PICK ↗</span>
          </button>`).join('')}
      </div>
      <div class="reveal" data-reveal aria-live="polite">Choose your answer to see your modeled rarity points.</div>
      <div class="round-navigation" data-round-navigation></div>
    </section>
  `;
  setFooter('One pick per round.', 'Sample model · no live votes');
  body.querySelectorAll('[data-option]').forEach(button => {
    button.addEventListener('click', () => chooseAnswer(Number(button.dataset.option)));
  });
}

function chooseAnswer(choiceIndex) {
  if (!canChoose) return;
  canChoose = false;
  const round = rounds[roundIndex];
  const chosen = round.options[choiceIndex];
  const score = Math.max(0, 100 - chosen.modeledShare);
  round.choice = chosen.text;
  round.share = chosen.modeledShare;
  round.score = score;
  body.querySelectorAll('[data-option]').forEach((button, index) => {
    button.disabled = true;
    if (index === choiceIndex) button.classList.add('picked');
    const option = round.options[index];
    button.querySelector('.share').textContent = `${option.modeledShare}% model`;
  });
  body.querySelector('[data-reveal]').innerHTML = `<span>Your modeled pick share: <strong>${chosen.modeledShare}%</strong> · Rarity points <strong class="earned">+${score}</strong></span>`;
  body.querySelector('[data-round-navigation]').innerHTML = `<button type="button" class="next-button">${roundIndex === 6 ? 'See my seven rounds' : 'Next question'} <span aria-hidden="true">→</span></button>`;
  body.querySelector('.next-button').addEventListener('click', advance);
  updateProgress(roundIndex + 1);
  setFooter('Lowest modeled pick share wins.', 'Sample model · no player votes');
}

function advance() {
  roundIndex += 1;
  if (roundIndex < 7) {
    showRound();
  } else {
    showResults();
  }
}

function showResults() {
  const score = rounds.reduce((total, round) => total + round.score, 0);
  if (score > bestScore) {
    bestScore = score;
    bestLabel.textContent = String(bestScore);
    try { localStorage.setItem(memory, String(bestScore)); } catch {}
  }
  roundCount.textContent = 'SET COMPLETE';
  roundLabel.textContent = 'YOUR SEVEN PICKS';
  updateProgress(7);
  body.innerHTML = `
    <section class="results" aria-label="Game results">
      <p class="results-eyebrow">SEVEN QUESTIONS. YOUR READ.</p>
      <h2>Your seven picks.</h2>
      <p class="results-caption">Your score adds up the modeled rarity points from seven answers. It describes this sample game set, not your place against other players.</p>
      <div class="score-wrap"><strong class="score">${score}</strong><span class="score-unit">/ 700 SAMPLE POINTS</span></div>
      <div class="review" aria-label="Your answers">
        ${rounds.map((round, index) => `
          <div class="review-row">
            <span class="review-index">${String(index + 1).padStart(2, '0')}</span>
            <span class="review-choice">${round.choice} · ${round.share}% modeled share</span>
            <strong class="review-points">+${round.score}</strong>
          </div>`).join('')}
      </div>
      <button type="button" class="primary-button" data-replay>Play another seven <span aria-hidden="true">↗</span></button>
    </section>
  `;
  body.querySelector('[data-replay]').addEventListener('click', startGame);
  setFooter('Best score stays on this device.', 'Pick a new set');
}

root.querySelector('[data-start]').addEventListener('click', startGame);

})(document.querySelector('[data-gf-tool]'));
