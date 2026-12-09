import json
import os
from pathlib import Path

# Load curriculum and topic details
with open('curriculum_complete.json', 'r', encoding='utf-8') as f:
    curriculum = json.load(f)

with open('topic_details_all.json', 'r', encoding='utf-8') as f:
    topic_details = json.load(f)

print(f"Loaded curriculum with {len(curriculum)} subjects")
print(f"Loaded {len(topic_details)} topic details")

# Helper functions
def get_topic_detail(topic):
    key = topic.lower()
    return topic_details.get(key, f"{topic.capitalize()} is a fundamental concept in this domain. Understanding it is crucial for mastery.")

def get_topic_application(topic):
    apps = {
        'distributed ledger': 'building decentralized applications',
        'smart contracts': 'automating trustless agreements',
        'mqtt': 'IoT device communication',
        'sensors': 'collecting real-world data',
        'cia triad': 'designing secure systems',
        'owasp top 10': 'securing web applications',
        'ci/cd': 'automating software delivery',
        'kubernetes': 'orchestrating containers at scale',
        'scrum': 'managing complex product development',
        'big o': 'analyzing algorithm efficiency',
        'dynamic programming': 'solving optimization problems',
        'solid': 'writing maintainable code',
        'tcp/ip': 'building network applications',
        'cap theorem': 'designing distributed databases',
        'type systems': 'catching bugs at compile time',
        'transformers': 'building language models',
        'rag': 'grounding LLMs in facts',
        'react': 'building autonomous agents',
        'testing pyramid': 'balancing test coverage and speed',
        'race conditions': 'writing correct concurrent code',
        'testability': 'reducing testing effort',
    }
    return apps.get(topic.lower(), 'solving real-world problems')

def get_topic_pitfall(topic):
    pitfalls = {
        'distributed ledger': 'assuming immediate finality',
        'smart contracts': 'reentrancy vulnerabilities',
        'mqtt': 'not handling QoS 1/2 properly',
        'sensors': 'ignoring calibration and drift',
        'cia triad': 'focusing only on confidentiality',
        'owasp top 10': 'treating it as a checklist',
        'ci/cd': 'skipping tests for speed',
        'kubernetes': 'not setting resource limits',
        'scrum': 'treating ceremonies as rituals',
        'big o': 'ignoring constant factors',
        'dynamic programming': 'exponential space complexity',
        'solid': 'over-engineering simple cases',
        'tcp/ip': 'assuming reliable delivery',
        'cap theorem': 'claiming CA systems exist',
        'type systems': 'using `any` everywhere',
        'transformers': 'ignoring context limits',
        'rag': 'poor chunking strategy',
        'react': 'infinite loops without guards',
        'testing pyramid': 'inverted pyramid (too many E2E)',
        'race conditions': 'assuming thread-safe libraries',
        'testability': 'testing implementation details',
    }
    return pitfalls.get(topic.lower(), 'overlooking edge cases')

def get_topic_best_practice(topic):
    practices = {
        'distributed ledger': 'wait for sufficient confirmations',
        'smart contracts': 'use established patterns (OpenZeppelin)',
        'mqtt': 'use QoS 1 for critical messages',
        'sensors': 'implement sensor fusion',
        'cia triad': 'apply defense in depth',
        'owasp top 10': 'integrate security in SDLC',
        'ci/cd': 'fail fast, fix fast',
        'kubernetes': 'define requests/limits for all pods',
        'scrum': 'focus on outcomes, not output',
        'big o': 'profile before optimizing',
        'dynamic programming': 'identify state and transitions clearly',
        'solid': 'apply pragmatically, not dogmatically',
        'tcp/ip': 'handle partial reads/writes',
        'cap theorem': 'choose consistency model per use case',
        'type systems': 'enable strict mode',
        'transformers': 'use KV caching for inference',
        'rag': 'implement hybrid search + reranking',
        'react': 'limit max iterations',
        'testing pyramid': 'invest in unit and contract tests',
        'race conditions': 'use immutable data structures',
        'testability': 'test behavior, not implementation',
    }
    return practices.get(topic.lower(), 'follow established patterns')

def get_topic_summary(topic):
    return f"Master {topic} to build robust systems"

