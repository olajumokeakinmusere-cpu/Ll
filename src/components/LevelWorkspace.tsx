import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { COURSE_LEVELS } from '../data/curriculum';
import { LevelId, ProgressState } from '../types/learning';
import { ResilientImage } from './ResilientImage';

interface LevelWorkspaceProps {
  levelId: LevelId;
  onChangeLevel: (level: LevelId) => void;
  onBackHome: () => void;
  progress: ProgressState;
  onCompleteLesson: (lessonId: string, correct: number, total: number) => void;
}

export function LevelWorkspace({
  levelId,
  onChangeLevel,
  onBackHome,
  progress,
  onCompleteLesson,
}: LevelWorkspaceProps) {
  const course = COURSE_LEVELS.find((item) => item.id === levelId) ?? COURSE_LEVELS[0];
  const [selectedLessonIndex, setSelectedLessonIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  useEffect(() => {
    setSelectedLessonIndex(0);
    setAnswers({});
    setSubmitted(false);
    setSpeechNotice(null);
  }, [levelId]);

  const activeLesson = course.lessons[selectedLessonIndex] ?? course.lessons[0];
  const completedCount = course.lessons.filter((lesson) =>
    progress.completedLessonIds.includes(lesson.id)
  ).length;
  const completionPct = Math.round((completedCount / course.lessons.length) * 100);

  const handleSelectLesson = (index: number) => {
    setSelectedLessonIndex(index);
    setAnswers({});
    setSubmitted(false);
    setSpeechNotice(null);
  };

  const handleSpeak = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-GB';
      utterance.rate = 0.94;
      window.speechSynthesis.speak(utterance);
      setSpeechNotice(null);
    } else {
      setSpeechNotice('Audio playback is not supported in this browser.');
    }
  };

  const allAnswered = activeLesson.exercises.every(
    (exercise) => answers[exercise.id] !== undefined
  );

  const correctTotal = activeLesson.exercises.reduce((sum, exercise) => {
    return sum + (answers[exercise.id] === exercise.correctIndex ? 1 : 0);
  }, 0);

  const handleCheckAnswers = () => {
    if (!allAnswered) return;
    setSubmitted(true);
    onCompleteLesson(activeLesson.id, correctTotal, activeLesson.exercises.length);
  };

  const handleResetExercise = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const isLessonCompleted = progress.completedLessonIds.includes(activeLesson.id);
  const savedScore = progress.exerciseScores[activeLesson.id];

  return (
    <div className="min-h-screen bg-[#FAF7F1] pt-24 pb-20 sm:pt-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Breadcrumb & Level Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#382D28]/10 pb-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#6B5B53] hover:text-[#382D28] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div
            role="tablist"
            aria-label="Switch proficiency level"
            className="flex items-center gap-1 rounded-xl border border-[#382D28]/10 bg-[#F3E8D8] p-1"
          >
            {COURSE_LEVELS.map((item) => {
              const active = item.id === levelId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeLevel(item.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#382D28] shadow-xs'
                      : 'text-[#6B5B53] hover:text-[#382D28]'
                  }`}
                >
                  {item.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Level Overview Banner */}
        <section className="mt-8 grid grid-cols-1 items-stretch gap-8 rounded-2xl border border-[#382D28]/10 bg-white p-6 sm:p-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-8">
            <div>
              <p className="text-xs font-medium text-[#A94F39] tabular-nums">
                {course.cefr} · {course.lessons.length} Structured Lessons · {course.estimatedHours}
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#382D28] sm:text-4xl">
                {course.title} English Course
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#6B5B53]">
                {course.detailedOverview}
              </p>

              <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {course.outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="flex items-start gap-2 text-sm text-[#382D28]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#C66B50]"
                      aria-hidden="true"
                    />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Level Progress Meter */}
            <div className="mt-6 border-t border-[#382D28]/10 pt-5">
              <div className="flex items-center justify-between text-xs font-medium text-[#382D28] tabular-nums">
                <span>Level Progress</span>
                <span>
                  {completedCount} of {course.lessons.length} Lessons Completed ({completionPct}%)
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F3E8D8]">
                <div
                  className="h-full rounded-full bg-[#C66B50] transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 overflow-hidden rounded-xl bg-[#F3E8D8]">
            <ResilientImage
              src={course.imagePath}
              alt={course.imageAlt}
              fallbackTitle={`${course.title} Track`}
              className="h-full w-full object-cover min-h-[200px]"
            />
          </div>
        </section>

        {/* Two-Zone Lesson & Exercise Workspace */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Zone: Lesson List */}
          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-[#382D28]/10 bg-white p-5">
              <h2 className="font-serif text-lg font-semibold text-[#382D28]">
                Course Syllabus
              </h2>
              <p className="mt-1 text-xs text-[#6B5B53]">
                Select any lesson to study and practise.
              </p>

              <div className="mt-4 flex flex-col gap-2">
                {course.lessons.map((lesson, idx) => {
                  const isActive = idx === selectedLessonIndex;
                  const done = progress.completedLessonIds.includes(lesson.id);
                  const score = progress.exerciseScores[lesson.id];

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => handleSelectLesson(idx)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors duration-150 ${
                        isActive
                          ? 'border-[#C66B50] bg-[#FAF7F1]'
                          : 'border-[#382D28]/10 bg-white hover:bg-[#FAF7F1]/70'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0">
                        {done ? (
                          <CheckCircle2
                            className="h-4 w-4 text-[#A94F39]"
                            aria-label="Completed"
                          />
                        ) : (
                          <Circle
                            className="h-4 w-4 text-[#6B5B53]/50"
                            aria-label="Not completed"
                          />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#6B5B53] tabular-nums">
                          Lesson {lesson.number} · {lesson.duration}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#382D28]">
                          {lesson.title}
                        </p>
                        {score && (
                          <p className="mt-1 text-xs text-[#A94F39] tabular-nums">
                            Best score: {score.correct}/{score.total}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Zone: Study Guide & Interactive Exercises */}
          <main className="lg:col-span-8 flex flex-col gap-6">
            {/* Lesson Study Card */}
            <article className="rounded-2xl border border-[#382D28]/10 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#A94F39] tabular-nums">
                  Lesson {activeLesson.number} · {activeLesson.focus} · {activeLesson.duration}
                </span>
                {isLessonCompleted && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A94F39]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Completed{savedScore ? ` (${savedScore.correct}/${savedScore.total})` : ''}</span>
                  </span>
                )}
              </div>

              <h2 className="mt-3 font-serif text-2xl font-semibold text-[#382D28] sm:text-3xl">
                {activeLesson.title}
              </h2>

              <p className="mt-3 text-base leading-relaxed text-[#6B5B53]">
                {activeLesson.summary}
              </p>

              {activeLesson.lessonNotes && (
                <div className="mt-5 rounded-xl border border-[#382D28]/10 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#A94F39]">
                    Study Notes
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#382D28]">
                    {activeLesson.lessonNotes}
                  </p>
                </div>
              )}

              {/* Grammar Rule & Pattern */}
              <div className="mt-6 rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#382D28]">
                  <BookOpen className="h-4 w-4 text-[#C66B50]" aria-hidden="true" />
                  <span>Key Rule</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#382D28]">
                  {activeLesson.grammarPoint}
                </p>
                <div className="mt-4 rounded-lg border border-[#382D28]/10 bg-white px-4 py-2.5 font-mono text-xs text-[#A94F39] sm:text-sm">
                  {activeLesson.pattern}
                </div>
              </div>

              {/* Examples with Audio Pronunciation */}
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-semibold text-[#382D28]">
                    Examples in Context
                  </h3>
                  {speechNotice && (
                    <span className="text-xs text-[#6B5B53]">{speechNotice}</span>
                  )}
                </div>

                <div className="mt-3 divide-y divide-[#382D28]/10 rounded-xl border border-[#382D28]/10 bg-white">
                  {activeLesson.examples.map((example) => (
                    <div
                      key={example.phrase}
                      className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#382D28] sm:text-base">
                          “{example.phrase}”
                        </p>
                        <p className="mt-1 text-xs text-[#6B5B53]">
                          Focus: <span className="font-medium text-[#A94F39]">{example.highlight}</span> — {example.note}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSpeak(example.phrase)}
                        aria-label={`Listen to example: ${example.phrase}`}
                        className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#382D28]/15 bg-[#FAF7F1] px-3 py-1.5 text-xs font-medium text-[#382D28] hover:bg-[#F3E8D8] transition-colors shrink-0 sm:self-center"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-[#C66B50]" aria-hidden="true" />
                        <span>Listen</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            {/* Interactive Exercise Card */}
            <section className="rounded-2xl border border-[#382D28]/10 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#382D28]">
                    Interactive Practice
                  </h3>
                  <p className="mt-1 text-sm text-[#6B5B53]">
                    Complete all {activeLesson.exercises.length} questions to check your understanding.
                  </p>
                </div>

                {submitted && (
                  <button
                    type="button"
                    onClick={handleResetExercise}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#382D28]/15 px-3 py-2 text-xs font-semibold text-[#382D28] hover:bg-[#F3E8D8] transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry Exercises</span>
                  </button>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-6">
                {activeLesson.exercises.map((exercise, qIndex) => {
                  const chosen = answers[exercise.id];
                  const isCorrect = chosen === exercise.correctIndex;

                  return (
                    <div
                      key={exercise.id}
                      className="rounded-xl border border-[#382D28]/10 bg-[#FAF7F1] p-5"
                    >
                      <p className="text-xs font-medium text-[#A94F39] tabular-nums">
                        Question {qIndex + 1} of {activeLesson.exercises.length}
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-[#382D28]">
                        {exercise.prompt}
                      </p>
                      {exercise.context && (
                        <p className="mt-2 rounded-lg bg-white px-3.5 py-2.5 text-sm text-[#382D28] border border-[#382D28]/10">
                          {exercise.context}
                        </p>
                      )}

                      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {exercise.options.map((option, optIdx) => {
                          const selected = chosen === optIdx;
                          const isAnswerOption = optIdx === exercise.correctIndex;

                          let buttonStyle =
                            'border-[#382D28]/15 bg-white text-[#382D28] hover:border-[#C66B50]';

                          if (submitted) {
                            if (isAnswerOption) {
                              buttonStyle =
                                'border-[#2E6F40] bg-[#EDF7F0] text-[#1E4D2B] font-semibold';
                            } else if (selected && !isAnswerOption) {
                              buttonStyle =
                                'border-[#B42318] bg-[#FEF3F2] text-[#912018]';
                            } else {
                              buttonStyle =
                                'border-[#382D28]/10 bg-white/70 text-[#6B5B53]';
                            }
                          } else if (selected) {
                            buttonStyle =
                              'border-[#C66B50] bg-[#F3E8D8] text-[#382D28] font-semibold';
                          }

                          return (
                            <button
                              key={option}
                              type="button"
                              disabled={submitted}
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [exercise.id]: optIdx,
                                }))
                              }
                              className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm transition-colors duration-150 ${buttonStyle}`}
                            >
                              <span>{option}</span>
                              {submitted && isAnswerOption && (
                                <CheckCircle2
                                  className="h-4 w-4 shrink-0 text-[#2E6F40]"
                                  aria-label="Correct option"
                                />
                              )}
                              {submitted && selected && !isAnswerOption && (
                                <XCircle
                                  className="h-4 w-4 shrink-0 text-[#B42318]"
                                  aria-label="Incorrect selection"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <div
                          className={`mt-4 flex items-start gap-2 rounded-lg p-3 text-xs leading-relaxed ${
                            isCorrect
                              ? 'bg-[#EDF7F0] text-[#1E4D2B]'
                              : 'bg-[#FEF3F2] text-[#912018]'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          ) : (
                            <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          )}
                          <div>
                            <span className="font-semibold">
                              {isCorrect ? 'Correct: ' : 'Review: '}
                            </span>
                            <span>{exercise.explanation}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Exercise Footer Actions */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#382D28]/10 pt-5">
                {submitted ? (
                  <div className="text-sm font-medium text-[#382D28] tabular-nums">
                    Result: <span className="font-semibold text-[#A94F39]">{correctTotal} of {activeLesson.exercises.length}</span> correct — Lesson recorded in your progress.
                  </div>
                ) : (
                  <p className="text-xs text-[#6B5B53]">
                    Select one answer for each question to submit.
                  </p>
                )}

                <div className="flex items-center gap-3">
                  {!submitted ? (
                    <button
                      type="button"
                      disabled={!allAnswered}
                      onClick={handleCheckAnswers}
                      className={`rounded-xl px-5 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap ${
                        allAnswered
                          ? 'bg-[#C66B50] hover:bg-[#A94F39]'
                          : 'cursor-not-allowed bg-[#C66B50]/40'
                      }`}
                    >
                      Check Answers
                    </button>
                  ) : selectedLessonIndex < course.lessons.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => handleSelectLesson(selectedLessonIndex + 1)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#C66B50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#A94F39] transition-colors whitespace-nowrap"
                    >
                      <span>Next Lesson</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onBackHome}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#382D28] px-5 py-3 text-sm font-semibold text-white hover:bg-[#382D28]/90 transition-colors whitespace-nowrap"
                    >
                      <span>Return to Overview</span>
                    </button>
                  )}
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
