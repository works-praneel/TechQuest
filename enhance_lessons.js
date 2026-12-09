const fs = require('fs');
const path = require('path');

const curriculum = JSON.parse(fs.readFileSync('curriculum_complete.json', 'utf8'));
const topicDetails = JSON.parse(fs.readFileSync('topic_details_all.json', 'utf8'));

const SUBJECT_APPLICATIONS = {
  blockchain: 'Building DeFi protocols, NFT marketplaces, DAO governance systems, and cross-chain bridges that secure billions in value.',
  iot: 'Deploying industrial monitoring, smart city infrastructure, connected vehicles, and agricultural sensors at massive scale.',
  cybersecurity: 'Defending enterprise networks, conducting penetration tests, building secure architectures, and responding to advanced threats.',
  devops: 'Operating planet-scale systems at companies like Netflix, Uber, and Google with 99.99% availability.',
  agile: 'Leading product teams at Spotify, Amazon, and Microsoft to deliver customer value continuously.',
  dsa: 'Optimizing algorithms at Google, Facebook, and trading firms where microseconds matter.',
  oops: 'Architecting maintainable systems at scale — from operating systems to enterprise applications.',
  networks: 'Designing ISP backbones, data center fabrics, and content delivery networks serving billions.',
  'system-design': 'Architecting systems like Twitter, Uber, Netflix, and WhatsApp that serve hundreds of millions.',
  languages: 'Building compilers, runtimes, and language tools that power the software industry.',
  genai: 'Creating AI assistants, code generators, content creators, and enterprise knowledge systems.',
  'agentic-ai': 'Automating complex workflows: software engineering, research, data analysis, customer support.',
  testing: 'Ensuring quality at scale for mission-critical systems in finance, healthcare, and aerospace.',
  debugging: 'Resolving production incidents at hyperscale — memory leaks, race conditions, performance regressions.',
  'test-design': 'Building test platforms that enable thousands of engineers to ship confidently every day.',
};

