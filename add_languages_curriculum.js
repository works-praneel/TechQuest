const fs = require('fs');

const existing = JSON.parse(fs.readFileSync('curriculum_data.json', 'utf8'));

existing.languages = {
  name: "Programming Languages",
  modules: {
    foundation: {
      title: "Language Fundamentals",
      lessons: [
        { id: "languages-101", title: "Programming Language Theory", topics: ["syntax vs semantics", "formal grammars", "parsing", "AST", "compilation vs interpretation"] },
        { id: "languages-102", title: "Type Systems", topics: ["static vs dynamic", "strong vs weak", "type inference", "generics", "variance", "dependent types"] },
        { id: "languages-103", title: "Memory Management", topics: ["manual", "RAII", "garbage collection", "reference counting", "ownership", "borrow checker"] },
        { id: "languages-104", title: "Control Flow & Expressions", topics: ["statements vs expressions", "pattern matching", "algebraic data types", "exhaustiveness", "tail calls"] },
        { id: "languages-105", title: "Concurrency Models", topics: ["threads", "async/await", "actors", "CSP", "structured concurrency", "virtual threads", "green threads"] },
        { id: "languages-106", title: "Metaprogramming", topics: ["macros", "reflection", "code generation", "compile-time execution", "template metaprogramming"] }
      ]
    },
    functional: {
      title: "Functional Programming",
      lessons: [
        { id: "languages-201", title: "Functional Core", topics: ["pure functions", "immutability", "higher-order functions", "currying", "composition", "point-free"] },
        { id: "languages-202", title: "Functors, Applicatives, Monads", topics: ["category theory basics", "functor laws", "applicative", "monad laws", "do notation", "monad transformers"] },
        { id: "languages-203", title: "Advanced FP Patterns", topics: ["lenses", "traversals", "free monads", "tagless final", "effect systems", "algebraic effects"] },
        { id: "languages-204", title: "FP in Practice", topics: ["Haskell", "Scala", "F#", "OCaml", "Rust", "TypeScript fp-ts", "effect-ts", "ZIO"] },
        { id: "languages-205", title: "Property-Based Testing", topics: ["QuickCheck", "generators", "shrinking", "state machine testing", "model-based testing"] }
      ]
    },
    systems: {
      title: "Systems Programming",
      lessons: [
        { id: "languages-301", title: "Rust Deep Dive", topics: ["ownership", "borrowing", "lifetimes", "traits", "generics", "async", "unsafe", "FFI"] },
        { id: "languages-302", title: "C/C++ Modern", topics: ["RAII", "smart pointers", "move semantics", "templates", "concepts", "coroutines", "modules"] },
        { id: "languages-303", title: "Zig & Emerging Systems Languages", topics: ["comptime", "allocators", "error handling", "cross-compilation", "build system"] },
        { id: "languages-304", title: "Go Concurrency", topics: ["goroutines", "channels", "select", "sync primitives", "context", "runtime scheduler"] }
      ]
    },
    dynamic: {
      title: "Dynamic Languages",
      lessons: [
        { id: "languages-401", title: "TypeScript Advanced", topics: ["conditional types", "mapped types", "template literals", "inference", "type-level programming"] },
        { id: "languages-402", title: "Python Internals", topics: ["CPython", "bytecode", "GIL", "asyncio", "type hints", "mypy", "performance"] },
        { id: "languages-403", title: "JavaScript Engines", topics: ["V8", "SpiderMonkey", "JIT", "hidden classes", "inline caching", "WASM integration"] }
      ]
    },
    compilers: {
      title: "Compilers & Runtime",
      lessons: [
        { id: "languages-501", title: "Compiler Architecture", topics: ["lexing", "parsing", "semantic analysis", "IR", "optimization", "code generation", "LLVM"] },
        { id: "languages-502", title: "Runtime Systems", topics: ["GC algorithms", "JIT compilation", "tiered compilation", "escape analysis", "devirtualization"] },
        { id: "languages-503", title: "Language Implementation", topics: ["interpreters", "bytecode VM", "AST walking", "continuation passing", "tail call optimization"] }
      ]
    },
    capstone: {
      title: "Capstone Projects",
      lessons: [
        { id: "languages-601", title: "Boss Battle: Build a Language", type: "boss", description: "Design and implement a statically-typed language with type inference" },
        { id: "languages-602", title: "Boss Battle: Compiler Optimization", type: "boss", description: "Implement SSA, loop optimization, vectorization in LLVM" },
        { id: "languages-603", title: "Boss Battle: Runtime System", type: "boss", description: "Build GC + JIT for dynamic language" },
        { id: "languages-701", title: "Project: TypeScript Library", type: "project", description: "Type-safe builder pattern with advanced type gymnastics" },
        { id: "languages-702", title: "Project: Rust Crate", type: "project", description: "Zero-cost abstraction library with proc macros" }
      ]
    }
  }
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(existing, null, 2));
console.log('Added Languages curriculum');