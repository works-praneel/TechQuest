function getTopicBestPractice(topic) {
  const practices = {
    'distributed ledger': 'wait for sufficient confirmations',
    'smart contracts': 'use established patterns (OpenZeppelin)',
    'mqtt': 'use QoS 1 for critical messages',
    'sensors': 'implement sensor fusion',
    'cia triad': 'apply defense in depth',
    'owasp top 10': 'integrate security in SDLC',
    'ci/cd': 'fail fast, fix fast',
    'kubernetes': 'define requests/limits for all pods',
    'scrum': 'focus on outcomes, not output',
    'big o': 'profile before optimizing',
    'dynamic programming': 'identify state and transitions clearly',
    'solid': 'apply pragmatically, not dogmatically',
    'tcp/ip': 'handle partial reads/writes',
    'cap theorem': 'choose consistency model per use case',
    'type systems': 'enable strict mode',
    'transformers': 'use KV caching for inference',
    'rag': 'implement hybrid search + reranking',
    'react': 'limit max iterations',
    'testing pyramid': 'invest in unit and contract tests',
    'race conditions': 'use immutable data structures',
    'testability': 'test behavior, not implementation',
  };
  return practices[topic.toLowerCase()] || 'follow established patterns';
}

function getTopicSummary(subjectId, topic) {
  const subject = curriculum[subjectId];
  return 'Master ' + topic + ' to build robust ' + (subject?.name?.toLowerCase() || subjectId) + ' systems';
}

function getRealWorldApplication(subjectId) {
  return SUBJECT_APPLICATIONS[subjectId] || 'Applying these concepts to solve real-world engineering challenges.';
}

function getCommonPitfalls(topics) {
  return topics.map(t => '- **' + t.charAt(0).toUpperCase() + t.slice(1) + '**: ' + getTopicPitfall(t)).join('\n');
}

function getResources(subjectId) {
  return '- Official documentation for relevant technologies\n- Academic papers and research publications\n- Industry best practice guides\n- Open source reference implementations';
}

function getTools(subjectId) {
  return '- ' + (SUBJECT_TOOLS[subjectId] || 'Industry-standard tools for this domain');
}

function getFurtherReading() {
  return '- **Designing Data-Intensive Applications** by Martin Kleppmann\n- **Clean Architecture** by Robert Martin\n- **Site Reliability Engineering** by Google\n- Domain-specific conferences and journals';
}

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
    'distributed ledger': ['Centralized database with single authority', 'Immutable but not distributed'],
    'immutability': ['Data can be easily modified', 'Only applies to blockchain'],
    'consensus': ['Majority vote without cryptography', 'Single leader decides everything'],
    'mqtt': ['Heavy HTTP-based protocol', 'Only works on TCP'],
    'sensors': ['Only digital output', 'No calibration needed'],
    'cia triad': ['Confidentiality, Integrity, Authentication', 'Confidentiality, Integrity, Authorization'],
    'ci/cd': ['Manual deployment process', 'Continuous Integration only'],
    'kubernetes': ['Virtual machine manager', 'Only for stateless apps'],
    'scrum': ['Waterfall methodology', 'No defined roles'],
    'big o': ['Exact runtime in seconds', 'Lower bound only'],
    'dynamic programming': ['Greedy algorithm', 'Divide and conquer only'],
    'transformers': ['RNN with attention', 'CNN for sequences'],
    'rag': ['Fine-tuning only', 'Prompt engineering only'],
    'testing pyramid': ['Many E2E, few unit tests', 'Only integration tests'],
    'race conditions': ['Deterministic bugs', 'Only in multi-process'],
  };
  const arr = wrong[topic.toLowerCase()] || ['Incorrect option A', 'Incorrect option B'];
  return arr[variant % arr.length] || 'Incorrect answer';
}

function getCorrectAnswerExplanation(topic) {
  return 'This is the defining characteristic of ' + topic + '. Understanding this is essential for practical application.';
}

function generateQuizQuestions(lessonId, topics) {
  return topics.slice(0, 3).map((topic, i) => {
    const qNum = i + 1;
    return '### Question ' + qNum + '\n\n**What is a key characteristic of ' + topic + '?**\n\nA) ' + getWrongAnswer(topic, 0) + '\nB) ' + getCorrectAnswer(topic) + '\nC) ' + getWrongAnswer(topic, 1) + '\nD) ' + getWrongAnswer(topic, 2) + '\n\n> **Correct Answer: B** ' + getCorrectAnswerExplanation(topic);
  }).join('\n\n');
}