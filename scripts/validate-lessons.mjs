// Usage: node scripts/validate-lessons.mjs dsa
// Checks every content/<subject>/*.md file and runs its Python blocks.
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const subject = process.argv[2];
if (!subject) throw new Error('usage: node scripts/validate-lessons.mjs <subject>');
const python = process.platform === 'win32' ? 'python' : 'python3';
const sections = ['## Explanation', '## Worked example', '## Code', '## Common mistakes', '## Exercise', '### Solution'];
const seen = new Map();
let failures = 0;
const fail = (file, message) => {
  failures += 1;
  console.error(`FAIL ${file}: ${message}`);
};

for (const file of readdirSync(`content/${subject}`).filter((f) => f.endsWith('.md'))) {
  const text = readFileSync(`content/${subject}/${file}`, 'utf8').replace(/\r\n/g, '\n');
  for (const s of sections) if (!text.includes(`\n${s}`)) fail(file, `missing "${s}"`);

  const prose = text.replace(/^---[\s\S]*?---/, '').replace(/```[\s\S]*?```/g, '');
  const words = prose.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
  if (words < 600 || words > 900) fail(file, `${words} words (needs 600-900, code excluded)`);

  for (const p of prose.split('\n\n').map((x) => x.trim()).filter((x) => x.length > 120)) {
    if (seen.has(p)) fail(file, `paragraph repeated from ${seen.get(p)}`);
    seen.set(p, file);
  }

  const blocks = [...text.matchAll(/```python\n([\s\S]*?)```(?:\s*```output\n([\s\S]*?)```)?/g)];
  if (blocks.length === 0) fail(file, 'no Python code');
  blocks.forEach(([, code, expected], i) => {
    if (expected === undefined) return fail(file, `code block ${i + 1} has no output block`);
    try {
      const actual = execFileSync(python, ['-c', code], { encoding: 'utf8', timeout: 10000 }).replace(/\r\n/g, '\n');
      if (actual.trim() !== expected.trim()) fail(file, `code block ${i + 1} printed:\n${actual}`);
    } catch (error) {
      fail(file, `code block ${i + 1} crashed: ${error.message}`);
    }
  });
  try {
    const quiz = JSON.parse(readFileSync(`content/${subject}/${file.replace(/\.md$/, '.quiz.json')}`, 'utf8'));
    const bad = quiz.length !== 5 || quiz.some((q) => !q.question || new Set(q.options).size !== 4 || ![0, 1, 2, 3].includes(q.answer));
    if (bad) fail(file, 'quiz needs 5 questions, each with 4 different options and an answer from 0 to 3');
  } catch (error) {
    fail(file, `quiz file problem: ${error.message}`);
  }
  console.log(`${file}: ${words} words, ${blocks.length} code blocks`);
}
process.exit(failures ? 1 : 0);
