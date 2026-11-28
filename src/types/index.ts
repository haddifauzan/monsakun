export * from "./database";

/**
 * Domain-specific card model for student gameplay and problem posing.
 */
export interface SentenceCard {
  id: string;
  code: string;
  content: string;
  position: number;
}

/**
 * Slot representation in the drag-and-drop answer zone.
 */
export interface AnswerSlot {
  slotPosition: number;
  cardId: string | null;
}

/**
 * Client-safe question data payload for student gameplay.
 * Notice: Correct answer signatures are omitted to prevent client-side inspection.
 */
export interface PlayableQuestion {
  id: string;
  levelQuestionId: string;
  position: number;
  operationExpression: string;
  instruction: string;
  requiredSlots: number;
  hint: string | null;
  cards: SentenceCard[];
}

/**
 * Attempt submission payload sent from student client to REST API.
 */
export interface AttemptSubmissionPayload {
  levelQuestionId: string;
  submittedCardIds: string[];
}

/**
 * Server evaluation response returned to student after an attempt is processed.
 */
export interface AttemptEvaluationResult {
  isCorrect: boolean;
  scoreAwarded: number;
  attemptNumber: number;
  isCompleted: boolean;
  bestScore: number;
  hint?: string | null;
}

/**
 * Verified student session payload stored in HTTP-only cookie or session storage.
 */
export interface StudentSession {
  id: string;
  name: string;
  classroomId: string;
  classroomCode: string;
  classroomName: string;
  sessionToken: string;
}
