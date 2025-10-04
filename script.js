// Naive Bayes Spam Classifier
// Compute probability of each word given Spam or Ham using Laplace Smoothing
// P(word | Spam) = (Count(word in Spam) + 1) / (Total words in Spam + V)
// P(word | Ham) = (Count(word in Ham) + 1) / (Total words in Ham + V)
// V = vocabulary size

const spamMessages = [
  "Win a free prize now!",
  "Congratulations, you won a lottery!",
  "Get cash bonus offer",
  "Earn money fast",
  "Limited time deal, act now!",
  "Exclusive offer just for you!",
  "You have been selected for a free gift!",
  "Claim your reward instantly!",
  "Lowest price guaranteed, buy now!",
  "Urgent: update your account information",
  "Get rich quick with this simple trick",
  "Your account has been compromised, click here",
  "You are a lucky winner!",
  "Special promotion: save big today",
  "Act now to receive your bonus",
  "This is not a scam, claim your prize"
];
const hamMessages = [
  "Meeting at 10 AM tomorrow",
  "Project update required by Friday",
  "Lunch with team next week",
  "Please review the attached document",
  "Let's catch up soon",
  "Can you send me the report?",
  "Reminder: doctor's appointment on Monday",
  "Family dinner plans for Sunday",
  "Your subscription renewal is confirmed",
  "Thank you for your feedback",
  "Invoice for last month's services attached",
  "Team outing scheduled for next month",
  "Please find the minutes of the meeting attached",
  "Looking forward to our collaboration",
  "Let me know if you have any questions"
];

function buildVocabulary(messages1, messages2) {
  const vocabSet = new Set();
  [...messages1, ...messages2].forEach(msg => {
    msg.toLowerCase().split(/\W+/).forEach(word => {
      if(word) vocabSet.add(word);
    });
  });
  return Array.from(vocabSet);
}
const vocabulary = buildVocabulary(spamMessages, hamMessages);

function countWords(messages) {
  let wordCounts = {};
  let total = 0;
  messages.forEach(msg => {
    msg.toLowerCase().split(/\W+/).forEach(word => {
      if(word) {
        wordCounts[word] = (wordCounts[word] || 0) + 1;
        total++;
      }
    });
  });
  return { wordCounts, total };
}
const spamStats = countWords(spamMessages);
const hamStats = countWords(hamMessages);

function calculateWordProbability(word, wordCounts, totalWords, vocabSize) {
  return ( (wordCounts[word] || 0) + 1 ) / (totalWords + vocabSize);
}

// Levenshtein distance for average spell correction
function levenshtein(a, b) {
  const matrix = Array(a.length + 1).fill(null).map(() => Array(b.length + 1).fill(null));
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

// Find closest word in vocabulary (distance <= 2)
function correctWord(word, vocab) {
  if (vocab.includes(word)) return word;
  let minDist = 3;
  let best = word;k
  for (let v of vocab) {
    let dist = levenshtein(word, v);
    if (dist < minDist) {
      minDist = dist;
      best = v;
      if (dist === 1) break;
    }
  }
  return minDist <= 2 ? best : word;
}

function getSpamProbability(email) {
  let words = email.toLowerCase().split(/\W+/).filter(Boolean);
  let spamProb = 1;
  const V = vocabulary.length;
  words.forEach(word => {
    let corrected = correctWord(word, vocabulary);
    spamProb *= calculateWordProbability(corrected, spamStats.wordCounts, spamStats.total, V);
  });
  return spamProb;
}
function getHamProbability(email) {
  let words = email.toLowerCase().split(/\W+/).filter(Boolean);
  let hamProb = 1;
  const V = vocabulary.length;
  words.forEach(word => {
    let corrected = correctWord(word, vocabulary);
    hamProb *= calculateWordProbability(corrected, hamStats.wordCounts, hamStats.total, V);
  });
  return hamProb;
}

function classifyEmail() {
  let email = document.getElementById("email-input").value.toLowerCase();
  let spamProb = getSpamProbability(email);
  let hamProb = getHamProbability(email);
  let resultBox = document.getElementById("result");
  let resultText = "";
  if(spamProb > hamProb) {
    resultText = `Spam Email\nSpam Probability: ${spamProb.toExponential(2)}\nHam Probability: ${hamProb.toExponential(2)}`;
    resultBox.className = "result-box result-spam";
  } else {
    resultText = `Needed Email / Normal Email (Ham)\nSpam Probability: ${spamProb.toExponential(2)}\nHam Probability: ${hamProb.toExponential(2)}`;
    resultBox.className = "result-box result-ham";
  }
  resultBox.innerText = resultText;
  resultBox.style.display = 'block';
}

document.getElementById('check-btn').addEventListener('click', classifyEmail);