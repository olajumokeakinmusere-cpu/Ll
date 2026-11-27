import { useState } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { PLACEMENT_QUESTIONS } from '../data/curriculum';
import { LevelId } from '../types/learning';

interface PlacementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onChooseLevel: (level: LevelId) => void;
}

export function PlacementModal({
  isOpen,
  onClose,
  onChooseLevel,
}: PlacementModalProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [completed, setCompleted] = useState(false);

  if (!isOpen) return null;

  const allAnswered = PLACEMENT_QUESTIONS.every((q) => answers[q.id] !== undefined);
  const score = PLACEMENT_QUESTIONS.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const recommendedLevel: LevelId =
    score === 3 ? 'advanced' : score === 2 ? 'intermediate' : 'beginner';

  const levelLabels: Record<LevelId, string> = {
    beginner: 'Beginner (CEFR A1 – A2)',
    intermediate: 'Intermediate (CEFR B1 – B2)',
    advanced: 'Advanced (CEFR C1 – C2)',
  };

  const handleResetAndClose = () => {
    setAnswers({});
    setCompleted(false);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="placement-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#382D28]/50 p-4 backdrop-blur-xs"
    >
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#382D28]/10 bg-white p-6 sm:p-8 shadow-xl">
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Close level check"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg text-[#6B5B53] hover:bg-[#FAF7F1] hover:text-[#382D28]"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="text-xs font-medium text-[#A94F39]">Quick Level Check</p>
        <h2
          id="placement-modal-title"
          className="mt-1.5 font-serif text-2xl font-semibold text-[#382D28]"
        >
          Find your ideal starting level
        </h2>
        <p className="mt-2 text-sm text-[#6B5B53]">
          Answer three brief questions to receive a recommendation, or jump directly into any
          course track.
        </p>

        {!completed ? (
          <>
            <div className="mt-6 flex flex-col gap-5">
              {PLACEMENT_QUESTIONS.map((q, index) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-4"
                >
                  <p className="text-xs font-medium text-[#A94F39] tabular-nums">
                    Question {index + 1} of {PLACEMENT_QUESTIONS.length}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#382D28]">{q.prompt}</p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((option, optIdx) => {
                      const selected = answers[q.id] === optIdx;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${
                            selected
                              ? 'border-[#C66B50] bg-[#F3E8D8] font-semibold text-[#382D28]'
                              : 'border-[#382D28]/15 bg-white text-[#382D28] hover:border-[#C66B50]'
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#382D28]/10 pt-5">
              <button
                type="button"
                onClick={() => {
                  handleResetAndClose();
                  onChooseLevel('beginner');
                }}
                className="text-xs font-semibold text-[#6B5B53] hover:text-[#382D28] underline underline-offset-4"
              >
                Skip and open Beginner
              </button>

              <button
                type="button"
                disabled={!allAnswered}
                onClick={() => setCompleted(true)}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-colors ${
                  allAnswered
                    ? 'bg-[#C66B50] hover:bg-[#A94F39]'
                    : 'cursor-not-allowed bg-[#C66B50]/40'
                }`}
              >
                <span>See Recommendation</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <div className="mt-6 rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-6">
            <div className="flex items-center gap-2.5 text-[#A94F39]">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <span className="text-sm font-semibold tabular-nums">
                Score: {score} of {PLACEMENT_QUESTIONS.length}
              </span>
            </div>

            <h3 className="mt-3 font-serif text-xl font-semibold text-[#382D28]">
              Recommended Track: {levelLabels[recommendedLevel]}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#6B5B53]">
              {recommendedLevel === 'beginner' &&
                'Start with Beginner to strengthen core sentence structures, articles, and everyday dialogue.'}
              {recommendedLevel === 'intermediate' &&
                'Intermediate will help you sharpen tense precision, conditionals, and workplace fluency.'}
              {recommendedLevel === 'advanced' &&
                'You are ready for Advanced modules covering formal inversion, academic hedging, and rhetorical cohesion.'}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const chosen = recommendedLevel;
                  handleResetAndClose();
                  onChooseLevel(chosen);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#C66B50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#A94F39] transition-colors"
              >
                <span>Enter {recommendedLevel.charAt(0).toUpperCase() + recommendedLevel.slice(1)} Course</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setCompleted(false)}
                className="rounded-xl border border-[#382D28]/20 bg-white px-4 py-3 text-sm font-medium text-[#382D28] hover:bg-[#F3E8D8]"
              >
                Retake Check
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
