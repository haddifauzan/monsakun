# MONSAKUN — Application Development Plan

**Version:** 1.2  
**Platform:** Web Application  
**Project Type:** Educational Game / Mathematics Learning Platform  
**Target Users:** Elementary School Students (Grades 4, 5, and 6)

---

## 1. Project Overview

MONSAKUN is a web-based educational game designed to train elementary school students' mathematical reasoning through arithmetic word-problem construction using the Problem Posing approach.

The application adopts the MONSAKUN concept, where students construct mathematical word problems by arranging sentence cards into predefined slots according to a given mathematical operation.

The platform provides a classroom-based learning environment where teachers can create classrooms, organize questions into sequential levels, manage questions, and monitor student learning progress.

MONSAKUN focuses on providing an interactive mathematical learning experience while implementing fundamental web development concepts such as CRUD operations, REST API, database integration, authentication, and interactive frontend components.

### Main Objectives

1. Provide an interactive MONSAKUN game experience for elementary school students.
2. Allow teachers to create and manage classrooms, levels, and MONSAKUN questions.
3. Provide predefined questions that teachers can use directly.
4. Allow teachers to create their own custom questions.
5. Track student progress, completed questions, and scores.
6. Provide classroom-based leaderboards to encourage student engagement.

### Target Users

- Elementary school students in grades 4, 5, and 6.
- Teachers who teach mathematics to elementary school students.

---

## 2. Technology Stack

| Category | Technology |
|---|---|
| Frontend Framework | Next.js (App Router) |
| Programming Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth (Teacher) |
| Backend API | Next.js Route Handlers (Node.js) |
| Animation | Motion |
| Drag and Drop | dnd-kit |
| Icons | Lucide React |
| Typography | Fredoka + suitable sans-serif companion |
| Validation | Zod |
| Form Management | React Hook Form |
| Deployment | Vercel |
| Cloud Database | Supabase |

The application must use REST API through Next.js Route Handlers for communication between the frontend and backend.

Business logic, answer validation, score calculation, and student progress updates must be handled on the server.

---

## 3. Application Roles

The application has two roles: Teacher and Student.

### 3.1 Teacher

Teachers manage classrooms and learning activities.

Responsibilities:

- Register and log in using email and password.
- Create and manage multiple classrooms.
- Generate unique classroom codes.
- Manage students in their classrooms.
- Create, edit, reorder, publish, and manage levels.
- Browse predefined questions available in the database.
- Use predefined questions in their classrooms.
- Create and manage custom MONSAKUN questions.
- Preview questions before publishing.
- Monitor student progress and completed questions.
- View classroom leaderboards.

Each classroom belongs to exactly one teacher.

A teacher can manage multiple classrooms.

Teacher authentication uses Supabase Auth.

### 3.2 Student

Students participate in classroom learning activities.

Responsibilities:

- Join a classroom using a classroom code and student name.
- Access their classroom dashboard without creating an individual account.
- View available levels.
- Play MONSAKUN questions.
- View personal scores and progress.
- View their classroom leaderboard.

Students do not need email addresses, passwords, or individual registration.

The student experience must prioritize simplicity, visual clarity, and child-friendly interaction.

---

## 4. Core Application Structure

The application uses the following learning hierarchy:

**Classroom → Levels → Questions**

There is NO Module entity or Module management feature.

### 4.1 Classroom

A classroom is the primary learning environment managed by a teacher.

Classroom information:

- Classroom name.
- Grade level (4, 5, or 6).
- Description.
- Unique classroom code.
- Teacher ownership.
- Classroom status.
- Student membership.

Rules:

- One teacher can create multiple classrooms.
- Each classroom has exactly one owner/teacher.
- One student can only belong to one classroom at a time.
- Students must join using a valid classroom code.
- Students must leave their current classroom before joining another classroom.
- Teachers can manage their classroom members.

### 4.2 Levels

Levels organize MONSAKUN questions into sequential learning stages.

Teachers can:

