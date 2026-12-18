const test = require('node:test');
const assert = require('node:assert/strict');
const { checkClaims } = require('./checker');
const { referencePolicy, examples } = require('./examples');

for (const { name, answer, expected } of examples) {
  test(name, () => {
    const results = checkClaims(referencePolicy, answer);
    assert.deepEqual(results.map(r => r.verdict), expected);
    for (const result of results) {
      for (const quote of result.evidence) assert.ok(referencePolicy.includes(quote));
    }
  });
}

test('a changed amount points to the original price without endorsing it', () => {
  const [result] = checkClaims('Delivery costs $4.50.', 'Delivery costs $4.05.');
  assert.equal(result.verdict, 'unsupported');
  assert.deepEqual(result.evidence, ['Delivery costs $4.50.']);
  assert.match(result.reason, /number/);
});

test('dropping a condition can broaden a promise', () => {
  const [result] = checkClaims('Shipping is free if you spend $50.', 'Shipping is free.');
  assert.equal(result.verdict, 'unsupported');
  assert.deepEqual(result.evidence, ['Shipping is free if you spend $50.']);
  assert.match(result.reason, /condition/);
});

test('a letter in a product name can look like an article', () => {
  const [result] = checkClaims('Plan A includes breakfast.', 'Plan includes breakfast.');
  assert.equal(result.verdict, 'unsupported');
});

test('does not mix up the actor and the recipient', () => {
  const [result] = checkClaims('The buyer pays the seller.', 'The seller pays the buyer.');
  assert.equal(result.verdict, 'unsupported');
});

test('keeps a noun pair intact and separates three claims in order', () => {
  const answer = 'Shipping and handling are free, but pickup is slow and tracking is extra.';
  assert.deepEqual(checkClaims('', answer).map(r => r.claim), [
    'Shipping and handling are free', 'pickup is slow', 'tracking is extra.'
  ]);
});

test('negation works in either direction, including contractions', () => {
  const [result] = checkClaims('Returns are allowed.', "Returns aren't allowed.");
  assert.equal(result.verdict, 'contradicted');
  assert.deepEqual(result.evidence, ['Returns are allowed.']);
});

test('conflicting rules are flagged even when one matches exactly', () => {
  const [result] = checkClaims('Pickup is free. Pickup is not free.', 'Pickup is free.');
  assert.equal(result.verdict, 'unsupported');
  assert.equal(result.evidence.length, 2);
});

test('no answer produces no claims, and no policy cannot support a claim', () => {
  assert.deepEqual(checkClaims('Returns are free.', '  '), []);
  assert.equal(checkClaims('', 'Returns are free.')[0].verdict, 'unsupported');
});