def get_real_world_application(subject_id):
    apps = {
        'blockchain': 'Building DeFi protocols, NFT marketplaces, DAO governance systems, and cross-chain bridges that secure billions in value.',
        'iot': 'Deploying industrial monitoring, smart city infrastructure, connected vehicles, and agricultural sensors at massive scale.',
        'cybersecurity': 'Defending enterprise networks, conducting penetration tests, building secure architectures, and responding to advanced threats.',
        'devops': 'Operating planet-scale systems at companies like Netflix, Uber, and Google with 99.99% availability.',
        'agile': 'Leading product teams at Spotify, Amazon, and Microsoft to deliver customer value continuously.',
        'dsa': 'Optimizing algorithms at Google, Facebook, and trading firms where microseconds matter.',
        'oops': 'Architecting maintainable systems at scale — from operating systems to enterprise applications.',
        'networks': 'Designing ISP backbones, data center fabrics, and content delivery networks serving billions.',
        'system-design': 'Architecting systems like Twitter, Uber, Netflix, and WhatsApp that serve hundreds of millions.',
        'languages': 'Building compilers, runtimes, and language tools that power the software industry.',
        'genai': 'Creating AI assistants, code generators, content creators, and enterprise knowledge systems.',
        'agentic-ai': 'Automating complex workflows: software engineering, research, data analysis, customer support.',
        'testing': 'Ensuring quality at scale for mission-critical systems in finance, healthcare, and aerospace.',
        'debugging': 'Resolving production incidents at hyperscale — memory leaks, race conditions, performance regressions.',
        'test-design': 'Building test platforms that enable thousands of engineers to ship confidently every day.',
    }
    return apps.get(subject_id, 'Applying these concepts to solve real-world engineering challenges.')

def get_common_pitfalls(topics):
    return '\n'.join([f'- **{t.capitalize()}**: {get_topic_pitfall(t)}' for t in topics])

def get_resources(subject_id):
    base = [
        '- Official documentation for relevant technologies',
        '- Academic papers and research publications',
        '- Industry best practice guides',
        '- Open source reference implementations',
    ]
    return '\n'.join(base)

def get_tools(subject_id):
    tools = {
        'blockchain': 'Foundry, Hardhat, Solidity, Ethers.js, viem, Tenderly',
        'iot': 'ESP-IDF, Zephyr RTOS, MQTT Explorer, Node-RED, InfluxDB, Grafana',
        'cybersecurity': 'Burp Suite, Nmap, Metasploit, Wireshark, Volatility, Ghidra',
        'devops': 'Docker, Kubernetes, Terraform, ArgoCD, Prometheus, Grafana, Helm',
        'agile': 'Jira, Linear, Miro, Mural, Retrium, Planning Poker apps',
        'dsa': 'LeetCode, Codeforces, AtCoder, Competitive Programming 4, CP-Algorithms',
        'oops': 'IntelliJ, VS Code, ReSharper, SonarQube, ArchUnit, PlantUML',
        'networks': 'Wireshark, GNS3, EVE-NG, Cisco Packet Tracer, FRRouting, BIRD',
        'system-design': 'Draw.io, Excalidraw, PlantUML, Mermaid, Structurizr, C4-PlantUML',
        'languages': 'LLVM, Rust Analyzer, TypeScript, mypy, GraalVM, V8 DevTools',
        'genai': 'Hugging Face, vLLM, LangChain, LlamaIndex, Weights & Biases, MLflow',
        'agentic-ai': 'LangGraph, AutoGen, CrewAI, Semantic Kernel, LangSmith, Langfuse',
        'testing': 'Playwright, Cypress, Vitest, k6, Pact, Stryker, Testcontainers',
        'debugging': 'GDB, LLDB, perf, eBPF, bpftrace, Valgrind, ASan, Chrome DevTools',
        'test-design': 'Playwright, Testcontainers, Pact, Allure, ReportPortal, k6',
    }
    return f'- {tools.get(subject_id, "Industry-standard tools for this domain")}'

def get_further_reading():
    return '- **"Designing Data-Intensive Applications"** by Martin Kleppmann\n- **"Clean Architecture"** by Robert Martin\n- **"Site Reliability Engineering"** by Google\n- **Domain-specific conferences and journals**'

def get_correct_answer(topic):
    answers = {
        'distributed ledger': 'Replicated across multiple nodes with consensus',
        'immutability': 'Data cannot be altered without detection',
        'consensus': 'Agreement on ledger state across nodes',
        'mqtt': 'Lightweight pub/sub protocol for constrained devices',
        'sensors': 'Convert physical phenomena to electrical signals',
        'cia triad': 'Confidentiality, Integrity, Availability',
        'ci/cd': 'Automated build, test, and deploy pipeline',
        'kubernetes': 'Container orchestration platform',
        'scrum': 'Framework with roles, events, and artifacts',
        'big o': 'Upper bound of algorithm complexity',
        'dynamic programming': 'Optimal substructure + overlapping subproblems',
        'transformers': 'Self-attention mechanism for parallel processing',
        'rag': 'Combines retrieval with generation',
        'testing pyramid': 'Many unit, fewer integration, few E2E tests',
        'race conditions': 'Timing-dependent concurrent access bugs',
    }
    return answers.get(topic.lower(), 'Core concept in the domain')

