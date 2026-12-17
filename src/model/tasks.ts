import type { Task } from './types';

// Four short tasks, each with the wrong answers that point to a specific mistake,
// stepped hints, and one explanation per learner state.
export const TASKS: Task[] = [
  {
    id: 'lin-1',
    prompt: 'Solve for x:  3x + 5 = 20',
    answer: '5',
    misconceptions: { '25/3': 'added 5 instead of subtracting it', '8.33': 'added 5 instead of subtracting it', '15': 'stopped before dividing by 3' },
    hints: ['What can you do to both sides to get 3x alone?', 'Subtract 5 from both sides: 3x = 15.', 'Now divide both sides by 3.'],
    explanations: {
      missing_knowledge: 'An equation is a balance: whatever you do to one side, you do to the other. Take away 5 on both sides (3x = 15), then share both sides by 3 (x = 5).',
      anxiety: 'One small step at a time. First only this: what is 20 − 5? Write that down, and we will do the next step together.',
      no_self_monitoring: 'Check your answer by putting it back in: 3 · x + 5 — does it make 20? If not, look at which step changed the number.',
    },
  },
  {
    id: 'lin-2',
    prompt: 'Solve for x:  2(x − 4) = 10',
    answer: '9',
    misconceptions: { '7': 'multiplied only the x by 2, not the 4', '1': 'subtracted 4 instead of adding it' },
    hints: ['The 2 multiplies everything in the brackets.', '2(x − 4) = 2x − 8.', 'Solve 2x − 8 = 10.'],
    explanations: {
      missing_knowledge: 'The number in front of a bracket multiplies every term inside: 2(x − 4) = 2x − 8. Then 2x = 18 and x = 9.',
      anxiety: 'Start with the brackets only. What is 2 times 4? That is the only thing to work out right now.',
      no_self_monitoring: 'Put your answer back in: 2 · (x − 4). Does it give 10? This catches the most common slip here.',
    },
  },
  {
    id: 'frac-1',
    prompt: 'Add:  1/2 + 1/3',
    answer: '5/6',
    misconceptions: { '2/5': 'added the tops and the bottoms', '2/6': 'kept the denominator but did not convert the numerators' },
    hints: ['Fractions need the same denominator before you add them.', 'Both 2 and 3 fit into 6.', '1/2 = 3/6 and 1/3 = 2/6.'],
    explanations: {
      missing_knowledge: 'You can only add pieces of the same size. Cut both into sixths: 1/2 = 3/6 and 1/3 = 2/6, so together 5/6.',
      anxiety: 'Picture a pizza in 6 slices. Half the pizza is how many slices? Just that number for now.',
      no_self_monitoring: 'Quick check: is your answer bigger than 1/2? It should be, because you added something to 1/2.',
    },
  },
  {
    id: 'lin-3',
    prompt: 'Solve for x:  7 − 3x = 1',
    answer: '2',
    misconceptions: { '-2': 'lost the minus sign when dividing', '8/3': 'added 1 instead of subtracting' },
    hints: ['Get the x-term alone first.', 'Subtract 7 from both sides: −3x = −6.', 'Divide both sides by −3.'],
    explanations: {
      missing_knowledge: 'Move the 7 first: −3x = 1 − 7 = −6. Dividing two negative numbers gives a positive one: x = 2.',
      anxiety: 'Signs trip everyone up. Just this step: what is 1 − 7?',
      no_self_monitoring: 'Put it back in: 7 − 3 · x. If you get 13 instead of 1, the sign is the thing to look at.',
    },
  },
];

export function normalise(s: string): string {
  return s.replace(/\s+/g, '').replace(',', '.').toLowerCase();
}
