import { useMemo, useRef, useState } from 'react';
import { TASKS, normalise } from './model/tasks';
import { heuristicModel } from './model/heuristicModel';
import { CLASSMATES } from './model/classroom';
import type { InteractionEvent, LearnerState, StateEstimate } from './model/types';

const model = heuristicModel; // swap for the research model: same estimate(events) interface

const STATE_LABEL: Record<LearnerState, string> = {
  missing_knowledge: 'Missing knowledge',
  anxiety: 'Anxious',
  no_self_monitoring: 'Not checking own work',
  on_track: 'On track',
};
const STATE_HINT: Record<LearnerState, string> = {
  missing_knowledge: 'Show a worked example of the concept.',
  anxiety: 'Offer smaller steps and reassurance.',
  no_self_monitoring: 'Prompt a self-check before moving on.',
  on_track: 'Keep going; offer a harder task.',
};

export default function App() {
  const [view, setView] = useState<'student' | 'teacher'>('student');
  const [events, setEvents] = useState<InteractionEvent[]>(() => [{ kind: 'task_shown', taskId: TASKS[0].id, at: Date.now() }]);
  const log = (e: InteractionEvent) => setEvents((prev) => [...prev, e]);
  const estimate = useMemo(() => model.estimate(events), [events]);

  return (
    <div className="shell">
      <header className="top">
        <div className="brand"><span className="dot" aria-hidden="true" />TrustEdu <small>prototype</small></div>
        <nav className="tabs" aria-label="View">
          <button className={view === 'student' ? 'on' : ''} aria-pressed={view === 'student'} onClick={() => setView('student')}>Student</button>
          <button className={view === 'teacher' ? 'on' : ''} aria-pressed={view === 'teacher'} onClick={() => setView('teacher')}>Teacher</button>
        </nav>
      </header>
      {view === 'student' ? <Student events={events} log={log} estimate={estimate} /> : <Teacher you={events} />}
      <footer className="foot">
        Work sample by Omar Rageh for the HiWi role “UI/UX Design and Web Development”, MPI for Biological Cybernetics. The learner
        model here is a transparent placeholder behind the same interface the real model would use. Not affiliated with TrustEdu.
      </footer>
    </div>
  );
}

