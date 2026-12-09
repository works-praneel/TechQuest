const fs = require('fs');

const existing = JSON.parse(fs.readFileSync('curriculum_data.json', 'utf8'));

existing.oops = {
  name: "Object-Oriented Programming & Design Patterns",
  modules: {
    foundation: {
      title: "OOP Foundations",
      lessons: [
        { id: "oops-101", title: "Core OOP Principles", topics: ["encapsulation", "inheritance", "polymorphism", "abstraction", "composition over inheritance"] },
        { id: "oops-102", title: "SOLID Principles", topics: ["single responsibility", "open/closed", "Liskov substitution", "interface segregation", "dependency inversion"] },
        { id: "oops-103", title: "Design Principles", topics: ["DRY", "KISS", "YAGNI", "Law of Demeter", "Hollywood principle", "tell don't ask"] },
        { id: "oops-104", title: "Object Design", topics: ["value objects", "entities", "aggregates", "domain events", "factories", "repositories"] },
        { id: "oops-105", title: "Functional vs OOP", topics: ["immutability", "pure functions", "higher-order functions", "algebraic data types", "pattern matching"] },
        { id: "oops-106", title: "Language-Specific OOP", topics: ["Java", "C#", "TypeScript", "Python", "Rust", "Go", "Kotlin", "Swift"] }
      ]
    },
    creational: {
      title: "Creational Patterns",
      lessons: [
        { id: "oops-201", title: "Factory Patterns", topics: ["simple factory", "factory method", "abstract factory", "factory vs builder", "parameterized factories"] },
        { id: "oops-202", title: "Builder Pattern", topics: ["fluent builder", "step builder", "director", "immutable objects", "validation in builder"] },
        { id: "oops-203", title: "Singleton & Dependency Injection", topics: ["singleton problems", "DI containers", "constructor injection", "property injection", "method injection"] },
        { id: "oops-204", title: "Prototype & Object Pool", topics: ["cloning", "deep vs shallow copy", "object pooling", "flyweight", "prototype registry"] },
        { id: "oops-205", title: "Advanced Creational", topics: ["lazy initialization", "virtual constructor", "type object", "plugin architecture", "module pattern"] }
      ]
    },
    structural: {
      title: "Structural Patterns",
      lessons: [
        { id: "oops-301", title: "Adapter & Facade", topics: ["class/obj adapter", "facade vs adapter", "facade vs mediator", "legacy integration"] },
        { id: "oops-302", title: "Decorator & Proxy", topics: ["dynamic decoration", "proxy types", "virtual proxy", "protection proxy", "remote proxy", "smart proxy"] },
        { id: "oops-303", title: "Composite & Bridge", topics: ["tree structures", "uniformity", "bridge vs strategy", "abstraction/implementation separation"] },
        { id: "oops-304", title: "Flyweight & Private Class Data", topics: ["intrinsic/extrinsic state", "flyweight factory", "memory optimization", "data encapsulation"] }
      ]
    },
    behavioral: {
      title: "Behavioral Patterns",
      lessons: [
        { id: "oops-401", title: "Observer & Pub/Sub", topics: ["push vs pull", "event bus", "reactive streams", "RxJS", "mediator vs observer"] },
        { id: "oops-402", title: "Strategy & Command", topics: ["algorithm encapsulation", "command pattern", "undo/redo", "macro commands", "command bus"] },
        { id: "oops-403", title: "State & Template Method", topics: ["state machine", "state transitions", "template method", "hook methods", "inversion of control"] },
        { id: "oops-404", title: "Chain of Responsibility & Mediator", topics: ["handler chain", "pipeline", "mediator", "colleague", "decoupling"] },
        { id: "oops-405", title: "Visitor & Interpreter", topics: ["double dispatch", "expression trees", "DSL", "AST traversal", "compiler patterns"] }
      ]
    }
  }
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(existing, null, 2));
console.log('Added OOP curriculum part 1');