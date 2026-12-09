const fs = require('fs');
const path = require('path');

const subjectData = JSON.parse(fs.readFileSync('d:/TechQuest/subjects_data.json', 'utf8'));
const subjectsDir = path.join('d:/TechQuest/content/subjects');

const difficulties = {
  lesson: { baseXp: 100, baseTime: 30, baseDifficulty: 1 },
  boss: { baseXp: 500, baseTime: 120, baseDifficulty: 4 },
  project: { baseXp: 1000, baseTime: 240, baseDifficulty: 5 },
};

function generateNode(type, prefix, num, layerName, isBoss, isProject, isCheckpoint) {
  const id = `${prefix}-${num}`;
  const diff = difficulties[type] || difficulties.lesson;
  const xp = diff.baseXp + Math.floor(Math.random() * 50);
  const time = diff.baseTime + Math.floor(Math.random() * 30);
  const safeLayerName = layerName || 'Module';
  const titles = {
    lesson: `${safeLayerName} - Module ${num}`,
    boss: `${safeLayerName} - Boss Battle`,
    project: `${safeLayerName} - Capstone Project`,
  };
  const descriptions = {
    lesson: `Learn ${safeLayerName.toLowerCase()} concepts and techniques`,
    boss: `Prove your mastery of ${safeLayerName.toLowerCase()} in this comprehensive challenge`,
    project: `Apply ${safeLayerName.toLowerCase()} knowledge to build a real-world project`,
  };
  return {
    id,
    title: titles[type] || titles.lesson,
    type,
    description: descriptions[type] || descriptions.lesson,
    xp_reward: xp,
    currency_rewards: {
      xp: xp,
      hint_tokens: type === 'boss' ? 10 : type === 'project' ? 20 : 2,
      continue_tokens: type === 'boss' ? 1 : 0,
    },
    estimated_minutes: time,
    difficulty: diff.baseDifficulty,
    prerequisites: [],
    content: { type: 'markdown', source: `content/lessons/${id}.md` },
    tags: [safeLayerName.toLowerCase().replace(/\s+/g, '-')],
    position: { x: 100 + (num % 10) * 150, y: 100 + Math.floor(num / 10) * 150 },
    is_boss: isBoss,
    is_checkpoint: isCheckpoint || type === 'boss' || type === 'project',
  };
}

for (const subjectDef of subjectData) {
  const nodes = [];
  for (const layer of subjectDef.layers) {
    const count = layer.count;
    const prefix = layer.prefix;
    const start = layer.start;
    const type = layer.type || 'lesson';
    const isBoss = type === 'boss';
    const isProject = type === 'project';
    for (let i = 0; i < count; i++) {
      const num = start + i;
      const isCheckpoint = i === 0 || i === count - 1 || isBoss || isProject;
      nodes.push(generateNode(type, prefix, num, layer.layer, isBoss, isProject, isCheckpoint));
    }
  }
  
  let prevNodeId = null;
  for (const layer of subjectDef.layers) {
    const count = layer.count;
    const prefix = layer.prefix;
    const start = layer.start;
    for (let i = 0; i < count; i++) {
      const num = start + i;
      const nodeId = `${prefix}-${num}`;
      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        if (i === 0 && prevNodeId) {
          node.prerequisites = [prevNodeId];
        } else if (i > 0) {
          const prevInLayer = `${prefix}-${num - 1}`;
          node.prerequisites = [prevInLayer];
        }
        if (layer.type === 'boss' || layer.type === 'project') {
          if (prevNodeId) {
            node.prerequisites = [prevNodeId];
          }
        }
        prevNodeId = nodeId;
      }
    }
  }
  
  const subject = {
    id: subjectDef.id,
    name: subjectDef.name,
    version: subjectDef.version,
    description: subjectDef.description,
    icon: subjectDef.icon,
    color: subjectDef.color,
    estimated_hours: subjectDef.estimated_hours,
    difficulty: subjectDef.difficulty,
    tags: subjectDef.tags,
    prerequisites: subjectDef.prerequisites,
    nodes,
  };
  
  const filePath = path.join(subjectsDir, `${subjectDef.id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(subject, null, 2));
  console.log(`Generated ${subjectDef.id}.json with ${subject.nodes.length} nodes`);
}

console.log('\nAll subjects generated!');