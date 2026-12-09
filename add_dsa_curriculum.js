const fs = require('fs');

const existing = JSON.parse(fs.readFileSync('curriculum_data.json', 'utf8'));

existing.dsa = {
  name: "Data Structures & Algorithms",
  modules: {
    foundation: {
      title: "Foundations",
      lessons: [
        { id: "dsa-101", title: "Complexity Analysis", topics: ["Big O", "time/space complexity", "best/average/worst case", "amortized analysis", "master theorem"] },
        { id: "dsa-102", title: "Arrays & Strings", topics: ["two pointers", "sliding window", "prefix sums", "difference array", "string algorithms"] },
        { id: "dsa-103", title: "Linked Lists", topics: ["singly/doubly", "fast/slow pointers", "cycle detection", "reversal", "merge"] },
        { id: "dsa-104", title: "Stacks & Queues", topics: ["monotonic stack", "monotonic queue", "expression evaluation", "bracket matching", "sliding window max"] },
        { id: "dsa-105", title: "Hash Tables & Sets", topics: ["collision resolution", "load factor", "custom hash", "bloom filters", "consistent hashing"] },
        { id: "dsa-106", title: "Recursion & Backtracking", topics: ["call stack", "memoization", "divide and conquer", "permutations", "combinations", "subsets"] }
      ]
    },
    trees: {
      title: "Tree Structures",
      lessons: [
        { id: "dsa-201", title: "Binary Trees", topics: ["traversals", "height", "diameter", "LCA", "serialization", "BST operations"] },
        { id: "dsa-202", title: "Balanced BSTs", topics: ["AVL", "Red-Black", "treap", "splay tree", "augmented trees", "order statistics"] },
        { id: "dsa-203", title: "Heaps & Priority Queues", topics: ["binary heap", "fibonacci heap", "pairing heap", "heap operations", "median maintenance"] }
      ]
    }
  }
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(existing, null, 2));
console.log('Added DSA curriculum part 1');