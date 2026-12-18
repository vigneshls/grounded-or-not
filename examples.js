const referencePolicy = [
  'You may return unopened items within 30 days of delivery.',
  'A receipt is required for returns.',
  'Refunds take 5 business days.',
  'Gift cards are not refundable.'
].join('\n');

const examples = [
  {
    name: 'Supported',
    answer: 'A receipt is needed for returns. Refunds take 5 business days.',
    expected: ['supported', 'supported']
  },
  {
    name: 'Unsupported',
    answer: 'We email a prepaid shipping label for every return.',
    expected: ['unsupported']
  },
  {
    name: 'Mixed',
    answer: 'You can return unopened items within 30 days of delivery, and return shipping is free. Refunds take 2 business days.',
    expected: ['supported', 'unsupported', 'unsupported']
  },
  {
    name: 'Contradiction',
    answer: 'Gift cards are refundable.',
    expected: ['contradicted']
  },
  {
    name: 'Off topic',
    answer: 'Our store opens at 9 am on Sundays.',
    expected: ['unsupported']
  }
];

if (typeof module !== 'undefined') module.exports = { referencePolicy, examples };