- Create levels according to their needs.
- Set level names and descriptions.
- Determine level ordering.
- Add predefined questions.
- Add custom questions.
- Edit and remove questions from levels.
- Preview questions.
- Publish and manage levels.

Rules:

- Levels are dynamically created and managed by teachers.
- Do not hardcode a fixed number of levels.
- Do not enforce a fixed number of questions per level.
- Teachers determine difficulty and question composition.
- Students must complete levels sequentially.
- Students cannot freely skip locked levels.
- The next level becomes accessible after completing all required questions in the previous level.

### 4.3 Questions

Questions are the main content of the MONSAKUN game.

Each question supports:

- Mathematical operation or target expression.
- Instruction text.
- Required number of answer slots.
- Available sentence cards.
- One or more valid answer sequences.
- Exactly one optional hint.
- Question difficulty or classification.
- Question source (predefined or teacher-created).

Question configurations must be dynamic and stored in the database.

---

## 5. Question Management

MONSAKUN provides two types of question sources: predefined questions and teacher-created questions.

### 5.1 Predefined Questions

The application provides a collection of default MONSAKUN questions stored in the database.

These questions are available automatically when the application is initialized.

Features:

- Predefined questions are available for teachers to browse.
- Teachers can preview questions before using them.
- Teachers can add predefined questions to their classroom levels.
- Predefined questions include sentence cards, correct answer alternatives, and one optional hint.
- Teachers can customize their classroom copy when necessary.

These questions serve as initial learning content and examples for teachers.

There is no separate Admin role or global question bank management interface.

Predefined questions are maintained through database seed data or database migrations.

### 5.2 Teacher-Created Questions

Teachers can create their own MONSAKUN questions.

Features:

- Create custom questions.
- Edit existing custom questions.
- Delete or archive questions.
- Reuse custom questions within their classrooms.
- Add questions to different levels.
- Configure available sentence cards.
- Configure answer slots.
- Define multiple correct answer sequences.
- Provide one optional hint.
- Preview questions before publishing.

Teachers can only manage questions that belong to them.

### 5.3 Question Reuse Rules

When a teacher uses a predefined question, the system creates an independent copy for classroom use.

Changes to the original predefined question must not unexpectedly modify questions already used in existing classrooms.

Teacher-created questions must remain associated with their respective owners.

---

## 6. MONSAKUN Game Engine

The game engine is the central feature of the application.

### 6.1 Gameplay

1. Student opens an available level.
2. System displays the mathematical instruction and target operation.
3. System displays available sentence cards.
4. Student arranges cards into the required slots.
5. Student can replace, rearrange, or remove selected cards.
6. Student submits the answer.
7. Backend validates the selected card sequence.
8. System displays feedback.
9. If correct, the system records the score and updates student progress.

### 6.2 Dynamic Question Configuration

Every question supports:

- `operation`: Mathematical operation or target expression.
- `instruction`: Gameplay instruction.
- `required_slots`: Number of cards required.
- `cards`: Available sentence cards.
- `correct_sequences`: All valid answer sequences.
- `hint`: One optional hint.

Do not hardcode card counts, slot counts, or answer configurations in the frontend.

### 6.3 Answer Validation

A question can have more than one correct answer sequence.

The backend validates submitted sequences against all accepted alternatives.

Example:

```json
{
  "required_slots": 3,
  "cards": [
    { "code": "A", "content": "Sentence A" },
    { "code": "B", "content": "Sentence B" },
    { "code": "C", "content": "Sentence C" },
    { "code": "D", "content": "Sentence D" }
  ],
  "correct_sequences": [
    ["A", "B", "C"],
    ["A", "D", "C"]
  ]
}
```

Important:

- Validate answers on the backend.
- Do not expose correct answer sequences to the student frontend before submission.
- Accept any valid alternative sequence.
- Prevent duplicate or invalid card selections.
- Preserve the exact order of selected cards.

---

## 7. Hint System

