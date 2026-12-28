import {
  Confetti,
  GameAuth,
  GameButton,
  GameModal,
  GameShell,
  GameTopbar,
} from "@freegamestore/games";
import { useEffect, useMemo, useState } from "react";

type Letter = {
  letter: string;
  word: string;
  emoji: string;
  color: string;
};

const LETTERS: Letter[] = [
  { letter: "A", word: "Adelaide", emoji: "🏙️", color: "bg-red-100 text-red-700" },
  { letter: "B", word: "Ball", emoji: "⚽", color: "bg-orange-100 text-orange-700" },
  { letter: "C", word: "Cat", emoji: "🐱", color: "bg-amber-100 text-amber-800" },
  { letter: "D", word: "Dog", emoji: "🐶", color: "bg-yellow-100 text-yellow-800" },
  { letter: "E", word: "Elephant", emoji: "🐘", color: "bg-lime-100 text-lime-800" },
  { letter: "F", word: "Fish", emoji: "🐟", color: "bg-green-100 text-green-700" },
  { letter: "G", word: "Giraffe", emoji: "🦒", color: "bg-emerald-100 text-emerald-800" },
  { letter: "H", word: "House", emoji: "🏠", color: "bg-teal-100 text-teal-800" },
  { letter: "I", word: "Ice cream", emoji: "🍦", color: "bg-cyan-100 text-cyan-800" },
  { letter: "J", word: "Jellyfish", emoji: "🪼", color: "bg-sky-100 text-sky-800" },
  { letter: "K", word: "Kite", emoji: "🪁", color: "bg-blue-100 text-blue-800" },
  { letter: "L", word: "Lion", emoji: "🦁", color: "bg-indigo-100 text-indigo-800" },
  { letter: "M", word: "Moon", emoji: "🌙", color: "bg-violet-100 text-violet-800" },
  { letter: "N", word: "Nest", emoji: "🪺", color: "bg-purple-100 text-purple-800" },
  { letter: "O", word: "Orange", emoji: "🍊", color: "bg-fuchsia-100 text-fuchsia-800" },
  { letter: "P", word: "Penguin", emoji: "🐧", color: "bg-pink-100 text-pink-800" },
  { letter: "Q", word: "Queen", emoji: "👑", color: "bg-rose-100 text-rose-800" },
  { letter: "R", word: "Rainbow", emoji: "🌈", color: "bg-red-100 text-red-700" },
  { letter: "S", word: "Sun", emoji: "☀️", color: "bg-orange-100 text-orange-700" },
  { letter: "T", word: "Tree", emoji: "🌳", color: "bg-green-100 text-green-700" },
  { letter: "U", word: "Umbrella", emoji: "☂️", color: "bg-cyan-100 text-cyan-800" },
  { letter: "V", word: "Violin", emoji: "🎻", color: "bg-violet-100 text-violet-800" },
  { letter: "W", word: "Whale", emoji: "🐋", color: "bg-sky-100 text-sky-800" },
  { letter: "X", word: "Xylophone", emoji: "🎼", color: "bg-purple-100 text-purple-800" },
  { letter: "Y", word: "Yacht", emoji: "⛵", color: "bg-blue-100 text-blue-800" },
  { letter: "Z", word: "Zebra", emoji: "🦓", color: "bg-stone-100 text-stone-800" },
];

function speak(letter: Letter) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(`${letter.letter} for ${letter.word}`);
  utterance.rate = 0.82;
  utterance.pitch = 1.12;
  window.speechSynthesis.speak(utterance);
}

function letterPair(letter: string) {
  return `${letter}${letter.toLowerCase()}`;
}

