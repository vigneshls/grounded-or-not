// A short statement is our unit of evidence. Split coordinated clauses only
// when each side has a likely verb, so "shipping and handling" stays together.
const verb = /\b(?:am|are|is|was|were|can|cannot|may|must|will|do|does|takes?|costs?|offers?|ships?|accepts?|requires?)(?:n['’]t)?\b/i;
const condition = /\b(?:if|unless|when|provided)\b/i;

function statements(text) {
  const result = [];
  for (const raw of text.split(/[\n;]+|(?<=[.!?])\s+/)) {
    const line = raw.trim().replace(/^[-*•]\s+/, '');
    if (!/[\p{L}\d]/u.test(line)) continue;
    // A condition might apply to both clauses. Keep them together.
    if (condition.test(line)) {
      result.push(line);
      continue;
    }
    let start = 0;
    for (const join of line.matchAll(/,?\s+(?:and|but|yet)\s+/gi)) {
      const left = line.slice(start, join.index).trim();
      const next = join.index + join[0].length;
      if (verb.test(left) && verb.test(line.slice(next))) {
        result.push(left);
        start = next;
      }
    }
    result.push(line.slice(start));
  }
  return result;
}

function normalize(text) {
  const clean = text.normalize('NFKC').toLowerCase()
    .replace(/’/g, "'")
    .replace(/\b(can't|cannot)\b/g, 'can not')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/n't\b/g, ' not')
    .replace(/\byou may\b/g, 'you can')
    .replace(/\b(is|are) needed\b/g, '$1 required')
    .replace(/[.!?]+$/, '');

  // Keep word order, amounts, units and symbols such as $ and %.
  return (clean.match(/\d+(?:[.,]\d+)*|\p{L}+|[^\s]/gu) || []).join(' ');
}

function withoutNot(words) {
  return words.replace(/\bnot (?!only\b)/, '');
}

function maskNumbers(words) {
  return words.replace(/\d+(?:[.,]\d+)*/g, '<number>');
}

function compare(claim, policy) {
  const words = normalize(claim);
  const exact = policy.find(rule => rule.words === words);
  const opposite = policy.find(rule => words !== rule.words &&
    (withoutNot(words) === rule.words || withoutNot(rule.words) === words));

  if (exact && opposite) {
    return { claim, verdict: 'unsupported', reason: 'The policy contains conflicting statements.',
      evidence: [exact.text, opposite.text] };
  }
  if (exact) {
    return { claim, verdict: 'supported', reason: 'The wording matches after normalization.',
      evidence: [exact.text] };
  }
  if (opposite) {
    return { claim, verdict: 'contradicted', reason: 'The claim reverses a negation.',
      evidence: [opposite.text] };
  }

  // A different number warrants review. Some bounds can be compatible.
  const masked = maskNumbers(words);
  const related = policy.find(rule => maskNumbers(rule.words) === masked);
  if (related) {
    return { claim, verdict: 'unsupported', reason: 'The number differs from the policy.',
      evidence: [related.text] };
  }
  // Catch an omitted trailing condition, e.g. "Shipping is free if ...".
  const conditional = policy.find(rule => rule.words.split(condition, 1)[0].trim() === words);
  if (conditional) {
    return { claim, verdict: 'unsupported', reason: 'The policy adds a condition to this claim.',
      evidence: [conditional.text] };
  }
  return { claim, verdict: 'unsupported', reason: 'No matching policy statement found.', evidence: [] };
}

function checkClaims(reference, answer) {
  const policy = statements(reference).map(text => ({ text, words: normalize(text) }));
  return statements(answer).map(claim => compare(claim, policy));
}

// The browser demo loads this same file as a classic script.
if (typeof module !== 'undefined') module.exports = { checkClaims };
