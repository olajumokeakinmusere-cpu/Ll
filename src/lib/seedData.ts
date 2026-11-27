import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { COURSE_LEVELS } from '../data/curriculum';
import { db, handleFirestoreError, OperationType } from './firebase';

/**
 * Ensures initial levels, starter courses, lessons, and sample assessments exist in Firestore.
 * Called only when an authenticated Staff user (Instructor or Administrator) initializes empty collections.
 */
export async function ensureStarterCurriculumInFirestore(staffUid: string, staffName: string) {
  try {
    const levelsSnap = await getDocs(query(collection(db, 'levels'), limit(1)));
    const coursesSnap = await getDocs(query(collection(db, 'courses'), limit(1)));

    if (!levelsSnap.empty && !coursesSnap.empty) {
      return;
    }

    const batch = writeBatch(db);

    if (levelsSnap.empty) {
      COURSE_LEVELS.forEach((lvl, idx) => {
        batch.set(doc(db, 'levels', lvl.id), {
          id: lvl.id,
          title: lvl.title,
          cefr: lvl.cefr,
          description: lvl.shortDescription,
          isActive: true,
          order: idx + 1,
          updatedAt: serverTimestamp(),
        });
      });
    }

    if (coursesSnap.empty) {
      for (const lvl of COURSE_LEVELS) {
        const courseId = `course-${lvl.id}-core`;
        batch.set(doc(db, 'courses', courseId), {
          id: courseId,
          title: `${lvl.title} English Foundations`,
          levelId: lvl.id,
          description: lvl.detailedOverview,
          instructorId: staffUid,
          instructorName: staffName,
          status: 'PUBLISHED',
          estimatedHours: lvl.estimatedHours,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        for (const lesson of lvl.lessons) {
          const lessonId = `lesson-${lesson.id}`;
          batch.set(doc(db, 'lessons', lessonId), {
            id: lessonId,
            courseId,
            levelId: lvl.id,
            number: lesson.number,
            title: lesson.title,
            duration: lesson.duration,
            focus: lesson.focus,
            summary: lesson.summary,
            grammarPoint: lesson.grammarPoint,
            pattern: lesson.pattern,
            examples: lesson.examples,
            instructorId: staffUid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        // Seed one Quiz & one Assignment per core course
        const quizId = `quiz-${lvl.id}-checkpoint`;
        const firstLessonExercises = lvl.lessons[0]?.exercises ?? [];
        batch.set(doc(db, 'assessments', quizId), {
          id: quizId,
          courseId,
          levelId: lvl.id,
          title: `${lvl.title} Grammar Checkpoint Quiz`,
          type: 'QUIZ',
          instructions: `Complete this checkpoint quiz covering core ${lvl.title.toLowerCase()} grammar and sentence structure.`,
          dueDate: 'Self-paced',
          maxScore: Math.max(firstLessonExercises.length * 10, 10),
          questions: firstLessonExercises.map((ex) => ({
            id: ex.id,
            prompt: ex.context ? `${ex.prompt} (${ex.context})` : ex.prompt,
            options: ex.options,
            correctIndex: ex.correctIndex,
          })),
          instructorId: staffUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const assignmentId = `assignment-${lvl.id}-writing`;
        batch.set(doc(db, 'assessments', assignmentId), {
          id: assignmentId,
          courseId,
          levelId: lvl.id,
          title: `${lvl.title} Practical Writing Task`,
          type: 'ASSIGNMENT',
          instructions:
            lvl.id === 'beginner'
              ? 'Write a short paragraph (5–7 sentences) describing your daily routine using present simple verbs and correct articles.'
              : lvl.id === 'intermediate'
              ? 'Write a polite professional email (100–140 words) proposing a project meeting and using at least one conditional sentence.'
              : 'Write a 150-word analytical paragraph evaluating a trend in modern education using academic hedging and at least one inverted clause.',
          dueDate: 'Open submission',
          maxScore: 100,
          questions: [],
          instructorId: staffUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'courses/levels');
  }
}
