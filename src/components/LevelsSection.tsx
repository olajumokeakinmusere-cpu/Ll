import { ArrowRight, BookOpen, Compass, Feather } from 'lucide-react';
import { COURSE_LEVELS } from '../data/curriculum';
import { LevelId, ProgressState } from '../types/learning';
import { ResilientImage } from './ResilientImage';

interface LevelsSectionProps {
  onSelectLevel: (level: LevelId) => void;
  progress: ProgressState;
}

const LEVEL_ICONS = {
  beginner: BookOpen,
  intermediate: Compass,
  advanced: Feather,
} as const;

export function LevelsSection({ onSelectLevel, progress }: LevelsSectionProps) {
  return (
    <section id="levels" className="border-t border-[#382D28]/10 bg-[#FAF7F1] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#A94F39]">Learning Levels</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#382D28] sm:text-4xl">
            Structured pathways for every stage of English fluency.
          </h2>
          <p className="mt-4 text-base text-[#6B5B53]">
            Select the track that matches your current experience and explore interactive lessons
            tailored to your goals.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {COURSE_LEVELS.map((level) => {
            const Icon = LEVEL_ICONS[level.id];
            const completedInLevel = level.lessons.filter((lesson) =>
              progress.completedLessonIds.includes(lesson.id)
            ).length;

            return (
              <article
                key={level.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#382D28]/10 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3E8D8]">
                  <ResilientImage
                    src={level.imagePath}
                    alt={level.imageAlt}
                    fallbackTitle={`${level.title} English`}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[#A94F39] tabular-nums">
                      {level.cefr} · {level.lessons.length} Lessons · {level.estimatedHours}
                    </span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F3E8D8] text-[#A94F39]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  <h3 className="mt-4 font-serif text-2xl font-semibold text-[#382D28]">
                    {level.title}
                  </h3>

                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#6B5B53]">
                    {level.shortDescription}
                  </p>

                  {completedInLevel > 0 && (
                    <p className="mt-4 text-xs font-medium text-[#A94F39] tabular-nums">
                      Progress: {completedInLevel} of {level.lessons.length} lessons completed
                    </p>
                  )}

                  <div className="mt-6 pt-5 border-t border-[#382D28]/10">
                    <button
                      type="button"
                      onClick={() => onSelectLevel(level.id)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F3E8D8] px-4 py-3 text-sm font-semibold text-[#382D28] hover:bg-[#C66B50] hover:text-white transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C66B50]"
                    >
                      <span>Explore Level</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
