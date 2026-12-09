const fs = require('fs');
const path = require('path');

const subjectsDir = 'd:/TechQuest/content/subjects';
const lessonsBaseDir = 'd:/TechQuest/content/lessons';

const subjectFiles = fs.readdirSync(subjectsDir).filter(f => f.endsWith('.json'));

// Build a map of expected lesson paths from JSON
const lessonPathMap = new Map();

for (const subjectFile of subjectFiles) {
  const subjectPath = path.join(subjectsDir, subjectFile);
  const subjectData = JSON.parse(fs.readFileSync(subjectPath, 'utf8'));
  
  for (const node of subjectData.nodes) {
    const expectedPath = node.content.source; // e.g., "content/lessons/blockchain-101.md"
    lessonPathMap.set(path.basename(expectedPath), expectedPath);
  }
}

console.log('Total lessons in JSON:', lessonPathMap.size);

// Now find all actual lesson files in subject subdirectories
const subjectDirs = fs.readdirSync(lessonsBaseDir).filter(d => {
  const dirPath = path.join(lessonsBaseDir, d);
  return fs.statSync(dirPath).isDirectory() && d !== 'content';
});

let moved = 0;
let missing = 0;

for (const subjectDir of subjectDirs) {
  const dirPath = path.join(lessonsBaseDir, subjectDir);
  const files = fs.readdirSync(dirPath).filter(f => f.endsWith('.md'));
  
  for (const file of files) {
    const srcPath = path.join(dirPath, file);
    
    // Check if this file is expected at the flat path
    if (lessonPathMap.has(file)) {
      const expectedPath = lessonPathMap.get(file);
      const destPath = path.join(lessonsBaseDir, expectedPath.replace('content/lessons/', ''));
      
      // Ensure destination directory exists
      const destDir = path.dirname(destPath);
      if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
      }
      
      // Copy the enhanced content to the expected flat location
      const content = fs.readFileSync(srcPath, 'utf8');
      fs.writeFileSync(destPath, content, 'utf8');
      moved++;
    } else {
      missing++;
      console.log('Missing mapping for:', file, 'in', subjectDir);
    }
  }
}

console.log('Moved:', moved);
console.log('Missing mappings:', missing);

// Verify blockchain-101
const testPath = 'd:/TechQuest/content/lessons/blockchain-101.md';
console.log('Test file exists:', fs.existsSync(testPath));
if (fs.existsSync(testPath)) {
  const content = fs.readFileSync(testPath, 'utf8');
  console.log(content.substring(0, 300));
}