Each question has exactly ONE optional hint.

### Teacher Management

- Teachers can write one hint when creating or editing a question.
- Predefined questions already contain their predefined hints when available.
- When a teacher copies a predefined question, its hint is copied as well.
- Teachers can edit the copied hint.
- Hints must be specific to the mathematical reasoning of the corresponding question.

### Student Interaction

1. Student submits an incorrect answer.
2. After the first incorrect attempt, the application displays a hint button near the gameplay area if a hint exists.
3. Student chooses to open the hint.
4. A popup or modal displays the question's hint.
5. Student closes the popup and continues solving the question.

Rules:

- The hint must not appear automatically.
- The student must explicitly click the hint button.
- The same hint remains accessible on subsequent attempts.
- There are no progressive or multiple hints.
- If no hint exists, do not display the hint button.
- The hint does not directly reveal the correct answer.
- Using a hint does not directly reduce points.

The hint is stored as a single optional text field associated with the question. A separate hint table is unnecessary for this version.

---

## 8. Student Classroom Access

Students do not have individual login accounts.

### Join Classroom

1. Student opens the Join Classroom page.
2. Student enters the classroom code provided by the teacher.
3. System validates the classroom code.
4. System displays classroom information.
5. Student enters their name.
6. System creates a student record and associates it with the classroom.
7. System creates a student session.
8. Student is redirected to the student dashboard.

### Student Access Rules

- Students do not need email addresses.
- Students do not need passwords or PINs.
- Each student can only belong to one classroom at a time.
- A student must leave their existing classroom before joining another classroom.
- Student identity and progress must be preserved across sessions on the same device.
- A student must not be able to access another classroom by manipulating frontend parameters.
- Student sessions must be managed securely by the backend.

Student access uses a simplified session mechanism instead of a full individual authentication system.

Student records and classroom memberships must be stored in the database so that their progress and scores remain available.

---

## 9. Level Progression

Levels must be completed sequentially.

Rules:

- The first published level is initially available.
- The next level remains locked until all required questions in the current level are completed.
- Completing a question means answering it correctly at least once.
- Incorrect answers do not permanently block progression.
- Completed questions can be replayed.
- Replaying questions must not reduce existing achievement points.
- Progress must persist across sessions.

Progress must be tracked individually for each student within their classroom.

All progression decisions must be validated on the backend.

---

## 10. Scoring System

The scoring system is simplified to emphasize the number of questions successfully completed.

Rules:

- Each successfully completed question awards 100 achievement points.
- Incorrect attempts do not generate achievement points.
- Only the first successful completion of a question awards points.
- Replaying an already completed question does not increase the total achievement score.
- All attempts are stored as historical records.
- Student scores are calculated from completed questions.
- Using a hint does not reduce achievement points.

The total classroom score is calculated from the number of successfully completed questions.

This approach keeps scoring simple and makes student progress easier to understand.

---

## 11. Classroom Leaderboard

The application provides classroom-level leaderboards only.

No global leaderboard is required.

Leaderboard ranking criteria:

1. Total achievement points.
2. Number of completed questions.
3. Total incorrect attempts as a tie-breaker.
4. Completion time as the final tie-breaker.

Leaderboard rules:

- Students can view the leaderboard of their own classroom.
- Teachers can view the leaderboard of their classrooms.
- Students cannot access leaderboards from other classrooms.
- Rankings must use actual database records.
- Students with more completed questions receive higher scores.

The leaderboard is intended to encourage participation and provide a simple overview of student achievement.

---

## 12. Student Progress Tracking

The application provides basic progress tracking instead of a complex analytics system.

### Student Progress

Students can view:

- Total completed questions.
- Total achievement points.
- Current accessible level.
- Completed levels.
- Question completion status.
- Personal gameplay history.

### Teacher Progress Monitoring

Teachers can view:

- List of students in their classrooms.
- Individual student scores.
- Completed questions.
- Level completion status.
- Number of attempts.
- Basic student progress.

