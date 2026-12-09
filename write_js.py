import json

with open('generate_lessons_final.js', 'w') as out:
    out.write('const fs = require("fs");\n')
    out.write('const path = require("path");\n')
    out.write('const curriculum = JSON.parse(fs.readFileSync("curriculum_complete.json", "utf8"));\n')
    out.write('const topicDetails = JSON.parse(fs.readFileSync("topic_details_all.json", "utf8"));\n')
    out.write('console.log("Loaded");\n')

print('Script written')