# TrustEdu prototype (work sample)

A small React + TypeScript prototype of the student and teacher views for an adaptive maths learning platform,
built by Omar Rageh as a work sample for the HiWi role "UI/UX Design and Web Development for a Maths Learning
Platform" at the Max Planck Institute for Biological Cybernetics. Live: https://or-previews.vercel.app/trustedu-prototype/

## What it shows
- **Student view** (mobile first): a maths task, answer checking that recognises common mistakes, stepped hints,
  a demo tutor chat, and an explanation chosen for the estimated learner state.
- **Behind the screen**: the interaction events the website records (task shown, first input, answers, hints,
  tutor messages) and the current state estimate with its evidence.
- **Teacher view**: each student under a pseudonym, with the estimated state, the reasons, and a suggested next step.

## The interface to the learner model
`src/model/types.ts` defines `InteractionEvent`, `StateEstimate` and `LearnerModel.estimate(events)`.
`src/model/heuristicModel.ts` is a deliberately simple, explainable placeholder for the research model:
replace it with a client for the real model and the views keep working.

## Run
```
npm install
npm run dev     # local dev server
npm test        # 7 tests for the learner-state logic (Node test runner)
npm run build   # type-check and build
```

Not affiliated with TrustEdu or the Max Planck Society. Demo data only; no real student data.
