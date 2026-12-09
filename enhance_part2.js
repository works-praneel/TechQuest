function getTopicDetail(topic) {
  const key = topic.toLowerCase();
  if (topicDetails[key]) return topicDetails[key];
  const variants = [key.replace(/\s+/g, ' '), key.replace(/-/g, ' '), key.replace(/_/g, ' ')];
  for (const v of variants) { if (topicDetails[v]) return topicDetails[v]; }
  return `${topic.charAt(0).toUpperCase() + topic.slice(1)} is a fundamental concept.`;
}

function getTopicApplication(subjectId, topic) {
  return `applying ${topic} in ${curriculum[subjectId]?.name || subjectId}`;
}

function getTopicPitfall(topic) {
  const pitfalls = {
    'distributed ledger': 'assuming immediate finality',
    'smart contracts': 'reentrancy vulnerabilities',
    'mqtt': 'not handling QoS 1/2 properly',
    'sensors': 'ignoring calibration and drift',
    'cia triad': 'focusing only on confidentiality',
    'owasp top 10': 'treating it as a checklist',
    'ci/cd': 'skipping tests for speed',
    'kubernetes': 'not setting resource limits',
    'scrum': 'treating ceremonies as rituals',
    'big o': 'ignoring constant factors',
    'dynamic programming': 'exponential space complexity',
    'solid': 'over-engineering simple cases',
    'tcp/ip': 'assuming reliable delivery',
    'cap theorem': 'claiming CA systems exist',
    'type systems': 'using `any` everywhere',
    'transformers': 'ignoring context limits',
    'rag': 'poor chunking strategy',
    'react': 'infinite loops without guards',
    'testing pyramid': 'inverted pyramid (too many E2E)',
    'race conditions': 'assuming thread-safe libraries',
    'testability': 'testing implementation details',
  };
  return pitfalls[topic.toLowerCase()] || 'overlooking edge cases';
}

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
  return `Master ${topic} to build robust ${curriculum[subjectId]?.name?.toLowerCase() || subjectId} systems`;
}

function getRealWorldApplication(subjectId) {
  return SUBJECT_APPLICATIONS[subjectId] || 'Applying these concepts to solve real-world engineering challenges.';
}

function getCommonPitfalls(topics) {
  return topics.map(t => `- **${t.charAt(0).toUpperCase() + t.slice(1)}**: ${getTopicPitfall(t)}`).join('\n');
}

function getResources(subjectId) {
  return ['- Official documentation', '- Academic papers', '- Industry best practices', '- Open source implementations'].join('\n');
}

function getTools(subjectId) {
  return `- ${SUBJECT_TOOLS[subjectId] || 'Industry-standard tools'}`;
}

function getFurtherReading() {
  return ['- "Designing Data-Intensive Applications" by Martin Kleppmann', '- "Clean Architecture" by Robert Martin', '- "Site Reliability Engineering" by Google', '- Domain-specific conferences'].join('\n');
}