const { checkClaims } = require('./checker');
const { referencePolicy, examples } = require('./examples');

const args = process.argv.slice(2);
if (args.length === 0) {
  console.log('Reference policy\n' + referencePolicy);
  for (const { name, answer } of examples) {
    console.log('\n' + name);
    for (const result of checkClaims(referencePolicy, answer)) {
      console.log('  [' + result.verdict + '] ' + result.claim);
      console.log('    ' + result.reason);
      for (const quote of result.evidence) console.log('    > ' + quote);
    }
  }
} else if (args.length === 2) {
  console.log(JSON.stringify(checkClaims(args[0], args[1]), null, 2));
} else {
  console.error('Usage: node cli.js ["reference text" "answer text"]');
  process.exitCode = 1;
}
