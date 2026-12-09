const fs = require('fs');
const path = require('path');

const curriculumPath = path.join(__dirname, 'curriculum_data.json');
const curriculum = JSON.parse(fs.readFileSync(curriculumPath, 'utf8'));

curriculum.debugging = {
  name: "Debugging & Performance",
  modules: {
    foundation: {
      title: "Debugging Methodology & Tooling",
      lessons: [
        { id: "debug-101", title: "Systematic Debugging Methodology", topics: ["scientific method in debugging", "hypothesis testing", "binary search bug isolation", "minimal reproducible examples"] },
        { id: "debug-102", title: "Interactive Debuggers: GDB, LLDB & Chrome DevTools", topics: ["breakpoints & watchpoints", "call stack analysis", "memory inspection", "conditional breakpoints"] },
        { id: "debug-103", title: "Log Analysis & Distributed Tracing", topics: ["structured logging", "correlation IDs", "OpenTelemetry spans", "log aggregation (ELK/Loki)"] },
        { id: "debug-104", title: "Memory Leak Detection & Heap Profiling", topics: ["heap snapshots", "memory retention trees", "valgrind / AddressSanitizer", "garbage collection tuning"] },
        { id: "debug-105", title: "Debugging Concurrency & Deadlocks", topics: ["race conditions", "ThreadSanitizer", "deadlock detection", "lock contention profiling"] },
        { id: "debug-106", title: "Linux Performance Profiling (perf & eBPF)", topics: ["CPU profiling", "flamegraphs", "perf record/report", "eBPF tracepoints"] }
      ]
    },
    performance: {
      title: "Application Performance Optimization",
      lessons: [
        { id: "debug-201", title: "Web Vitals & Frontend Performance", topics: ["LCP, INP, CLS", "bundle size optimization", "code splitting", "rendering performance"] },
        { id: "debug-202", title: "Database Query Optimization & EXPLAIN", topics: ["query plan analysis", "index optimization", "N+1 query elimination", "connection pool tuning"] },
        { id: "debug-203", title: "Production Incident Management & Postmortems", topics: ["triage & mitigation", "SEV levels", "blameless postmortems", "root cause analysis (5 Whys)"] }
      ]
    }
  }
};

fs.writeFileSync(curriculumPath, JSON.stringify(curriculum, null, 2));
console.log('Added Debugging curriculum');
