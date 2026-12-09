const fs = require('fs');
const path = require('path');

const curriculumPath = path.join(__dirname, 'curriculum_data.json');
const curriculum = JSON.parse(fs.readFileSync(curriculumPath, 'utf8'));

curriculum.test_design = {
  name: "Test Design & Architecture",
  modules: {
    foundation: {
      title: "Test Design Foundations",
      lessons: [
        { id: "tdesign-101", title: "Black-Box Test Design Techniques", topics: ["equivalence partitioning", "boundary value analysis", "decision table testing", "state transition testing"] },
        { id: "tdesign-102", title: "White-Box Test Design Techniques", topics: ["statement coverage", "decision/branch coverage", "condition/path coverage", "data flow testing"] },
        { id: "tdesign-103", title: "Specification by Example & BDD", topics: ["Gherkin syntax (Given-When-Then)", "living documentation", "Cucumber / Behave", "ubiquitous language"] },
        { id: "tdesign-104", title: "Test Architecture in Microservices", topics: ["consumer-driven contract testing (Pact)", "service virtualization", "end-to-end vs contract trade-offs", "test data management"] },
        { id: "tdesign-105", title: "Chaos Engineering & Resilience Testing", topics: ["Chaos Monkey principles", "blast radius control", "latency injection", "network partition simulation"] },
        { id: "tdesign-106", title: "Quality Metrics & Test Strategy Governance", topics: ["test strategy documents", "DORA metrics relation to QA", "defect escape rate", "continuous quality culture"] }
      ]
    }
  }
};

fs.writeFileSync(curriculumPath, JSON.stringify(curriculum, null, 2));
console.log('Added Test Design curriculum');
