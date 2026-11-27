import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  MessageSquare,
} from 'lucide-react';
import { WHY_CHOOSE_ITEMS } from '../data/curriculum';

const ICON_MAP = {
  BookOpen,
  GraduationCap,
  CheckCircle2,
  BarChart3,
  Clock,
  MessageSquare,
} as const;

export function WhyChooseSection() {
  return (
    <section id="why-choose-us" className="border-t border-[#382D28]/10 bg-[#F3E8D8]/60 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#A94F39]">Why Choose Us?</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#382D28] sm:text-4xl">
            Designed around steady progress and lasting clarity.
          </h2>
          <p className="mt-4 text-base text-[#6B5B53]">
            Every element of LinguaLearn supports thoughtful comprehension, practical fluency,
            and measurable growth.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_ITEMS.map((item) => {
            const Icon = ICON_MAP[item.iconName];
            return (
              <div
                key={item.number}
                className="flex flex-col rounded-2xl border border-[#382D28]/10 bg-white p-6 sm:p-7 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FAF7F1] border border-[#382D28]/10 text-[#C66B50]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-medium text-[#6B5B53] tabular-nums">
                    {item.number}
                  </span>
                </div>

                <h3 className="mt-5 font-serif text-xl font-semibold text-[#382D28] capitalize">
                  {item.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[#6B5B53]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