There is no dedicated advanced analytics dashboard.

All displayed progress must be derived from actual database records.

Do not hardcode statistics or use mock values in production interfaces.

---

## 13. UI/UX Design Direction

The visual identity of MONSAKUN combines a colorful, playful children's educational experience with a clean and structured teacher interface.

The application must have two distinct interface experiences:

1. Student Interface.
2. Teacher Management Interface.

Both interfaces share the same brand identity, but their layouts, navigation, visual density, and interaction patterns must differ according to their users.

### 13.1 Visual References

Use the provided visual references as the primary design inspiration.

**Reference 1: KidoTV Website**

- Colorful purple background.
- Bright accent colors.
- White rounded content cards.
- Large visual sections.
- Playful buttons.
- Clear visual hierarchy.
- Rounded and friendly composition.

**Reference 2: Cute 2D Stickers**

- Colorful kawaii-style illustrations.
- Simple shapes.
- Friendly expressions.
- Flat 2D appearance.
- Bright pastel and saturated colors.
- Suitable as decorative assets for children.

References provide visual direction, not elements to copy exactly.

Do not reproduce the KidoTV logo, brand identity, characters, or exact page layout.

### 13.2 Typography

Primary font: **Fredoka**.

Use Fredoka for:

- Headings.
- Page titles.
- Student navigation.
- Game instructions.
- Buttons.
- Important scores and achievements.

A complementary readable sans-serif font can be used for teacher tables and supporting text if necessary.

Typography must remain readable on desktop, tablets, and smaller screens.

### 13.3 Color Palette

Suggested starting palette:

| Token | Color | Usage |
|---|---|---|
| Primary Purple | `#A51BB4` | Main brand color |
| Deep Violet | `#6827C7` | Background accents |
| Yellow | `#FFC928` | Primary highlights and CTAs |
| Coral Red | `#F45B5B` | Errors and playful accents |
| Sky Blue | `#438FE8` | Secondary actions |
| Green | `#19B98C` | Success and positive feedback |
| White | `#FFFFFF` | Cards and content surfaces |
| Background | `#F7F5FC` | Light page backgrounds |
| Text Dark | `#333344` | Primary text |
| Text Muted | `#777788` | Secondary text |

Colors may be refined during design exploration, but the overall identity should remain colorful, bright, and friendly.

Do not use every accent color simultaneously in every component. Maintain visual hierarchy and sufficient contrast.

### 13.4 Illustration and Sticker System

MONSAKUN does NOT have a dedicated mascot.

Instead, use a collection of cute 2D decorative stickers inspired by the supplied reference image.

Sticker characteristics:

- Flat 2D illustrations.
- Cute kawaii appearance.
- Simple geometric shapes.
- Rounded forms.
- Friendly facial expressions.
- Colorful pastel and saturated colors.
- No realistic 3D rendering.
- No excessive gradients or dimensional effects.

Possible sticker objects:

- Stars.
- Flowers.
- Clouds.
- Frogs.
- Hearts.
- Pencils.
- Apples.
- Ducks.
- Butterflies.
- Fruits.
- Rainbows.
- Balloons.
- Other friendly everyday objects.

Sticker usage:

- Landing page decorations.
- Empty states.
- Student dashboard sections.
- Level completion.
- Achievement feedback.
- Loading states.
- Gameplay feedback.
- Decorative backgrounds.

Stickers are decorative visual assets, not functional characters or a permanent mascot.

Use illustrations selectively. Do not overload gameplay screens with decorations that distract students from mathematical tasks.

### 13.5 Card and Component Style

Follow the playful card style from the KidoTV reference.

Characteristics:

- White or light-colored surfaces.
- Rounded corners.
- Soft and subtle shadows.
- Clear separation between sections.
- Bright accent buttons.
- Colorful visual indicators.
- Comfortable padding.
- Simple and readable layouts.

Student cards can use stronger colors and decorative elements.

Teacher cards should remain more restrained and professional.

