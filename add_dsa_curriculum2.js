const fs = require('fs');

const existing = JSON.parse(fs.readFileSync('curriculum_data.json', 'utf8'));

existing.dsa.modules.tries = {
  title: "Tries & String Trees",
  lessons: [
    { id: "dsa-204", title: "Tries & String Trees", topics: ["trie", "compressed trie", "suffix tree", "suffix array", "Aho-Corasick", "autocomplete"] },
    { id: "dsa-205", title: "Segment Trees & Fenwick", topics: ["range queries", "point updates", "range updates", "lazy propagation", "2D segment tree"] },
    { id: "dsa-206", title: "Advanced Tree Structures", topics: ["B-trees", "B+ trees", "LSM trees", "R-trees", "quad trees", "k-d trees"] }
  ]
};

existing.dsa.modules.graphs = {
  title: "Graph Algorithms",
  lessons: [
    { id: "dsa-301", title: "Graph Representations", topics: ["adjacency list/matrix", "edge list", "implicit graphs", "graph traversal", "connected components"] },
    { id: "dsa-302", title: "Shortest Path Algorithms", topics: ["Dijkstra", "Bellman-Ford", "SPFA", "A*", "Johnson", "constrained shortest path"] },
    { id: "dsa-303", title: "Minimum Spanning Tree", topics: ["Prim", "Kruskal", "Boruvka", "MST properties", "second best MST", "online MST"] },
    { id: "dsa-304", title: "Network Flow", topics: ["Ford-Fulkerson", "Edmonds-Karp", "Dinic", "min-cost max-flow", "matching", "circulation"] },
    { id: "dsa-305", title: "Advanced Graph Algorithms", topics: ["topological sort", "SCC (Kosaraju/Tarjan)", "2-SAT", "LCA", "centroid decomposition"] },
    { id: "dsa-306", title: "Graph Problems & Patterns", topics: ["traveling salesman", "graph coloring", "independent set", "clique", "treewidth"] }
  ]
};

existing.dsa.modules.dp = {
  title: "Dynamic Programming",
  lessons: [
    { id: "dsa-401", title: "DP Fundamentals", topics: ["optimal substructure", "overlapping subproblems", "top-down vs bottom-up", "state definition", "transitions"] },
    { id: "dsa-402", title: "Classic DP Patterns", topics: ["0/1 knapsack", "unbounded knapsack", "LCS", "edit distance", "coin change", "house robber"] },
    { id: "dsa-403", title: "DP on Strings", topics: ["palindrome partitioning", "regex matching", "wildcard matching", "distinct subsequences"] },
    { id: "dsa-404", title: "DP on Trees & Graphs", topics: ["tree DP", "rerooting", "graph DP", "DAG DP", "bitmask DP", "Hamiltonian path"] }
  ]
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(existing, null, 2));
console.log('Added DSA curriculum part 2');