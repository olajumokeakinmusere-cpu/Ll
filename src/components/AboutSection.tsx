import { BookMarked, Layers, Sparkles } from 'lucide-react';

export function AboutSection() {
  return (
    <section id="about" className="border-t border-[#382D28]/10 bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Narrative */}
          <div className="lg:col-span-6">
            <p className="text-sm font-medium text-[#A94F39]">About the Platform</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#382D28] sm:text-4xl">
              An academic sanctuary for clear, confident English.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#6B5B53]">
              LinguaLearn is an online learning platform dedicated to improving English Language
              proficiency through structured and accessible lessons. Rather than overwhelming
              learners with scattered vocabulary lists, every module connects grammar rules directly
              to natural conversation, reading comprehension, and written expression.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#6B5B53]">
              Whether you are forming your first sentences, refining workplace communication, or
              polishing academic arguments, LinguaLearn guides your progress at a calm, deliberate
              pace.
            </p>
          </div>

          {/* Right Structured Pillars */}
          <div className="lg:col-span-6 rounded-2xl border border-[#382D28]/10 bg-[#FAF7F1] p-6 sm:p-8">
            <h3 className="font-serif text-xl font-semibold text-[#382D28]">
              How our curriculum is built
            </h3>
            <div className="mt-6 divide-y divide-[#382D28]/10">
              <div className="flex items-start gap-4 pb-5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3E8D8] text-[#A94F39]">
                  <Layers className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-[#382D28]">
                    Progressive CEFR Alignment
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-[#6B5B53]">
                    Lessons move systematically from foundational sentence structure (A1) to
                    executive and academic nuance (C2).
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 py-5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3E8D8] text-[#A94F39]">
                  <BookMarked className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-[#382D28]">
                    Context Before Memorisation
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-[#6B5B53]">
                    Every grammar pattern is paired with real-world examples, usage notes, and
                    spoken audio models so rules feel intuitive.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3E8D8] text-[#A94F39]">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-[#382D28]">
                    Immediate Active Practice
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-[#6B5B53]">
                    Short interactive checks follow each lesson with clear explanations so every
                    mistake becomes a moment of clarity.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
