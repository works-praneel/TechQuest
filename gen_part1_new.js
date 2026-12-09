const fs = require('fs');
const path = require('path');

const curriculum = JSON.parse(fs.readFileSync('curriculum_complete.json', 'utf8'));
const topicDetails = JSON.parse(fs.readFileSync('topic_details_all.json', 'utf8'));

console.log('Loaded', Object.keys(curriculum).length, 'subjects');
console.log('Loaded', Object.keys(topicDetails).length, 'topic details');

const SUBJECT_APPLICATIONS = {
  blockchain: 'Building DeFi protocols, NFT marketplaces, DAO governance systems, and cross-chain bridges that secure billions in value.',
  iot: 'Deploying industrial monitoring, smart city infrastructure, connected vehicles, and agricultural sensors at massive scale.',
  cybersecurity: 'Defending enterprise networks, conducting penetration tests, building secure architectures, and responding to advanced threats.',
  devops: 'Operating planet-scale systems at companies like Netflix, Uber, and Google with 99.99% availability.',
  agile: 'Leading product teams at Spotify, Amazon, and Microsoft to deliver customer value continuously.',
  dsa: 'Optimizing algorithms at Google, Facebook, and trading firms where microseconds matter.',
  oops: 'Architecting maintainable systems at scale from operating systems to enterprise applications.',
  networks: 'Designing ISP backbones, data center fabrics, and content delivery networks serving billions.',
  'system-design': 'Architecting systems like Twitter, Uber, Netflix, and WhatsApp that serve hundreds of millions.',
  languages: 'Building compilers, runtimes, and language tools that power the software industry.',
  genai: 'Creating AI assistants, code generators, content creators, and enterprise knowledge systems.',
  'agentic-ai': 'Automating complex workflows: software engineering, research, data analysis, customer support.',
  testing: 'Ensuring quality at scale for mission-critical systems in finance, healthcare, and aerospace.',
  debugging: 'Resolving production incidents at hyperscale - memory leaks, race conditions, performance regressions.',
  'test-design': 'Building test platforms that enable thousands of engineers to ship confidently every day.',
};

const SUBJECT_TOOLS = {
  blockchain: 'Foundry, Hardhat, Solidity, Ethers.js, viem, Tenderly',
  iot: 'ESP-IDF, Zephyr RTOS, MQTT Explorer, Node-RED, InfluxDB, Grafana',
  cybersecurity: 'Burp Suite, Nmap, Metasploit, Wireshark, Volatility, Ghidra',
  devops: 'Docker, Kubernetes, Terraform, ArgoCD, Prometheus, Grafana, Helm',
  agile: 'Jira, Linear, Miro, Mural, Retrium, Planning Poker apps',
  dsa: 'LeetCode, Codeforces, AtCoder, Competitive Programming 4, CP-Algorithms',
  oops: 'IntelliJ, VS Code, ReSharper, SonarQube, ArchUnit, PlantUML',
  networks: 'Wireshark, GNS3, EVE-NG, Cisco Packet Tracer, FRRouting, BIRD',
  'system-design': 'Draw.io, Excalidraw, PlantUML, Mermaid, Structurizr, C4-PlantUML',
  languages: 'LLVM, Rust Analyzer, TypeScript, mypy, GraalVM, V8 DevTools',
  genai: 'Hugging Face, vLLM, LangChain, LlamaIndex, Weights & Biases, MLflow',
  'agentic-ai': 'LangGraph, AutoGen, CrewAI, Semantic Kernel, LangSmith, Langfuse',
  testing: 'Playwright, Cypress, Vitest, k6, Pact, Stryker, Testcontainers',
  debugging: 'GDB, LLDB, perf, eBPF, bpftrace, Valgrind, ASan, Chrome DevTools',
  'test-design': 'Playwright, Testcontainers, Pact, Allure, ReportPortal, k6',
};