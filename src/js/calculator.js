// "Pääsisinkö läpi?" on /teoriakoe/kysymykset/ and /teoriakoe/: shows the
// result of each part of the theory test while the visitor types. Nothing is
// stored or sent.
(() => {
  const root = document.querySelector('[data-calc]');
  if (!root) return;
  const inputs = [...root.querySelectorAll('input[data-min]')];
  const total = root.querySelector('[data-calc-total]');
  const COUNT = ['', 'yksi osio', 'kaksi osiota', 'kaikki kolme osiota'];

  const update = () => {
    let done = 0;
    let failed = 0;
    for (const input of inputs) {
      const out = root.querySelector(`output[for="${input.id}"]`);
      const row = input.closest('.calc-row');
      const max = Number(input.max);
      const min = Number(input.dataset.min);
      const raw = input.value.trim();
      row.dataset.state = '';
      if (raw === '') {
        out.textContent = '';
        continue;
      }
      const correct = Number(raw);
      if (!Number.isInteger(correct) || correct < 0 || correct > max) {
        out.textContent = `Kirjoita luku väliltä 0–${max}.`;
        row.dataset.state = 'error';
        continue;
      }
      done++;
      if (correct >= min) {
        out.textContent = `Hyväksytty. Virheitä ${max - correct}, sallittu enintään ${max - min}.`;
        row.dataset.state = 'pass';
      } else {
        out.textContent = `Hylätty. Oikeita vastauksia tarvitaan vähintään ${min}, eli ${min - correct} lisää.`;
        row.dataset.state = 'fail';
        failed++;
      }
    }
    if (done < inputs.length) {
      total.textContent = done === 0
        ? 'Kirjoita jokaiseen osioon, montako oikeaa vastausta sait.'
        : 'Täytä kaikki kolme osiota, niin näet koko kokeen tuloksen.';
    } else if (failed === 0) {
      total.textContent = 'Koko koe olisi hyväksytty: jokainen osio ylittää rajansa.';
    } else {
      const verb = failed === inputs.length ? 'jäivät' : 'jäi';
      total.textContent = `Koe hylättäisiin, koska ${COUNT[failed]} ${verb} alle rajan. Jokaisen osion on mentävä läpi erikseen.`;
    }
  };

  root.addEventListener('input', update);
  update();
})();