function Student({ events, log, estimate }: { events: InteractionEvent[]; log: (e: InteractionEvent) => void; estimate: StateEstimate }) {
  const [i, setI] = useState(0);
  const [value, setValue] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [chat, setChat] = useState<{ from: 'you' | 'tutor'; text: string }[]>([]);
  const [msg, setMsg] = useState('');
  const typed = useRef(false);
  const task = TASKS[i];
  const tailored = estimate.state !== 'on_track' && feedback && !feedback.ok ? task.explanations[estimate.state] : null;

  function check() {
    const v = normalise(value);
    if (!v) return;
    const ok = v === normalise(task.answer);
    const mis = task.misconceptions[v];
    log({ kind: 'answer', taskId: task.id, at: Date.now(), value, correct: ok, misconception: mis });
    setFeedback(ok ? { ok, text: 'Correct. Nice work.' } : { ok, text: mis ? `Not yet. It looks like you ${mis}.` : 'Not yet. Try again, or take a hint.' });
  }
  function next() {
    const n = (i + 1) % TASKS.length;
    setI(n); setValue(''); setHintLevel(0); setFeedback(null); setChat([]); typed.current = false;
    log({ kind: 'task_shown', taskId: TASKS[n].id, at: Date.now() });
  }
  function hint() {
    if (hintLevel >= task.hints.length) return;
    log({ kind: 'hint', taskId: task.id, at: Date.now(), level: hintLevel + 1 });
    setHintLevel(hintLevel + 1);
  }
  function ask() {
    const text = msg.trim();
    if (!text) return;
    log({ kind: 'tutor_message', taskId: task.id, at: Date.now(), text });
    const reply = /scared|nervous|can'?t|stupid|hard|don'?t get/i.test(text)
      ? 'That feeling is normal, and it is not a sign you are bad at maths. Let us do just the first step together.'
      : task.hints[Math.min(hintLevel, task.hints.length - 1)];
    setChat((c) => [...c, { from: 'you', text }, { from: 'tutor', text: reply }]);
    setMsg('');
  }

  return (
    <main className="student">
      <section className="phone" aria-label="Student view">
        <div className="progress" aria-label={`Task ${i + 1} of ${TASKS.length}`}>
          {TASKS.map((t, k) => <span key={t.id} className={k < i ? 'done' : k === i ? 'now' : ''} />)}
        </div>
        <p className="eyebrow">Task {i + 1} of {TASKS.length}</p>
        <h1 className="prompt">{task.prompt}</h1>
        <label className="field">
          <span>Your answer</span>
          <input
            inputMode="text" autoComplete="off" value={value}
            onChange={(e) => { if (!typed.current) { typed.current = true; log({ kind: 'first_input', taskId: task.id, at: Date.now() }); } setValue(e.target.value); }}
            onKeyDown={(e) => e.key === 'Enter' && check()}
          />
        </label>
        <div className="row">
          <button className="primary" onClick={check}>Check</button>
          <button onClick={hint} disabled={hintLevel >= task.hints.length}>Hint {hintLevel ? `(${hintLevel}/${task.hints.length})` : ''}</button>
          {feedback?.ok && <button className="primary" onClick={next}>Next task</button>}
        </div>
        <div aria-live="polite">
          {feedback && <p className={`feedback ${feedback.ok ? 'ok' : 'no'}`}>{feedback.text}</p>}
          {task.hints.slice(0, hintLevel).map((h, k) => <p key={k} className="hint">Hint {k + 1}: {h}</p>)}
          {tailored && <div className="explain"><b>An explanation that fits you</b><p>{tailored}</p></div>}
        </div>
        <div className="tutor">
          <p className="eyebrow">Ask the tutor</p>
          {chat.map((m, k) => <p key={k} className={`bubble ${m.from}`}>{m.text}</p>)}
          <div className="row">
            <input aria-label="Message to the tutor" placeholder="e.g. I don't get the brackets" value={msg} onChange={(e) => setMsg(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ask()} />
            <button onClick={ask}>Send</button>
          </div>
          <p className="small">Demo tutor with scripted replies; in the real platform this is your AI tutor.</p>
        </div>
      </section>
      <aside className="behind" aria-label="What the platform records">
        <h2>Behind the screen</h2>
        <p className="small">What the website stores and what the learner model sees. Try a wrong answer like <code>15</code>, wait before typing, or tell the tutor you are nervous.</p>
        <div className={`state s-${estimate.state}`}>
          <span>Estimated state</span><b>{STATE_LABEL[estimate.state]}</b>
          <span className="small">confidence {Math.round(estimate.confidence * 100)}%</span>
          <ul>{estimate.evidence.map((e, k) => <li key={k}>{e}</li>)}</ul>
        </div>
        <ol className="events">
          {events.slice(-8).reverse().map((e, k) => (
            <li key={k}><code>{e.kind}</code> {e.taskId}{e.kind === 'answer' ? ` · “${e.value}” ${e.correct ? '✓' : '✗'}` : ''}{e.kind === 'hint' ? ` · level ${e.level}` : ''}</li>
          ))}
        </ol>
      </aside>
    </main>
  );
}

function Teacher({ you }: { you: InteractionEvent[] }) {
  const rows = [{ id: 'you', alias: 'You (live)', events: you }, ...CLASSMATES].map((s) => {
    const answers = s.events.filter((e) => e.kind === 'answer');
    const correct = answers.filter((e) => e.kind === 'answer' && e.correct).length;
    return { ...s, est: model.estimate(s.events), answers: answers.length, correct, hints: s.events.filter((e) => e.kind === 'hint').length };
  });
  return (
    <main className="teacher">
      <h1>Class 8b · Linear equations</h1>
      <p className="lead">How each student is doing, and why the platform thinks so. Students appear under pseudonyms.</p>
      <div className="cards">
        {rows.map((r) => (
          <article key={r.id} className={`card s-${r.est.state}`}>
            <header><b>{r.alias}</b><span className="badge">{STATE_LABEL[r.est.state]}</span></header>
            <p className="nums">{r.correct}/{r.answers} correct · {r.hints} hints</p>
            <ul>{r.est.evidence.map((e, k) => <li key={k}>{e}</li>)}</ul>
            <p className="next"><b>Suggested:</b> {STATE_HINT[r.est.state]}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
