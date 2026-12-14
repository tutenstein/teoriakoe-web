// Minitesti at the end of a traffic rule article (templates/page.js): pick an
// answer and see at once whether it was right, with the reason and its section
// of the law. Runs in the browser; answers are not stored or sent anywhere.
// Without JavaScript the buttons stay disabled and each question has a
// "Näytä vastaus" box instead.
(() => {
  const fill = (text, values) => text.replace(/%(\w)/g, (all, key) => (key in values ? values[key] : all));

  for (const root of document.querySelectorAll('[data-minitest]')) {
    const text = root.dataset;
    const questions = [...root.querySelectorAll('.mt-q')];
    const count = root.querySelector('[data-count]');
    const score = root.querySelector('[data-score]');
    const reset = root.querySelector('[data-reset]');
    const answers = new Map();

    const update = () => {
      const right = [...answers.values()].filter(Boolean).length;
      count.textContent = fill(text.progress, { a: answers.size, n: questions.length });
      score.textContent = answers.size < questions.length ? text.pending : fill(text.result, { c: right, n: questions.length });
      reset.hidden = answers.size === 0;
    };

    for (const question of questions) {
      const options = [...question.querySelectorAll('.option')];
      const feedback = question.querySelector('.mt-feedback');
      const answer = question.querySelector('.mt-answer');
      const reason = question.querySelector('[data-explain]');
      const correct = options.find((o) => o.hasAttribute('data-correct'));
      for (const option of options) {
        option.disabled = false;
        // Answered options keep focus (aria-disabled), so keyboard users stay
        // where they were while the result is read out.
        option.addEventListener('click', () => {
          if (answers.has(question)) return;
          const ok = option === correct;
          answers.set(question, ok);
          for (const o of options) o.setAttribute('aria-disabled', 'true');
          correct.classList.add('correct');
          if (!ok) option.classList.add('wrong');
          const label = document.createElement('strong');
          label.textContent = ok ? text.right : fill(text.wrong, { k: correct.querySelector('.option-key').textContent });
          const p = document.createElement('p');
          p.className = `feedback ${ok ? 'ok' : 'no'}`;
          p.append(label, ' ', ...[...reason.childNodes].map((node) => node.cloneNode(true)));
          feedback.replaceChildren(p);
          answer.hidden = true;
          update();
        });
      }
    }

    reset.addEventListener('click', () => {
      answers.clear();
      for (const question of questions) {
        for (const o of question.querySelectorAll('.option')) {
          o.classList.remove('correct', 'wrong');
          o.removeAttribute('aria-disabled');
        }
        question.querySelector('.mt-feedback').replaceChildren();
        question.querySelector('.mt-answer').hidden = false;
      }
      update();
      root.querySelector('h2').focus();
    });

    update();
    score.setAttribute('aria-live', 'polite');
  }
})();
