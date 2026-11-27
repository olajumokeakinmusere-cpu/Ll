import { ArrowRight } from 'lucide-react';
import { LEARNING_STEPS } from '../data/curriculum';

interface LearningProcessSectionProps {
  onStartLearning: () => void;
}

export function LearningProcessSection({ onStartLearning }: LearningProcessSectionProps) {
  return (
    <section id="process" className="border-t border-[#382D28]/10 bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#A94F39]">Learning Process</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#382D28] sm:text-4xl">
              Five clear steps from your first lesson to fluent mastery.
            </h2>
          </div>

          <button
            type="button"
            onClick={onStartLearning}
            className="inline-flex items-center gap-2 self-start rounded-xl bg-[#C66B50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#A94F39] transition-colors duration-150 whitespace-nowrap shrink-0 md:self-auto"
          >
            <span>Begin Your Path</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {LEARNING_STEPS.map((item) => (
            <li
              key={item.step}
              className="flex flex-col rounded-2xl border border-[#382D28]/10 bg-[#FAF7F1] p-6"
            >
              <span className="font-serif text-2xl font-semibold text-[#C66B50] tabular-nums">
                {item.step}.
              </span>
              <h3 className="mt-4 font-serif text-lg font-semibold text-[#382D28]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B5B53]">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
