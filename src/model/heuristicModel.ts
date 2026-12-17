import type { InteractionEvent, LearnerModel, StateEstimate } from './types';

// A deliberately simple, transparent stand-in for the research team's learner model.
// It reads the same events the real model would get, and explains every guess in plain words,
// so the interface and the teacher view can be built and tested before the real model is connected.

const WORRY = /\b(stupid|can'?t|cannot|hard|scared|nervous|confus|don'?t get|hopeless|panic)/i;

export const heuristicModel: LearnerModel = {
  estimate(events: InteractionEvent[]): StateEstimate {
    type Answer = Extract<InteractionEvent, { kind: 'answer' }>;
    const answers = events.filter((e): e is Answer => e.kind === 'answer');
    if (answers.length === 0) return { state: 'on_track', confidence: 0.2, evidence: ['No answers yet.'] };

    const wrong = answers.filter((a) => !a.correct);
    const hints = events.filter((e) => e.kind === 'hint').length;
    const tutor = events.filter((e): e is Extract<InteractionEvent, { kind: 'tutor_message' }> => e.kind === 'tutor_message');
    const worried = tutor.filter((m) => WORRY.test(m.text)).length;

    // time from seeing a task to the first keystroke, and from first keystroke to answer
    const shown = new Map<string, number>();
    const firstInput = new Map<string, number>();
    const pauses: number[] = [];
    const fastWrong: number[] = [];
    for (const e of events) {
      if (e.kind === 'task_shown') shown.set(e.taskId, e.at);
      if (e.kind === 'first_input' && shown.has(e.taskId) && !firstInput.has(e.taskId)) {
        firstInput.set(e.taskId, e.at);
        pauses.push((e.at - shown.get(e.taskId)!) / 1000);
      }
      if (e.kind === 'answer' && !e.correct && shown.has(e.taskId) && (e.at - shown.get(e.taskId)!) / 1000 < 12) fastWrong.push(1);
    }
    const longPauses = pauses.filter((p) => p > 40).length;
    const misconceptions = wrong.filter((a) => a.misconception).length;

    const scores = {
      missing_knowledge: misconceptions * 1.2 + (wrong.length >= 2 && hints >= 2 ? 1 : 0),
      anxiety: worried * 1.5 + longPauses * 1.0,
      no_self_monitoring: fastWrong.length * 1.2 + (wrong.length > 0 && hints === 0 ? 0.8 : 0),
    };
    const [state, score] = (Object.entries(scores) as [keyof typeof scores, number][]).sort((a, b) => b[1] - a[1])[0];
    if (score < 1) {
      return { state: 'on_track', confidence: Math.min(0.9, 0.5 + answers.filter((a) => a.correct).length * 0.1), evidence: [`${answers.length - wrong.length} of ${answers.length} answers correct.`] };
    }
    const evidence: string[] = [];
    if (state === 'missing_knowledge') {
      evidence.push(`${misconceptions} answer${misconceptions === 1 ? '' : 's'} matched a known mistake pattern.`);
      if (hints) evidence.push(`Used ${hints} hint${hints === 1 ? '' : 's'}.`);
    }
    if (state === 'anxiety') {
      if (worried) evidence.push(`${worried} message${worried === 1 ? '' : 's'} to the tutor sounded worried.`);
      if (longPauses) evidence.push(`Waited more than 40 s before starting ${longPauses} task${longPauses === 1 ? '' : 's'}.`);
    }
    if (state === 'no_self_monitoring') {
      evidence.push(`${fastWrong.length} wrong answer${fastWrong.length === 1 ? '' : 's'} given in under 12 s.`);
      if (!hints) evidence.push('No hints used before answering.');
    }
    return { state, confidence: Math.min(0.9, 0.35 + score * 0.15), evidence };
  },
};