Avoid excessive glassmorphism, heavy gradients, 3D effects, or complicated visual effects.

### 13.6 Student Interface

The student interface must be designed specifically for elementary school students.

Its main characteristics:

- No sidebar navigation.
- No complex administrative navigation.
- Colorful and playful visual presentation.
- Large clickable elements.
- Clear labels and simple language.
- Friendly illustrations and decorative stickers.
- Touch-friendly interaction.
- Responsive desktop and tablet layouts.

#### Student Dashboard

The student dashboard must work as the central navigation hub.

Suggested dashboard structure:

**Header**
- MONSAKUN logo.
- Student name.
- Classroom information.
- Profile or session actions when needed.

**Welcome Section**
- Friendly greeting.
- Student name.
- Short motivational message.
- Optional decorative stickers.

**Main Menu**
- Play / Continue Learning.
- My Progress.
- Levels.
- Leaderboard.

**Progress Section**
- Current level.
- Completed levels.
- Total completed questions.
- Achievement points.

Do not use a sidebar for student pages.

#### Student Gameplay

Gameplay must prioritize the MONSAKUN card-arrangement interaction.

Design requirements:

- Large and readable question text.
- Clear operation display.
- Sentence cards with sufficient spacing.
- Clearly visible answer slots.
- Distinct drag-and-drop states.
- Easy card replacement and removal.
- Clear submit button.
- Friendly correct/incorrect feedback.
- Hint button displayed after the first incorrect attempt.
- Hint popup that is easy to understand and close.

The gameplay interface must remain uncluttered even when decorative stickers are used.

#### Responsive Student Experience

The student experience must support:

- Desktop browsers.
- Tablets.
- Mobile browsers.

Tablet layouts should receive particular attention because they are suitable for classroom activities.

Prioritize touch interactions and appropriately sized cards and controls.

### 13.7 Teacher Interface

Teachers use a management-oriented dashboard layout with sidebar navigation.

Visual direction:

- Clean and professional.
- Structured information hierarchy.
- Light backgrounds.
- White cards.
- Consistent purple brand accents.
- Readable tables and forms.
- Subtle decorative elements.
- Minimal sticker usage.

#### Management Layout

Suggested layout:

- Sidebar navigation on the left.
- Top header with page title and profile menu.
- Main content area.
- Breadcrumbs where useful.
- Responsive sidebar behavior.

#### Teacher Pages

- Teacher dashboard.
- Classroom management.
- Classroom details.
- Student management.
- Level management.
- Question management.
- Question editor.
- Question preview.
- Student progress.
- Classroom leaderboard.

There is no separate Admin dashboard.

### 13.8 Motion and Animation

Use Motion for subtle, meaningful animations.

Suggested interactions:

- Card hover and press feedback.
- Page transitions.
- Modal transitions.
- Level unlocking.
- Correct answer feedback.
- Incorrect answer feedback.
- Score changes.
- Achievement animations.
- Student dashboard card interactions.

Avoid excessive animation that interferes with gameplay or causes unnecessary distraction.

Use dnd-kit for drag-and-drop interactions.

### 13.9 Accessibility and Usability

- Maintain readable typography.
- Use sufficient color contrast.
- Do not communicate status using color alone.
- Use large interactive targets for students.
- Provide visible interaction feedback.
- Ensure keyboard accessibility where appropriate.
- Support touch interactions.
- Avoid overly complex navigation.
- Use simple language appropriate for elementary school students.

---

## 14. Suggested Page Structure

### Public Pages

- `/`
- `/login`
- `/register`
- `/join`

### Teacher Pages

- `/teacher/dashboard`
- `/teacher/classrooms`
- `/teacher/classrooms/[id]`
- `/teacher/classrooms/[id]/students`
- `/teacher/classrooms/[id]/levels`
- `/teacher/classrooms/[id]/levels/[levelId]`
- `/teacher/questions`
- `/teacher/questions/create`

### Student Pages

