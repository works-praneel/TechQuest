# Writing lessons

`content/dsa/dsa-101.md` to `dsa-105.md` and their `.quiz.json` files are the approved pattern. Match their depth and headings.

## Prompt for Cline (one batch of 5 per task)

```text
Read content/LESSON_GUIDE.md, content/dsa/dsa-101.md and content/dsa/dsa-101.quiz.json.
Write lessons <FIRST-ID> to <LAST-ID> for subject <SLUG>, on branch phase-3-learning-loop. Do not merge.
First list a distinct topic for each ID and wait for my approval.
Then, one lesson at a time, create content/<SLUG>/<ID>.md and <ID>.quiz.json.
Do not open apps/web/src/data/lessons.json and do not write SQL by hand.
When all 5 exist run, and paste the real output of:
  node scripts/validate-lessons.mjs <SLUG>
  node scripts/build-lessons.mjs <SLUG> <ID> <ID> <ID> <ID> <ID>
  pnpm --filter @techquest/web build
Fix validator failures without editing the scripts. Commit and push. Say NOT RUN for anything you did not run.
```

## Rules

- 600 to 900 words outside code blocks, plain text symbols (no LaTeX).
- Each Python block runs on its own and is followed by a fenced `output` block with its real output.
- The solution tests itself with `assert`, including edge cases.
- Quiz: 5 questions, 4 options, exactly one correct, `answer` is the 0-based index.
- The validator cannot tell whether facts or quiz answers are right. Review them.

Add a ```mermaid diagram wherever one genuinely explains something (a process, structure or comparison), especially in theory subjects. Keep node labels short and in quotes.

## Exercises (all subjects)
The app shows everything from `## Exercise` on in the Code Lab, not in the lesson. The solution stays locked for 5 minutes or until the tests pass.
- Coding exercise: name the function in the exercise text. In `### Solution`, the first python block holds the functions or classes followed by the tests (`assert` statements). The app turns the functions into empty starters and runs the tests against the learner's code.
- Theory exercise: give a scenario or question, and a model answer under `### Solution` with no python block.
