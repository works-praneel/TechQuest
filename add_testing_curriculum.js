const fs = require('fs');
const path = require('path');

const curriculumPath = path.join(__dirname, 'curriculum_data.json');
const curriculum = JSON.parse(fs.readFileSync(curriculumPath, 'utf8'));

curriculum.testing = {
  name: "Software Testing & QA",
  modules: {
    foundation: {
      title: "Testing Foundations",
      lessons: [
        { id: "test-101", title: "Software Testing Principles & Test Pyramid", topics: ["unit vs integration vs E2E", "test pyramid", "cost of bugs", "verification vs validation"] },
        { id: "test-102", title: "Unit Testing Fundamentals", topics: ["AAA pattern (Arrange-Act-Assert)", "test isolation", "assertions", "test runners (Vitest/Jest)"] },
        { id: "test-103", title: "Test Doubles: Mocks, Stubs, Spies, Fakes", topics: ["mocks vs stubs", "spies", "dummy objects", "fakes in-memory implementations"] },
        { id: "test-104", title: "Test-Driven Development (TDD) Workflow", topics: ["Red-Green-Refactor", "baby steps", "emergent design", "TDD anti-patterns"] },
        { id: "test-105", title: "Code Coverage & Quality Metrics", topics: ["line coverage", "branch coverage", "mutation testing", "meaningful coverage"] },
        { id: "test-106", title: "Integration Testing Strategies", topics: ["API contract tests", "database integration testing", "testcontainers", "wiremock"] }
      ]
    },
    advanced_testing: {
      title: "Modern QA & End-to-End Testing",
      lessons: [
        { id: "test-201", title: "End-to-End Testing with Playwright", topics: ["page object model", "locators & assertions", "network mocking", "visual regression"] },
        { id: "test-202", title: "Property-Based Testing", topics: ["hypothesis testing", "fast-check / proptest", "shrinking failures", "invariant discovery"] },
        { id: "test-203", title: "API Testing & Performance Testing", topics: ["REST/GraphQL testing", "k6 load testing", "stress testing", "latency percentiles"] },
        { id: "test-204", title: "Continuous Testing in CI/CD", topics: ["test parallelization", "flaky test detection", "test reporting", "gated deployments"] }
      ]
    }
  }
};

fs.writeFileSync(curriculumPath, JSON.stringify(curriculum, null, 2));
console.log('Added Testing curriculum');
