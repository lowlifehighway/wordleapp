import { useState, useEffect, useCallback } from 'react';
import validWords from './five-letter-words.json';

const WORD_LENGTH = 5;
const MAX_GUESSES = 6;
const words = ['count', 'dream'];
const isPublic = true;

const WordleGame = () => {
  const [even, setEven] = useState(true);
  const [targetWord, setTargetWord] = useState(() => {
    const word = isPublic
      ? validWords[Math.floor(Math.random() * validWords.length)].toUpperCase()
      : words[even ? 0 : 1].toUpperCase();
    setEven(!even);
    return word.toUpperCase();
  });
  const [guesses, setGuesses] = useState(Array(MAX_GUESSES).fill(''));
  const [currentGuess, setCurrentGuess] = useState('');
  const [currentRow, setCurrentRow] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [letterStates, setLetterStates] = useState({});
  const [shake, setShake] = useState(false);
  const [invalidWord, setInvalidWord] = useState(false);

  const getLetterState = (guess, index, target) => {
    const letter = guess[index];
    if (target[index] === letter) return 'correct';
    if (target.includes(letter)) return 'present';
    return 'absent';
  };

  const handleSubmit = useCallback(() => {
    if (currentGuess.length !== WORD_LENGTH) {
      setShake(true);
      setInvalidWord(true);
      setTimeout(() => {
        setShake(false);
        setInvalidWord(false);
      }, 500);
      return;
    }

    // Check if the word is valid
    if (!validWords.find((word) => word === currentGuess.toLowerCase())) {
      setShake(true);
      setInvalidWord(true);
      setTimeout(() => {
        setShake(false);
        setInvalidWord(false);
      }, 500);
      return;
    }

    const newGuesses = [...guesses];
    newGuesses[currentRow] = currentGuess;
    setGuesses(newGuesses);

    // Update letter states
    const newLetterStates = { ...letterStates };
    for (let i = 0; i < WORD_LENGTH; i++) {
      const letter = currentGuess[i];
      const state = getLetterState(currentGuess, i, targetWord);

      // Only update if current state is worse than new state
      if (
        !newLetterStates[letter] ||
        state === 'correct' ||
        (state === 'present' && newLetterStates[letter] !== 'correct')
      ) {
        newLetterStates[letter] = state;
      }
    }
    setLetterStates(newLetterStates);

    if (currentGuess === targetWord) {
      setWon(true);
      setGameOver(true);
    } else if (currentRow === MAX_GUESSES - 1) {
      setGameOver(true);
    } else {
      setCurrentRow(currentRow + 1);
      setCurrentGuess('');
    }
  }, [currentGuess, currentRow, guesses, letterStates, targetWord]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameOver) return;

      if (e.key === 'Enter') {
        handleSubmit();
      } else if (e.key === 'Backspace') {
        setCurrentGuess((prev) => prev.slice(0, -1));
      } else if (
        /^[a-zA-Z]$/.test(e.key) &&
        currentGuess.length < WORD_LENGTH
      ) {
        setCurrentGuess((prev) => prev + e.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentGuess, gameOver, handleSubmit]);

  const getCellClass = (rowIndex, cellIndex) => {
    if (rowIndex > currentRow) return 'bg-white border-2 border-gray-300';
    if (rowIndex === currentRow && !gameOver) {
      return cellIndex < currentGuess.length
        ? 'bg-white border-2 border-gray-400 animate-pulse'
        : 'bg-white border-2 border-gray-300';
    }

    const guess = guesses[rowIndex];
    if (!guess) return 'bg-white border-2 border-gray-300';

    const state = getLetterState(guess, cellIndex, targetWord);
    if (state === 'correct')
      return 'bg-green-500 border-2 border-green-600 text-white';
    if (state === 'present')
      return 'bg-yellow-500 border-2 border-yellow-600 text-white';
    return 'bg-gray-400 border-2 border-gray-500 text-white';
  };

  const getKeyClass = (letter) => {
    const state = letterStates[letter];
    if (state === 'correct') return 'bg-green-500 text-white border-green-600';
    if (state === 'present')
      return 'bg-yellow-500 text-white border-yellow-600';
    if (state === 'absent') return 'bg-gray-400 text-white border-gray-500';
    return 'bg-gray-200 text-gray-800 border-gray-300 hover:bg-gray-300';
  };

  const handleKeyClick = (key) => {
    if (gameOver) return;

    if (key === 'ENTER') {
      handleSubmit();
    } else if (key === '←') {
      setCurrentGuess((prev) => prev.slice(0, -1));
    } else if (currentGuess.length < WORD_LENGTH) {
      setCurrentGuess((prev) => prev + key);
    }
  };

  const resetGame = () => {
    const word = isPublic
      ? validWords[Math.floor(Math.random() * validWords.length)].toUpperCase()
      : words[even ? 0 : 1].toUpperCase();
    setTargetWord(word);
    setEven(!even);
    setGuesses(Array(MAX_GUESSES).fill(''));
    setCurrentGuess('');
    setCurrentRow(0);
    setGameOver(false);
    setWon(false);
    setLetterStates({});
  };

  const keyboard = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '←'],
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-50 to-blue-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-lg w-full">
        <h1 className="text-5xl font-bold text-center mb-2 text-gray-800">
          WORDLE
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Guess the word in {MAX_GUESSES} tries
        </p>

        {/* Game Board */}
        <div className="mb-8">
          {guesses.map((guess, rowIndex) => (
            <div
              key={rowIndex}
              className={`flex gap-2 justify-center mb-2 ${
                rowIndex === currentRow && shake ? 'animate-shake' : ''
              }`}
            >
              {Array(WORD_LENGTH)
                .fill('')
                .map((_, cellIndex) => {
                  const letter =
                    rowIndex === currentRow && !gameOver
                      ? currentGuess[cellIndex] || ''
                      : guess[cellIndex] || '';

                  return (
                    <div
                      key={cellIndex}
                      className={`w-14 h-14 flex items-center justify-center text-2xl font-bold rounded transition-all duration-300 ${getCellClass(
                        rowIndex,
                        cellIndex,
                      )}`}
                    >
                      {letter}
                    </div>
                  );
                })}
            </div>
          ))}
        </div>

        {/* Invalid word message */}
        {invalidWord && (
          <p className="text-center text-red-500 mb-4 font-semibold">
            {currentGuess.length !== WORD_LENGTH
              ? `Word must be ${WORD_LENGTH} letters!`
              : 'Not in word list!'}
          </p>
        )}

        {/* Game Over Message */}
        {gameOver && (
          <div className="text-center mb-6 p-6 bg-white rounded-lg shadow-lg">
            {won ? (
              <div>
                <h2 className="text-3xl font-bold text-green-600 mb-2">
                  🎉 Congratulations! 🎉
                </h2>
                <p className="text-gray-700 mb-4">
                  You guessed the word in {currentRow + 1}{' '}
                  {currentRow === 0 ? 'try' : 'tries'}!
                </p>
              </div>
            ) : (
              <div>
                <h2 className="text-3xl font-bold text-red-600 mb-2">
                  Game Over!
                </h2>
                {isPublic ? (
                  <p className="text-gray-700 mb-4">
                    The word was:{' '}
                    <span className="font-bold text-green-600">
                      {targetWord}
                    </span>
                  </p>
                ) : (
                  <p className="text-gray-700 mb-4">Better luck next time!</p>
                )}
              </div>
            )}
            <button
              onClick={resetGame}
              className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-lg transition-colors"
            >
              Play Again
            </button>
          </div>
        )}

        {/* Keyboard */}
        {!gameOver && (
          <div className="space-y-2">
            {keyboard.map((row, rowIndex) => (
              <div key={rowIndex} className="flex gap-1 justify-center">
                {row.map((key) => (
                  <button
                    key={key}
                    onClick={() => handleKeyClick(key)}
                    className={`${
                      key === 'ENTER' || key === '←'
                        ? 'px-2 md:px-4'
                        : 'px-2 md:px-3'
                    } md:py-4 py-2 rounded font-semibold border-2 transition-colors ${getKeyClass(
                      key,
                    )}`}
                  >
                    {key}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 text-center text-sm text-gray-600">
          <p className="mb-2">🟩 = Correct letter in correct position</p>
          <p className="mb-2">🟨 = Correct letter in wrong position</p>
          <p>⬜ = Letter not in word</p>
        </div>
      </div>
    </div>
  );
};

export default WordleGame;
