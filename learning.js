// The static example and chart download also work without these controls.
(function () {
  // ===== ARMENIAN ALPHABET DATA =====
  const armenianAlphabet = [
    { letter: 'Ա', latin: 'A', name: 'Ayb', sound: 'ah', example: 'Arev — Sun' },
    { letter: 'Բ', latin: 'B', name: 'Ben', sound: 'b', example: 'Barev — Hello' },
    { letter: 'Գ', latin: 'G', name: 'Gim', sound: 'g', example: 'Girq — Book' },
    { letter: 'Դ', latin: 'D', name: 'Da', sound: 'd', example: 'Dprotsq — School' },
    { letter: 'Ե', latin: 'E', name: 'Yech', sound: 'ye/e', example: 'Yerazanq — Dream' },
    { letter: 'Զ', latin: 'Z', name: 'Za', sound: 'z', example: 'Zang — Bell' },
    { letter: 'Է', latin: 'E', name: 'E', sound: 'eh', example: 'Ejh — Page' },
    { letter: 'Ը', latin: 'Y', name: 'Ut', sound: 'uh', example: 'Unker — Friend' },
    { letter: 'Թ', latin: 'T\'', name: 'T\'o', sound: 'th', example: 'T\'itr — Butterfly' },
    { letter: 'Ժ', latin: 'Zh', name: 'Zhe', sound: 'zh', example: 'Zhamanak — Time' },
    { letter: 'Ի', latin: 'I', name: 'Ini', sound: 'ee', example: 'Inchpes — How' },
    { letter: 'Լ', latin: 'L', name: 'Liwn', sound: 'l', example: 'Loys — Light' },
    { letter: 'Խ', latin: 'Kh', name: 'Khe', sound: 'kh', example: 'Khnjor — Apple' },
    { letter: 'Ծ', latin: 'Ts', name: 'Tsa', sound: 'ts', example: 'Tsaghik — Flower' },
    { letter: 'Կ', latin: 'K', name: 'Ken', sound: 'k', example: 'Katu — Cat' },
    { letter: 'Հ', latin: 'H', name: 'Ho', sound: 'h', example: 'Hayeren — Armenian' },
    { letter: 'Ձ', latin: 'Dz', name: 'Dza', sound: 'dz', example: 'Dzuk — Fish' },
    { letter: 'Ղ', latin: 'Gh', name: 'Ghat', sound: 'gh', example: 'Ghekavar — Leader' },
    { letter: 'Ճ', latin: 'Tch', name: 'Tche', sound: 'tch', example: 'Chanapar — Path' },
    { letter: 'Մ', latin: 'M', name: 'Men', sound: 'm', example: 'Mayr — Mother' },
    { letter: 'Յ', latin: 'Y', name: 'Yi', sound: 'y', example: 'Yot — Seven' },
    { letter: 'Ն', latin: 'N', name: 'Now', sound: 'n', example: 'Nkar — Picture' },
    { letter: 'Շ', latin: 'Sh', name: 'Sha', sound: 'sh', example: 'Shun — Dog' },
    { letter: 'Ո', latin: 'Vo', name: 'Vo', sound: 'vo/o', example: 'Vordi — Son' },
    { letter: 'Չ', latin: 'Ch', name: 'Cha', sound: 'ch', example: 'Chors — Four' },
    { letter: 'Պ', latin: 'P', name: 'Pe', sound: 'p', example: 'Papa — Grandpa' },
    { letter: 'Ջ', latin: 'J', name: 'Jhe', sound: 'j', example: 'Jur — Water' },
    { letter: 'Ռ', latin: 'Rr', name: 'Rra', sound: 'rr', example: 'Radio — Radio' },
    { letter: 'Ս', latin: 'S', name: 'Se', sound: 's', example: 'Ser — Love' },
    { letter: 'Վ', latin: 'V', name: 'Vev', sound: 'v', example: 'Vard — Rose' },
    { letter: 'Տ', latin: 'T', name: 'Tiwn', sound: 't', example: 'Tun — House' },
    { letter: 'Ր', latin: 'R', name: 'Re', sound: 'r', example: 'Rope — Minute' },
    { letter: 'Ց', latin: 'Ts', name: 'Tso', sound: 'ts', example: 'Tsov — Sea' },
    { letter: 'Ւ', latin: 'W', name: 'Hiwn', sound: 'v/w', example: 'Part of OU sound' },
    { letter: 'Փ', latin: 'P\'', name: 'P\'iwr', sound: 'ph', example: 'P\'oqrik — Little' },
    { letter: 'Ք', latin: 'K\'', name: 'K\'e', sound: 'kh', example: 'K\'aghaq — City' },
    { letter: 'Օ', latin: 'O', name: 'O', sound: 'o', example: 'Or — Day' },
    { letter: 'Ֆ', latin: 'F', name: 'Fe', sound: 'f', example: 'Futbol — Football' },
    { letter: 'ՈՒ', latin: 'U', name: 'U', sound: 'oo', example: 'Usanel — Learn' },
  ];

  const grid = document.getElementById('alphabetGrid');
  const sheet = document.querySelector('.letter-sheet');
  const upper = document.getElementById('bigLetter');
  const lower = document.getElementById('smallLetter');
  const sound = document.getElementById('letterPronunciation');
  const example = document.getElementById('letterExample');
  let selected = armenianAlphabet.findIndex(item => item.letter === upper.textContent);

  function selectLetter(index) {
    grid.children[selected].setAttribute('aria-pressed', 'false');
    selected = (index + armenianAlphabet.length) % armenianAlphabet.length;
    grid.children[selected].setAttribute('aria-pressed', 'true');

    const item = armenianAlphabet[selected];
    upper.textContent = item.letter;
    lower.textContent = item.letter.toLowerCase();
    sound.textContent = item.name + ' · sounds like “' + item.sound + '”';
    example.textContent = item.example;
    sheet.classList.toggle('is-digraph', item.letter.length > 1);
  }

  armenianAlphabet.forEach(function (item, index) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'letter-card';
    card.setAttribute('aria-pressed', String(index === selected));

    const letter = document.createElement('span');
    letter.className = item.letter.length > 1 ? 'armenian multi' : 'armenian';
    letter.lang = 'hy';
    letter.textContent = item.letter;
    const latin = document.createElement('span');
    latin.className = 'latin';
    latin.textContent = item.latin;
    const name = document.createElement('span');
    name.className = 'visually-hidden';
    name.textContent = item.name;
    card.append(letter, latin, name);

    card.addEventListener('click', function (event) {
      selectLetter(index);
      // Keyboard users can continue across the grid without a scroll jump.
      if (event.detail && (event.pointerType === 'touch' || window.innerWidth <= 968)) {
        sheet.scrollIntoView({ block: 'nearest' });
      }
    });
    card.addEventListener('keydown', function (event) {
      const destinations = {
        ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: armenianAlphabet.length - 1
      };
      if (!Object.hasOwn(destinations, event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      selectLetter(destinations[event.key]);
      grid.children[selected].focus();
    });
    grid.appendChild(card);
  });

  document.getElementById('previousLetter').addEventListener('click', () => selectLetter(selected - 1));
  document.getElementById('nextLetter').addEventListener('click', () => selectLetter(selected + 1));
  document.querySelector('.letter-steps').hidden = false;

  // ----- FIVE-LETTER MATCHING -----
  const modes = document.querySelector('.learning-modes');
  const explore = document.getElementById('explorePanel');
  const practice = document.getElementById('practicePanel');
  const question = document.getElementById('practiceQuestion');
  const complete = document.getElementById('practiceComplete');
  const progress = document.getElementById('practiceProgress');
  const prompt = document.getElementById('practiceLetter');
  const choices = document.getElementById('practiceChoices');
  const feedback = document.getElementById('practiceFeedback');
  const next = document.getElementById('practiceNext');
  const pairs = document.getElementById('practicePairs');
  const roundSize = 5;
  let round;
  let position;

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function otherLetters(item, count) {
    return shuffle(armenianAlphabet.filter(other => other !== item)).slice(0, count);
  }

  function showQuestion() {
    const item = round[position];
    progress.textContent = 'Letter ' + (position + 1) + ' of ' + round.length;
    prompt.textContent = item.letter;
    feedback.textContent = '';
    next.hidden = true;
    choices.replaceChildren();
    for (const option of shuffle([item, ...otherLetters(item, 2)])) {
      const button = document.createElement('button');
      button.type = 'button';
      button.lang = 'hy';
      button.textContent = option.letter.toLowerCase();
      button.addEventListener('click', function () {
        if (!next.hidden) return;
        // Compare the whole Armenian pair. Latin hints can repeat.
        if (option !== item) {
          button.classList.add('is-retry');
          const hint = document.createElement('span');
          hint.lang = 'hy';
          hint.textContent = item.letter.toLowerCase();
          feedback.replaceChildren('Try again. Look for ', hint, '.');
          return;
        }

        button.classList.add('is-match');
        for (const choice of choices.children) {
          choice.setAttribute('aria-disabled', 'true');
          choice.tabIndex = -1;
        }
        feedback.textContent = 'You found ' + item.name + '! ' + item.example;
        next.textContent = position === round.length - 1 ? 'Finish' : 'Next letter';
        next.hidden = false;
        practice.scrollIntoView({ block: 'nearest' });
      });
      choices.appendChild(button);
    }
    question.querySelector('h3').focus({ preventScroll: true });
    practice.scrollIntoView({ block: 'nearest' });
  }

  function startRound() {
    const first = armenianAlphabet[selected];
    round = [first, ...otherLetters(first, roundSize - 1)];
    position = 0;
    complete.hidden = true;
    question.hidden = false;
    showQuestion();
  }

  next.addEventListener('click', function () {
    position++;
    if (position < round.length) {
      showQuestion();
      return;
    }
    question.hidden = true;
    pairs.replaceChildren();
    for (const item of round) {
      const pair = document.createElement('li');
      pair.textContent = item.letter + ' ' + item.letter.toLowerCase();
      pairs.appendChild(pair);
    }
    complete.hidden = false;
    complete.querySelector('h3').focus();
  });

  document.getElementById('practiceAgain').addEventListener('click', startRound);
  const modeButtons = modes.querySelectorAll('button');
  modeButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      if (button.getAttribute('aria-pressed') === 'true') return;
      const practicing = button.getAttribute('aria-controls') === practice.id;
      modeButtons.forEach(mode => mode.setAttribute('aria-pressed', String(mode === button)));
      explore.hidden = practicing;
      practice.hidden = !practicing;
      if (practicing) startRound();
    });
  });
  modes.hidden = false;
  document.querySelector('.alphabet-prompt').hidden = false;
})();
