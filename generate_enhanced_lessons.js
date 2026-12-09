const fs = require('fs');
const path = require('path');

const curriculum = JSON.parse(fs.readFileSync('curriculum_complete.json', 'utf8'));
const topicDetails = JSON.parse(fs.readFileSync('topic_details_all.json', 'utf8'));

console.log(Loaded  subjects);
console.log(Loaded  topic details);

