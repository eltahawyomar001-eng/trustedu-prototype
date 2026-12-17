// What the platform records while a student works, and what a learner model returns.

export type InteractionEvent =
  | { kind: 'task_shown'; taskId: string; at: number }
  | { kind: 'first_input'; taskId: string; at: number }
  | { kind: 'answer'; taskId: string; at: number; value: string; correct: boolean; misconception?: string }
  | { kind: 'hint'; taskId: string; at: number; level: number }
  | { kind: 'tutor_message'; taskId: string; at: number; text: string };

/** The three hidden reasons for struggling that the project names. */
export type LearnerState = 'missing_knowledge' | 'anxiety' | 'no_self_monitoring' | 'on_track';

export interface StateEstimate {
  state: LearnerState;
  confidence: number; // 0..1
  evidence: string[]; // plain-language reasons, shown to teachers
}

/** The one interface the website needs from the research model; swap the demo heuristic for the real one. */
export interface LearnerModel {
  estimate(events: InteractionEvent[]): StateEstimate;
}

export interface Task {
  id: string;
  prompt: string;
  answer: string;
  misconceptions: Record<string, string>; // wrong answer -> which mistake it suggests
  hints: string[];
  explanations: Record<Exclude<LearnerState, 'on_track'>, string>;
}
