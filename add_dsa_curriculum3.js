const fs = require('fs');

const existing = JSON.parse(fs.readFileSync('curriculum_data.json', 'utf8'));

existing.dsa.modules.advanced_dp = {
  title: "Advanced DP Techniques",
  lessons: [
    { id: "dsa-405", title: "Advanced DP Techniques", topics: ["divide & conquer optimization", "knuth optimization", "convex hull trick", "Aliens trick", "DP with monotonic queue"] },
    { id: "dsa-406", title: "DP in Practice", topics: ["competitive programming", "interview patterns", "real-world applications", "optimization problems"] }
  ]
};

existing.dsa.modules.advanced = {
  title: "Advanced Topics",
  lessons: [
    { id: "dsa-501", title: "String Algorithms", topics: ["KMP", "Z-algorithm", "Manacher", "suffix automaton", "rolling hash", "Rabin-Karp"] },
    { id: "dsa-502", title: "Computational Geometry", topics: ["convex hull", "line sweep", "closest pair", "polygon operations", "half-plane intersection"] },
    { id: "dsa-503", title: "Number Theory", topics: ["GCD/LCM", "modular arithmetic", "Chinese remainder", "Euler's totient", "primality testing", "factorization"] },
    { id: "dsa-504", title: "Randomized Algorithms", topics: ["Monte Carlo", "Las Vegas", "reservoir sampling", "Bloom filters", "HyperLogLog", "MinHash"] },
    { id: "dsa-505", title: "Parallel & Distributed Algorithms", topics: ["map-reduce", "parallel sorting", "consensus", "distributed hash tables", "consistent hashing"] }
  ]
};

existing.dsa.modules.capstone = {
  title: "Capstone Projects",
  lessons: [
    { id: "dsa-601", title: "Boss Battle: Competitive Programming Marathon", type: "boss", description: "Solve 10 ICPC-style problems in 3 hours" },
    { id: "dsa-602", title: "Boss Battle: System Design with Algorithms", type: "boss", description: "Design scalable systems using advanced algorithms" },
    { id: "dsa-603", title: "Boss Battle: Algorithm Optimization", type: "boss", description: "Optimize O(n³) solution to O(n log n) for real dataset" },
    { id: "dsa-701", title: "Project: Custom Database Engine", type: "project", description: "B+ tree storage + query planner + SQL parser" },
    { id: "dsa-702", title: "Project: Graph Database", type: "project", description: "Property graph with Cypher-like query language" },
    { id: "dsa-703", title: "Project: Compiler Optimization Pass", type: "project", description: "LLVM pass for automatic algorithmic optimization" }
  ]
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(existing, null, 2));
console.log('Added DSA curriculum part 3');