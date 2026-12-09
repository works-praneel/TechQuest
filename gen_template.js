/**
 * Lesson content generator helpers
 */
function getModuleForLesson(lessonId, modules) {
  for (const [modKey, mod] of Object.entries(modules)) {
    if (mod.lessons && mod.lessons.some(l => l.id === lessonId)) {
      return mod;
    }
  }
  return null;
}

function generateLessonMarkdown(subjectKey, subjectName, lesson, mod) {
  const topicsList = lesson.topics.map(t => `- **${t}**: Key conceptual foundation and practical application`).join('\n');
  const codeSnippet = generateCodeSnippet(subjectKey, lesson);
  
  return `---
id: ${lesson.id}
title: "${lesson.title}"
subject: ${subjectKey}
module: "${mod ? mod.title : 'Core Module'}"
difficulty: intermediate
duration: 45m
xp: 100
coins: 20
---

# ${lesson.title}

## Overview
This lesson provides a comprehensive, hands-on exploration of **${lesson.title}** within the context of ${subjectName}. Master the critical concepts, implementation details, and industry best practices.

## Learning Objectives
By completing this lesson, you will be able to:
- Understand the core architecture and design tradeoffs of ${lesson.topics[0] || 'the technology'}
- Implement practical solutions leveraging ${lesson.topics[1] || 'modern patterns'}
- Identify common pitfalls, security considerations, and performance optimizations
- Apply these skills directly in production environments

## Core Concepts

${topicsList}

## Deep Dive & Technical Implementation

Understanding ${lesson.title} requires mastering how these components interact at the protocol and runtime level.

### Architecture Overview
In production architectures, ${lesson.topics[0] || 'this component'} operates as a critical layer. Ensure high availability, strict error boundaries, and observable state transitions.

\`\`\`
Client/Trigger ──> Ingestion/Validator ──> Execution/Engine ──> State/Storage
                           │
                    Telemetry & Audit
\`\`\`

### Practical Implementation

Below is a production-grade implementation pattern:

${codeSnippet}

### Best Practices & Pitfalls
1. **Validation & Boundaries**: Always validate inputs at the outer boundary before processing.
2. **Idempotency**: Ensure operations are safe to retry across network failures.
3. **Observability**: Emit structured logs and latency metrics for all critical paths.
4. **Security**: Apply the principle of least privilege to credentials and permissions.

## Summary & Next Steps
You have mastered the foundational mechanics of **${lesson.title}**. In the next module, you will build on this knowledge to tackle higher-complexity system challenges.
`;
}

module.exports = { getModuleForLesson, generateLessonMarkdown };
