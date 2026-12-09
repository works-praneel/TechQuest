function getCorrectAnswer(topic) {
  const answers = {
    'distributed ledger': 'Replicated across multiple nodes with consensus',
    'immutability': 'Data cannot be altered without detection',
    'consensus': 'Agreement on ledger state across nodes',
    'mqtt': 'Lightweight pub/sub protocol for constrained devices',
    'sensors': 'Convert physical phenomena to electrical signals',
    'cia triad': 'Confidentiality, Integrity, Availability',
    'ci/cd': 'Automated build, test, and deploy pipeline',
    'kubernetes': 'Container orchestration platform',
    'scrum': 'Framework with roles, events, and artifacts',
    'big o': 'Upper bound of algorithm complexity',
    'dynamic programming': 'Optimal substructure + overlapping subproblems',
    'transformers': 'Self-attention mechanism for parallel processing',
    'rag': 'Combines retrieval with generation',
    'testing pyramid': 'Many unit, fewer integration, few E2E tests',
    'race conditions': 'Timing-dependent concurrent access bugs',
  };
  return answers[topic.toLowerCase()] || 'Core concept in the domain';
}

function getWrongAnswer(topic, variant) {
  const wrong = {
    'distributed ledger': ['Centralized database', 'Immutable but not distributed'],
    'immutability': ['Data can be easily modified', 'Only applies to blockchain'],
    'consensus': ['Majority vote without crypto', 'Single leader decides'],
    'mqtt': ['Heavy HTTP protocol', 'Only works on TCP'],
    'sensors': ['Only digital output', 'No calibration needed'],
    'cia triad': ['Confidentiality, Integrity, Auth', 'Confidentiality, Integrity, Authz'],
    'ci/cd': ['Manual deployment', 'CI only'],
    'kubernetes': ['VM manager', 'Only stateless apps'],
    'scrum': ['Waterfall', 'No defined roles'],
    'big o': ['Exact runtime', 'Lower bound only'],
    'dynamic programming': ['Greedy', 'Divide and conquer'],
    'transformers': ['RNN with attention', 'CNN for sequences'],
    'rag': ['Fine-tuning only', 'Prompt engineering only'],
    'testing pyramid': ['Many E2E, few unit', 'Only integration'],
    'race conditions': ['Deterministic bugs', 'Only multi-process'],
  };
  const arr = wrong[topic.toLowerCase()] || ['Incorrect A', 'Incorrect B'];
  return arr[variant] || 'Incorrect answer';
}

function getCorrectAnswerExplanation(topic) {
  return `This is the defining characteristic of ${topic}.`;
}

function generateQuizQuestions(lessonId, topics) {
  return topics.slice(0, 3).map((topic, i) => {
    return `### Question ${i + 1}\n\n**What is a key characteristic of ${topic}?**\n\nA) ${getWrongAnswer(topic, 0)}\nB) ${getCorrectAnswer(topic)}\nC) ${getWrongAnswer(topic, 1)}\nD) ${getWrongAnswer(topic, 2)}\n\n> **Correct Answer: B** — ${getCorrectAnswerExplanation(topic)}`;
  }).join('\n\n');
}