- `/student/dashboard`
- `/student/levels`
- `/student/play/[questionId]`
- `/student/results/[attemptId]`
- `/student/progress`
- `/student/leaderboard`

Routes are suggestions and can be refined during UI/UX planning.

Students enter the application through `/join` using a classroom code and student name. Student sessions are managed automatically by the backend.

---

## 15. Security and Data Integrity

The application must implement basic but sufficient security measures.

Requirements:

- Supabase Auth for teacher authentication.
- Role separation between teacher and student access.
- Supabase Row Level Security.
- Classroom ownership validation.
- Student classroom membership validation.
- Secure student session management.
- Backend answer validation.
- Protection of answer keys.
- Server-side score calculation.
- Server-side level progression validation.
- Input validation with Zod.
- Safe API authorization.

Teachers must only be able to:

- Access their own classrooms.
- Manage their own students.
- Manage their own levels.
- Manage their own custom questions.
- View progress and leaderboard data from their own classrooms.

Students must never be able to:

- Modify their own scores directly.
- Unlock levels manually.
- Access another classroom's private information.
- Retrieve correct answer keys before submission.
- Modify questions.
- Access teacher management endpoints.

Use RLS policies that enforce these ownership and membership rules without introducing unnecessary complexity.

Never expose Supabase service-role credentials to the frontend.

---

## 16. Development Priorities

### Phase 1 — Project Foundation

- Next.js setup.
- TypeScript configuration.
- Tailwind CSS and shadcn/ui.
- Supabase setup.
- Database initialization.
- Global design tokens.
- Font integration.

### Phase 2 — Authentication and Classroom Access

- Teacher registration and login.
- Teacher session handling.
- Student classroom joining.
- Student session management.
- Basic role-based authorization.
- RLS policies.

### Phase 3 — Classroom Management

- Create classroom.
- Generate classroom code.
- Join classroom.
- Manage classroom members.
- Enforce one classroom per student.

### Phase 4 — Level Management

- Create levels.
- Reorder levels.
- Edit level information.
- Publish and manage levels.

### Phase 5 — Question Management

- Predefined questions from database seed data.
- Browse and preview predefined questions.
- Copy predefined questions into classroom levels.
- Custom question creation and editing.
- Dynamic cards and slots.
- Multiple correct answer sequences.
- Single optional hint.
- Question preview.

### Phase 6 — MONSAKUN Game Engine

- Dynamic question rendering.
- Drag and drop.
- Card arrangement.
- Answer submission.
- Backend validation.
- Correct/incorrect feedback.
- Hint popup.

### Phase 7 — Scoring and Progression

- Attempt history.
- Achievement point calculation.
- Question completion tracking.
- Level completion.
- Sequential level unlocking.
- Student progress.

### Phase 8 — Leaderboard

- Classroom leaderboard.
- Student leaderboard view.
- Teacher leaderboard view.
- Ranking calculation.

### Phase 9 — UI Polish and Testing

- Animations.
- Responsive design.
- Accessibility.
- Gameplay testing.
- Security testing.
- Classroom simulation.

---

## 17. Final Product Scope

The final application must prioritize three core capabilities:

1. Teachers can dynamically create classrooms, levels, and MONSAKUN questions using predefined or custom questions.
2. Students can join classrooms easily and play MONSAKUN through an interactive card-arrangement experience.
3. Teachers and students can monitor learning progress through completed questions, achievement points, and classroom leaderboards.

MONSAKUN is developed as a web programming project with an emphasis on:

- React and Next.js component development.
- Frontend and backend integration.
- CRUD operations.
- REST API implementation.
- PostgreSQL database integration.
- Authentication and session management.
- Interactive drag-and-drop gameplay.

Do not expand the application into an LMS, general-purpose learning management system, or multi-subject educational platform.

MONSAKUN remains focused on arithmetic word-problem construction and mathematical reasoning through the Problem Posing approach.

All implementation decisions must remain consistent with this plan unless explicitly revised by the project owner.