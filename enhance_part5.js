function generateAllLessons() {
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