export interface Exercise {
  lesson: string;
  prompt: string;
  solution: string;
  solutionCode: string; // empty when the exercise is not a coding one
}

// Lessons end with "## Exercise" and "### Solution"; this works for every subject
export function splitLesson(markdown: string): Exercise {
  const text = markdown.replace(/\r\n/g, '\n').replace(/^---\n[\s\S]*?\n---\n/, '');
  const at = text.indexOf('\n## Exercise');
  if (at < 0) return { lesson: text, prompt: '', solution: '', solutionCode: '' };

  const [prompt = '', solution = ''] = text.slice(at + '\n## Exercise'.length).split('\n### Solution');
  return {
    lesson: text.slice(0, at),
    prompt: prompt.trim(),
    solution: solution.trim(),
    solutionCode: /```python\n([\s\S]*?)```/.exec(solution)?.[1] ?? '',
  };
}
