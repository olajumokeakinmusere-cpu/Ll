import { ArrowRight, Compass } from 'lucide-react';
import { HERO_IMAGE_PATH } from '../data/curriculum';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onStartLearning: () => void;
  onExploreCourses: () => void;
}

export function HeroSection({ onStartLearning, onExploreCourses }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-[#FAF7F1] pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Headline & Actions */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="mb-4 text-sm font-medium text-[#A94F39]">
              Structured English Mastery · CEFR A1 to C2
            </p>

            <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.12] tracking-tight text-[#382D28]">
              Build Your Confidence. Master the English Language.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#6B5B53] sm:text-lg">
              Learn, practise and improve your English skills through structured lessons,
              interactive exercises and guided learning.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartLearning}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C66B50] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#A94F39] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#382D28]"
              >
                <span>Start Learning</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExploreCourses}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#382D28]/20 bg-white px-6 py-3.5 text-sm font-semibold text-[#382D28] hover:bg-[#F3E8D8] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C66B50]"
              >
                <Compass className="h-4 w-4 text-[#A94F39]" aria-hidden="true" />
                <span>Explore Courses</span>
              </button>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[#382D28]/10 pt-6">
              <div>
                <p className="font-serif text-2xl font-semibold text-[#382D28] tabular-nums">3</p>
                <p className="mt-1 text-xs text-[#6B5B53]">Proficiency levels</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#382D28] tabular-nums">12</p>
                <p className="mt-1 text-xs text-[#6B5B53]">Guided lessons</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-semibold text-[#382D28] tabular-nums">36</p>
                <p className="mt-1 text-xs text-[#6B5B53]">Practice exercises</p>
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Illustration */}
          <div className="lg:col-span-6 flex">
            <div className="relative w-full overflow-hidden rounded-2xl border border-[#382D28]/10 bg-[#F3E8D8] shadow-sm">
              <ResilientImage
                src={HERO_IMAGE_PATH}
                alt="Warm study desk with an open English literature textbook, structured notes, and a fountain pen"
                fallbackTitle="LinguaLearn Academic Study"
                className="h-full w-full object-cover min-h-[300px] lg:min-h-[420px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
