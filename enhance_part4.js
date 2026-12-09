function generateLessonContent(subjectId, lesson) {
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
}