import type { InteractionEvent } from './types';

// Three pseudonymous classmates with recorded sessions, so the teacher view has something to show.
// Pseudonyms only: the platform never needs a real name to estimate a learner state.
const t0 = 1_800_000_000_000;
const s = (sec: number) => t0 + sec * 1000;

export const CLASSMATES: { id: string; alias: string; events: InteractionEvent[] }[] = [
  {
    id: 'p-17', alias: 'Fox',
    events: [
      { kind: 'task_shown', taskId: 'frac-1', at: s(0) }, { kind: 'first_input', taskId: 'frac-1', at: s(9) },
      { kind: 'answer', taskId: 'frac-1', at: s(30), value: '2/5', correct: false, misconception: 'added the tops and the bottoms' },
      { kind: 'hint', taskId: 'frac-1', at: s(40), level: 1 }, { kind: 'hint', taskId: 'frac-1', at: s(70), level: 2 },
      { kind: 'answer', taskId: 'frac-1', at: s(95), value: '2/6', correct: false, misconception: 'kept the denominator but did not convert the numerators' },
    ],
  },
  {
    id: 'p-04', alias: 'Heron',
    events: [
      { kind: 'task_shown', taskId: 'lin-1', at: s(0) }, { kind: 'first_input', taskId: 'lin-1', at: s(58) },
      { kind: 'tutor_message', taskId: 'lin-1', at: s(70), text: "I'm scared I get it wrong again" },
      { kind: 'answer', taskId: 'lin-1', at: s(120), value: '5', correct: true },
      { kind: 'task_shown', taskId: 'lin-2', at: s(130) }, { kind: 'first_input', taskId: 'lin-2', at: s(190) },
    ],
  },
  {
    id: 'p-22', alias: 'Otter',
    events: [
      { kind: 'task_shown', taskId: 'lin-2', at: s(0) }, { kind: 'first_input', taskId: 'lin-2', at: s(2) },
      { kind: 'answer', taskId: 'lin-2', at: s(6), value: '7', correct: false, misconception: 'multiplied only the x by 2, not the 4' },
      { kind: 'task_shown', taskId: 'lin-3', at: s(20) }, { kind: 'first_input', taskId: 'lin-3', at: s(22) },
      { kind: 'answer', taskId: 'lin-3', at: s(27), value: '-2', correct: false, misconception: 'lost the minus sign when dividing' },
    ],
  },
];
