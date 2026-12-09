const fs = require('fs');
const path = require('path');

const contentDir = path.join('d:/TechQuest/content/lessons');

// Create lesson directories for all 15 subjects
const subjects = [
  'blockchain', 'iot', 'cybersecurity', 'devops', 'agile',
  'dsa', 'oops', 'networks', 'system-design', 'languages',
  'genai', 'agentic-ai', 'testing', 'debugging', 'test-design'
];

for (const subject of subjects) {
  const dir = path.join(contentDir, subject);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}