const SUBJECT_TOOLS = {
  blockchain: 'Foundry, Hardhat, Solidity, Ethers.js, viem, Tenderly',
  iot: 'ESP-IDF, Zephyr RTOS, MQTT Explorer, Node-RED, InfluxDB, Grafana',
  cybersecurity: 'Burp Suite, Nmap, Metasploit, Wireshark, Volatility, Ghidra',
  devops: 'Docker, Kubernetes, Terraform, ArgoCD, Prometheus, Grafana, Helm',
  agile: 'Jira, Linear, Miro, Mural, Retrium, Planning Poker apps',
  dsa: 'LeetCode, Codeforces, AtCoder, Competitive Programming 4, CP-Algorithms',
  oops: 'IntelliJ, VS Code, ReSharper, SonarQube, ArchUnit, PlantUML',
  networks: 'Wireshark, GNS3, EVE-NG, Cisco Packet Tracer, FRRouting, BIRD',
  'system-design': 'Draw.io, Excalidraw, PlantUML, Mermaid, Structurizr, C4-PlantUML',
  languages: 'LLVM, Rust Analyzer, TypeScript, mypy, GraalVM, V8 DevTools',
  genai: 'Hugging Face, vLLM, LangChain, LlamaIndex, Weights & Biases, MLflow',
  'agentic-ai': 'LangGraph, AutoGen, CrewAI, Semantic Kernel, LangSmith, Langfuse',
  testing: 'Playwright, Cypress, Vitest, k6, Pact, Stryker, Testcontainers',
  debugging: 'GDB, LLDB, perf, eBPF, bpftrace, Valgrind, ASan, Chrome DevTools',
  'test-design': 'Playwright, Testcontainers, Pact, Allure, ReportPortal, k6',
};function getTopicDetail(topic) {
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
}function getCorrectAnswer(topic) {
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
}function generateLessonContent(subjectId, lesson) {
  const subject = curriculum[subjectId];
  const isBoss = lesson.type === 'boss';
  const isProject = lesson.type === 'project';
  const topics = lesson.topics || [];
  
  const typeLabel = isBoss ? 'Boss Battle' : (isProject ? 'Capstone Project' : 'Lesson');
  const difficulty = isBoss || isProject ? 'Advanced' : 'Intermediate';
  const estimatedTime = isBoss ? '4-6 hours' : (isProject ? '8-12 hours' : '1-2 hours');

  let content = `---\nid: "${lesson.id}"\ntitle: "${lesson.title}"\ntype: "${lesson.type || 'lesson'}"\nsubject: "${subjectId}"\nestimatedTime: "${estimatedTime}"\ndifficulty: "${difficulty}"\nprerequisites: []\ntags: [${topics.map(t => `"${t}"`).join(', ')}]\n---\n\n# ${lesson.title}\n\n## Overview\n\n${isBoss ? `**Boss Battle**: ${lesson.description}` : isProject ? `**Capstone Project**: ${lesson.description}` : `This ${typeLabel.toLowerCase()} covers ${topics.slice(0, 3).join(', ')} in ${subject.name}.`}\n\n**Estimated Time**: ${estimatedTime}  \n**Difficulty**: ${difficulty}  \n**Type**: ${typeLabel}\n\n## Learning Objectives\n\n${topics.slice(0, 5).map((topic, i) => `${i + 1}. **${topic.charAt(0).toUpperCase() + topic.slice(1)}** - Apply ${topic} concepts`).join('\n')}\n\n${isBoss || isProject ? `
## Challenge Description

${lesson.description}

### Requirements

${topics.map((topic, i) => `${i + 1}. Implement ${topic} with production-quality code`).join('\n')}

### Success Criteria

- All functional requirements met
- Code passes all tests
- Performance benchmarks satisfied
- Documentation complete
- Deployed to staging

` : ''}

## Prerequisites

${topics.slice(0, 3).map(t => `- Understanding of ${t}`).join('\n')}

## Content

### Introduction

${subject.name} is a critical domain. This ${typeLabel.toLowerCase()} focuses on ${topics.slice(0, 3).join(', ')}.

### Key Concepts

${topics.map((topic, i) => `#### ${i + 1}. ${topic.charAt(0).toUpperCase() + topic.slice(1)}

${getTopicDetail(topic)}

**Key Takeaways:**
- ${topic} is essential for ${getTopicApplication(subjectId, topic)}
- Common pitfalls: ${getTopicPitfall(topic)}
- Best practice: ${getTopicBestPractice(topic)}

`).join('\n')}

### Hands-On Exercise

${isBoss || isProject ? 
`**Project Task**: ${lesson.description}

**Step-by-Step Implementation:**

${topics.map((topic, i) => `${i + 1}. **${topic.charAt(0).toUpperCase() + topic.slice(1)}**
   - Set up environment
   - Implement core ${topic} logic
   - Write comprehensive tests
   - Validate against criteria
`).join('\n')}` :
`**Exercise**: Build a demonstration of ${topics[0]} and ${topics[1] || 'related concepts'}.

**Steps:**
1. Set up environment
2. Implement core logic for ${topics[0]}
3. Add error handling
4. Write unit tests (>90% coverage)
5. Document implementation
6. Reflect on challenges
`}

### Real-World Application

${getRealWorldApplication(subjectId)}

### Common Pitfalls

${getCommonPitfalls(topics)}

### Summary

${topics.map(t => `- **${t.charAt(0).toUpperCase() + t.slice(1)}**: ${getTopicSummary(subjectId, t)}`).join('\n')}

## Resources

### Documentation & References

${getResources(subjectId)}

### Tools & Libraries

${getTools(subjectId)}

### Further Reading

${getFurtherReading()}

## Quiz Questions

${generateQuizQuestions(lesson.id, topics)}

---

*Part of TechQuest ${subject.name} curriculum.*`;
  return content;
}function generateAllLessons() {
  const lessonsDir = path.join(__dirname, 'content', 'lessons');
  let totalGenerated = 0;
  let errors = [];

  for (const [subjectId, subject] of Object.entries(curriculum)) {
    const subjectDir = path.join(lessonsDir, subjectId);
    
    if (!fs.existsSync(subjectDir)) {
      fs.mkdirSync(subjectDir, { recursive: true });
    }

    for (const [moduleKey, module] of Object.entries(subject.modules)) {
      for (const lesson of module.lessons) {
        const fileName = `${lesson.id}.md`;
        const filePath = path.join(subjectDir, fileName);

        try {
          const content = generateLessonContent(subjectId, lesson);
          fs.writeFileSync(filePath, content, 'utf8');
          totalGenerated++;
          
          if (totalGenerated % 50 === 0) {
            console.log(`Generated ${totalGenerated} lessons...`);
          }
        } catch (error) {
          errors.push({ subjectId, lessonId: lesson.id, error: error.message });
          console.error(`Error generating ${lesson.id}:`, error.message);
        }
      }
    }
  }

  console.log(`\n=== Generation Complete ===`);
  console.log(`Generated: ${totalGenerated} lessons`);
  console.log(`Errors: ${errors.length}`);
  
  if (errors.length > 0) {
    console.log('\nErrors:');
    errors.forEach(e => console.log(`  ${e.subjectId}/${e.lessonId}: ${e.error}`));
  }

  const summary = {
    timestamp: new Date().toISOString(),
    totalGenerated,
    errors: errors.length,
    subjects: Object.keys(curriculum).length,
  };
  
  fs.writeFileSync(
    path.join(__dirname, 'content', 'generation-summary.json'),
    JSON.stringify(summary, null, 2)
  );

  return summary;
}

console.log('Starting comprehensive lesson content generation...');
console.log(`Subjects: ${Object.keys(curriculum).length}`);

let totalLessons = 0;
for (const subject of Object.values(curriculum)) {
  for (const module of Object.values(subject.modules)) {
    totalLessons += module.lessons.length;
  }
}
console.log(`Total lessons to generate: ${totalLessons}`);
console.log('');

generateAllLessons();