def get_wrong_answer(topic, variant):
    wrong = {
        'distributed ledger': ['Centralized database with single authority', 'Immutable but not distributed'],
        'immutability': ['Data can be easily modified', 'Only applies to blockchain'],
        'consensus': ['Majority vote without cryptography', 'Single leader decides everything'],
        'mqtt': ['Heavy HTTP-based protocol', 'Only works on TCP'],
        'sensors': ['Only digital output', 'No calibration needed'],
        'cia triad': ['Confidentiality, Integrity, Authentication', 'Confidentiality, Integrity, Authorization'],
        'ci/cd': ['Manual deployment process', 'Continuous Integration only'],
        'kubernetes': ['Virtual machine manager', 'Only for stateless apps'],
        'scrum': ['Waterfall methodology', 'No defined roles'],
        'big o': ['Exact runtime in seconds', 'Lower bound only'],
        'dynamic programming': ['Greedy algorithm', 'Divide and conquer only'],
        'transformers': ['RNN with attention', 'CNN for sequences'],
        'rag': ['Fine-tuning only', 'Prompt engineering only'],
        'testing pyramid': ['Many E2E, few unit tests', 'Only integration tests'],
        'race conditions': ['Deterministic bugs', 'Only in multi-process'],
    }
    arr = wrong.get(topic.lower(), ['Incorrect option A', 'Incorrect option B'])
    return arr[variant % len(arr)]

def get_correct_answer_explanation(topic):
    return f"This is the defining characteristic of {topic}. Understanding this is essential for practical application."

def generate_quiz_questions(lesson_id, topics):
    questions = []
    for i, topic in enumerate(topics[:3]):
        q_num = i + 1
        questions.append(f"""### Question {q_num}

**What is a key characteristic of {topic}?**

A) {get_wrong_answer(topic, 0)}
B) {get_correct_answer(topic)}
C) {get_wrong_answer(topic, 1)}
D) {get_wrong_answer(topic, 2)}

> **Correct Answer: B** — {get_correct_answer_explanation(topic)}""")
    return '\n\n'.join(questions)


def generate_lesson_content(subject_id, subject_name, lesson):
    is_boss = lesson.get('type') == 'boss'
    is_project = lesson.get('type') == 'project'
    lesson_id = lesson['id']
    title = lesson['title']
    topics = lesson.get('topics', ['core concepts'])
    
    if is_boss:
        return generate_boss_content(subject_id, subject_name, lesson)
    elif is_project:
        return generate_project_content(subject_id, subject_name, lesson)
    
    topics_list = '\n'.join([f'- **{t.capitalize()}**: {get_topic_detail(t)}' for t in topics])
    key_takeaways = '\n'.join([f'- {get_topic_best_practice(t)}' for t in topics])
    
    return f"""---
id: {lesson_id}
title: "{title}"
subject: {subject_id}
type: lesson
duration_minutes: 45
difficulty: intermediate
topics: {json.dumps(topics)}
---

# {title}

## Overview
Welcome to **{title}**, part of the **{subject_name}** curriculum. In this module, you will gain hands-on mastery over foundational and production-grade concepts.

### Learning Objectives
By the end of this lesson, you will be able to:
- Understand and explain core principles of {', '.join(topics[:3])}
- Identify industry trade-offs, architecture patterns, and operational pitfalls
- Apply hands-on techniques directly in production environments

---

## Deep Dive & Core Concepts

{topics_list}

---

## Real-World Applications & Industry Context

{get_real_world_application(subject_id)}

### Architecture Considerations
When architecting systems with these technologies:
- **Resilience**: Design with zero single points of failure.
- **Observability**: Instrument metrics, distributed tracing, and structured logs.
- **Security**: Apply principle of least privilege and defense in depth.

---

## Common Pitfalls & Anti-Patterns

{get_common_pitfalls(topics)}

---

## Hands-On Implementation Exercise

### Scenario
You are tasked with evaluating and implementing a reference prototype incorporating {topics[0] if topics else 'the core concept'}.

### Step-by-Step Instructions
1. Initialize your local development environment using standard tooling.
2. Configure basic telemetry, state validation, and error boundaries.
3. Implement the primary logic ensuring edge cases (timeouts, concurrency, network partition) are handled.
4. Execute unit and integration tests to verify correctness and resilience.

---

## Key Takeaways

{key_takeaways}

---

## Tools & Ecosystem

{get_tools(subject_id)}

---

## Further Reading & References

{get_resources(subject_id)}
{get_further_reading()}

---

## Knowledge Check Quiz

{generate_quiz_questions(lesson_id, topics)}
"""
