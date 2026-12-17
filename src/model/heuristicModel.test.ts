import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heuristicModel } from './heuristicModel.ts';
import { CLASSMATES } from './classroom.ts';
import type { InteractionEvent } from './types.ts';

const est = (events: InteractionEvent[]) => heuristicModel.estimate(events);
const at = (s: number) => 1_000_000 + s * 1000;

test('no answers yet: on track, low confidence', () => {
  const e = est([{ kind: 'task_shown', taskId: 't', at: at(0) }]);
  assert.equal(e.state, 'on_track'); assert.ok(e.confidence < 0.3);
});
test('correct answers keep a student on track', () => {
  assert.equal(est([{ kind: 'task_shown', taskId: 't', at: at(0) }, { kind: 'answer', taskId: 't', at: at(30), value: '5', correct: true }]).state, 'on_track');
});
test('known mistake patterns point to missing knowledge', () => assert.equal(est(CLASSMATES[0].events).state, 'missing_knowledge'));
test('worried tutor messages and long pauses point to anxiety', () => assert.equal(est(CLASSMATES[1].events).state, 'anxiety'));
test('fast wrong answers without hints point to no self-monitoring', () => assert.equal(est(CLASSMATES[2].events).state, 'no_self_monitoring'));
test('every estimate explains itself', () => {
  for (const c of CLASSMATES) assert.ok(est(c.events).evidence.length > 0);
});
test('confidence stays below 0.9', () => {
  const many: InteractionEvent[] = [{ kind: 'task_shown', taskId: 't', at: at(0) }];
  for (let k = 0; k < 20; k++) many.push({ kind: 'answer', taskId: 't', at: at(1 + k), value: '7', correct: false, misconception: 'x' });
  assert.ok(est(many).confidence <= 0.9);
});
