const form = document.querySelector('form');
const policy = document.querySelector('#reference');
const answer = document.querySelector('#answer');
const choices = document.querySelector('#examples');
const results = document.querySelector('#results');
const count = document.querySelector('#count');

function element(tag, text, className = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = className;
  return el;
}

function check() {
  const claims = checkClaims(policy.value, answer.value);
  const supported = claims.filter(r => r.verdict === 'supported').length;
  count.textContent = claims.length ? supported + ' of ' + claims.length + ' supported' : '';
  results.replaceChildren();
  if (!claims.length) results.textContent = 'Enter an answer with at least one claim.';

  for (const { claim, verdict, reason, evidence } of claims) {
    const row = document.createElement('article');
    row.append(element('span', verdict, verdict), element('p', claim));
    if (verdict !== 'supported') row.append(element('small', reason));
    for (const quote of evidence) row.append(element('blockquote', quote));
    results.append(row);
  }
}

function selectExample(button) {
  for (const item of choices.querySelectorAll('button')) {
    item.setAttribute('aria-pressed', item === button);
  }
}

for (const sample of examples) {
  const button = element('button', sample.name);
  button.setAttribute('aria-pressed', 'false');
  button.onclick = () => {
    policy.value = referencePolicy;
    answer.value = sample.answer;
    selectExample(button);
    check();
  };
  choices.append(button);
  if (sample.name === 'Mixed') button.click();
}

function invalidate() {
  selectExample(null);
  count.textContent = '';
  results.textContent = 'Select “Check claims” to review your text.';
}

form.oninput = form.onreset = invalidate;
form.onsubmit = event => {
  event.preventDefault();
  check();
};
