const fs = require('fs');

const existing = JSON.parse(fs.readFileSync('curriculum_data.json', 'utf8'));

existing.oops.modules.architecture = {
  title: "Architectural Patterns",
  lessons: [
    { id: "oops-501", title: "Layered & Clean Architecture", topics: ["layers", "dependency rule", "use cases", "entities", "gateways", "presenters"] },
    { id: "oops-502", title: "Hexagonal & Onion Architecture", topics: ["ports & adapters", "domain core", "driven/driving adapters", "testing benefits"] },
    { id: "oops-503", title: "CQRS & Event Sourcing", topics: ["command/query separation", "event store", "projections", "snapshots", "eventual consistency"] },
    { id: "oops-504", title: "Domain-Driven Design", topics: ["bounded contexts", "ubiquitous language", "aggregates", "domain services", "context mapping"] },
    { id: "oops-505", title: "Microservices Patterns", topics: ["service decomposition", "API gateway", "saga pattern", "circuit breaker", "service mesh"] }
  ]
};

existing.oops.modules.capstone = {
  title: "Capstone Projects",
  lessons: [
    { id: "oops-601", title: "Boss Battle: Refactor Legacy Monolith", type: "boss", description: "Apply patterns to transform spaghetti code to clean architecture" },
    { id: "oops-602", title: "Boss Battle: Design Pattern Library", type: "boss", description: "Implement all 23 GoF patterns with real-world examples" },
    { id: "oops-603", title: "Boss Battle: Framework Design", type: "boss", description: "Build extensible plugin framework with DI container" },
    { id: "oops-701", title: "Project: E-Commerce Domain Model", type: "project", description: "Rich domain model with DDD, events, CQRS" },
    { id: "oops-702", title: "Project: Game Engine Architecture", type: "project", description: "ECS architecture with systems and components" }
  ]
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(existing, null, 2));
console.log('Added OOP curriculum part 2');