export default function App() {
  const [mode, setMode] = useState<"learn" | "quiz">("learn");
  const [selected, setSelected] = useState<Letter | null>(null);
  const [stars, setStars] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);

  const quizLetter = LETTERS[quizIndex] ?? LETTERS[0]!;
  const quizOptions = useMemo(() => {
    const indices = [quizIndex, (quizIndex + 1) % LETTERS.length, (quizIndex + 5) % LETTERS.length];
    if (quizIndex % 2 === 0) indices.reverse();
    return indices.map((index) => LETTERS[index] ?? LETTERS[0]!);
  }, [quizIndex]);
  function earnStar() {
    setStars((current) => {
      const next = current + 1;
      if (next >= 5) {
        setCelebrate(true);
        window.setTimeout(() => setCelebrate(false), 3000);
        return 0;
      }
      return next;
    });
  }

  function openLetter(letter: Letter) {
    setSelected(letter);
    speak(letter);
    earnStar();
  }

  function chooseQuiz(letter: Letter) {
    if (answer) return;
    setAnswer(letter.letter);
    if (letter.letter === quizLetter.letter) {
      speak(letter);
      earnStar();
    }
  }

  function moveQuiz(delta: number) {
    setQuizIndex((current) => (current + delta + LETTERS.length) % LETTERS.length);
    setAnswer(null);
  }

  useEffect(() => {
    if (mode === "quiz") setAnswer(null);
  }, [mode]);

  return (
    <GameShell
      topbar={
        <GameTopbar
          title="ABCD Adventure"
          stats={[
            { label: "Stars", value: `${"★".repeat(stars)}${stars ? "" : "☆"}`, accent: stars > 0 },
          ]}
          actions={<GameAuth />}
        />
      }
    >
      {celebrate && (
        <div className="pointer-events-none fixed inset-0 z-50" aria-live="polite">
          <Confetti />
          <div className="absolute left-1/2 top-1/4 -translate-x-1/2 rounded-2xl border border-line bg-panel px-6 py-4 text-center shadow-xl">
            <div className="text-4xl">🎉</div>
            <div className="mt-1 font-display text-2xl font-bold text-accent">Great Job!</div>
          </div>
        </div>
      )}

      <main className="h-full overflow-y-auto px-3 pb-4 pt-3 sm:px-6">
        <div className="mx-auto flex h-full max-w-5xl flex-col">
          <div className="mb-3 grid grid-cols-2 rounded-2xl border border-line bg-panel p-1" aria-label="Learning mode">
            <button
              type="button"
              onClick={() => setMode("learn")}
              className={`min-h-11 rounded-xl px-3 text-base font-bold ${mode === "learn" ? "bg-accent text-white" : "text-muted"}`}
              aria-pressed={mode === "learn"}
            >
              A-Z Grid
            </button>
            <button
              type="button"
              onClick={() => setMode("quiz")}
              className={`min-h-11 rounded-xl px-3 text-base font-bold ${mode === "quiz" ? "bg-accent text-white" : "text-muted"}`}
              aria-pressed={mode === "quiz"}
            >
              Quiz Mode
            </button>
          </div>

          {mode === "learn" ? (
            <div role="grid" className="grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7" aria-label="A to Z letters">
              {LETTERS.map((item) => (
                <button
                  key={item.letter}
                  type="button"
                  onClick={() => openLetter(item)}
                  className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 border-transparent shadow-sm transition active:scale-95 sm:min-h-20 ${item.color}`}
                  aria-label={`${item.letter} for ${item.word}`}
                >
                  <span className="font-display text-3xl font-bold leading-none sm:text-4xl">{letterPair(item.letter)}</span>
                  <span className="mt-1 max-w-full truncate px-1 text-xs font-bold sm:text-sm">{item.word}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center pb-3">
              <div className="mb-3 text-center text-sm font-bold text-muted">
                Which letter starts this picture?
              </div>
              <div className="mb-4 flex h-36 w-full items-center justify-center rounded-3xl border-2 border-line bg-panel text-8xl sm:h-44" aria-label={`Picture of ${quizLetter.word}`}>
                {quizLetter.emoji}
              </div>
              <div className="grid w-full grid-cols-3 gap-3">
                {quizOptions.map((option) => {
                  const isCorrect = answer === option.letter && option.letter === quizLetter.letter;
                  const isWrong = answer === option.letter && option.letter !== quizLetter.letter;
                  return (
                    <button
                      key={option.letter}
                      type="button"
                      onClick={() => chooseQuiz(option)}
                      className={`min-h-20 rounded-2xl border-2 font-display text-4xl font-bold transition active:scale-95 sm:min-h-24 sm:text-5xl ${
                        isCorrect
                          ? "border-success bg-success text-white"
                          : isWrong
                            ? "border-danger bg-danger text-white"
                            : "border-line bg-panel text-ink"
                      }`}
                      aria-label={`Letter ${option.letter}`}
                      aria-pressed={answer === option.letter}
                    >
                      {letterPair(option.letter)}
                    </button>
                  );
                })}
              </div>
              {answer === quizLetter.letter && (
                <div className="mt-3 font-bold text-success" role="status">Great! {quizLetter.letter} is for {quizLetter.word}.</div>
              )}
              {answer && answer !== quizLetter.letter && (
                <div className="mt-3 font-bold text-danger" role="status">Try again!</div>
              )}
              <div className="mt-4 flex w-full gap-3">
                <GameButton variant="secondary" size="lg" block onClick={() => moveQuiz(-1)}>Previous</GameButton>
                <GameButton variant="primary" size="lg" block onClick={() => moveQuiz(1)}>Next</GameButton>
              </div>
            </div>
          )}
        </div>
      </main>

      <GameModal open={selected !== null} onClose={() => setSelected(null)} title="Letter">
        {selected && (
          <div className="flex min-h-72 flex-col items-center justify-center text-center">
            <div className="font-display text-8xl font-bold text-accent sm:text-9xl">{letterPair(selected.letter)}</div>
            <div className="mt-2 text-3xl sm:text-4xl" aria-label={selected.word}>{selected.emoji}</div>
            <div className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">{selected.word}</div>
            <GameButton variant="primary" size="lg" block onClick={() => speak(selected)}>
              Hear it again
            </GameButton>
          </div>
        )}
      </GameModal>
    </GameShell>
  );
}
