# LinguaLearn Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Strict Role Separation**: Users self-registering via public registration can only create a `/users/{uid}` document with `role: "STUDENT"` and `status: "ACTIVE"`. Self-escalation to `INSTRUCTOR` or `ADMINISTRATOR` is forbidden.
2. **PII Isolation**: User records containing `email` are readable only by the document owner, an active `ADMINISTRATOR`, or an active `INSTRUCTOR` querying specifically for `STUDENT` profiles.
3. **Immutable Ownership & Creation Timestamps**: `uid`, `studentId`, `instructorId`, and `createdAt` / `submittedAt` / `enrolledAt` cannot be modified after creation.
4. **Relational Integrity**: Lessons, Materials, Assessments, Enrollments, and Submissions must reference an existing parent course or assessment document.
5. **Server-Enforced Timestamps**: All creation and update timestamps must equal `request.time`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Role Escalation on Registration**: Student attempts `POST /users/{uid}` with `role: "ADMINISTRATOR"`. Expected: `PERMISSION_DENIED`.
2. **Self-Promotion on Profile Update**: Student attempts `PATCH /users/{uid}` modifying `role` to `"INSTRUCTOR"`. Expected: `PERMISSION_DENIED`.
3. **Shadow Field Injection**: User injects `isVerified: true` or `freePass: 1` into `/users/{uid}`. Expected: `PERMISSION_DENIED`.
4. **Email Spoof Admin Access**: Unverified user (`email_verified: false`) with admin email attempts to read `/users`. Expected: `PERMISSION_DENIED`.
5. **Student Listing Other Students (PII Scrape)**: Student issues `list /users`. Expected: `PERMISSION_DENIED`.
6. **Student Creating a Course**: Student attempts `create /courses/c1`. Expected: `PERMISSION_DENIED`.
7. **Instructor Modifying Admin-Only Levels**: Instructor attempts `update /levels/beginner`. Expected: `PERMISSION_DENIED`.
8. **Instructor Editing Another Instructor's Course**: Instructor B attempts `update /courses/c_by_A`. Expected: `PERMISSION_DENIED`.
9. **Student Self-Grading Submission**: Student attempts `update /submissions/sub1` with `score: 100, status: "GRADED"`. Expected: `PERMISSION_DENIED`.
10. **Forged Student Enrollment**: Student A attempts `create /enrollments/e1` with `studentId: "studentB"`. Expected: `PERMISSION_DENIED`.
11. **Oversized Document ID Poisoning**: User attempts write to `/courses/${'a'.repeat(500)}`. Expected: `PERMISSION_DENIED`.
12. **Client-Forged Timestamp**: User supplies `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`. Expected: `PERMISSION_DENIED`.
