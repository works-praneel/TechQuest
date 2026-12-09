function getTopicDetail(topic) {
  const key = topic.toLowerCase();
  if (topicDetails[key]) return topicDetails[key];
  return topic.charAt(0).toUpperCase() + topic.slice(1) + ' is a fundamental concept. Understanding this concept is crucial for mastery.';
}

function getTopicApplication(subjectId, topic) {
  return 'solving real-world ' + subjectId + ' challenges';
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
    'type systems': 'using any everywhere',
    'transformers': 'ignoring context limits',
    'rag': 'poor chunking strategy',
    'react': 'infinite loops without guards',
    'testing pyramid': 'inverted pyramid (too many E2E)',
    'race conditions': 'assuming thread-safe libraries',
    'testability': 'testing implementation details',
  };
  return pitfalls[topic.toLowerCase()] || 'overlooking edge cases';
}