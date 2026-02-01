const fs = require('fs');
const path = require('path');

const wordsPath = path.join(
  __dirname,
  'node_modules',
  'an-array-of-english-words',
  'index.json',
);

const words = JSON.parse(fs.readFileSync(wordsPath, 'utf8'));

const fiveLetterWords = words.filter((word) => word.length === 5);

fs.writeFileSync(
  path.join(__dirname, 'src', 'five-letter-words.json'),
  JSON.stringify(fiveLetterWords, null, 2),
);

console.log(`✅ Created ${fiveLetterWords.length} five-letter words`);
