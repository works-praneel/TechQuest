// Content Enhancement Script for TechQuest
// Transforms generic template lessons into subject-specific, detailed content

const fs = require('fs');
const path = require('path');

const CONTENT_DIR = path.join(__dirname, 'content');
const LESSONS_DIR = path.join(CONTENT_DIR, 'lessons');
const SUBJECTS_DIR = path.join(CONTENT_DIR, 'subjects');