const fs = require('fs');
const path = require('path');

const curriculumPath = path.join(__dirname, 'curriculum_data.json');
const curriculum = JSON.parse(fs.readFileSync(curriculumPath, 'utf8'));

curriculum.agentic_ai = {
  name: "Agentic AI",
  modules: {
    foundation: {
      title: "Agent Fundamentals",
      lessons: [
        { id: "agent-101", title: "Introduction to AI Agents", topics: ["agent vs model", "autonomous loops", "perception-action", "environment interaction"] },
        { id: "agent-102", title: "Agent Architectures: ReAct & Plan-and-Solve", topics: ["ReAct pattern", "thought-action-observation", "Plan-and-Solve", "reflection patterns"] },
        { id: "agent-103", title: "Tool Use & Function Calling", topics: ["tool definition", "schema validation", "function execution", "error handling in tools"] },
        { id: "agent-104", title: "Memory Systems for Agents", topics: ["short-term memory", "long-term vector memory", "episodic memory", "reflection memory"] },
        { id: "agent-105", title: "Planning & Decomposition", topics: ["task decomposition", "hierarchical planning", "tree-of-thought", "self-correction"] },
        { id: "agent-106", title: "Multi-Agent Coordination", topics: ["agent communication", "role-playing agents", "hierarchical teams", "consensus mechanisms"] }
      ]
    },
    frameworks: {
      title: "Agent Frameworks & Tools",
      lessons: [
        { id: "agent-201", title: "LangChain Agents & Tools", topics: ["AgentExecutor", "custom tools", "structured chat agent", "toolkit integration"] },
        { id: "agent-202", title: "LangGraph: Stateful Multi-Agent Workflows", topics: ["state graphs", "conditional edges", "human-in-the-loop", "checkpointing"] },
        { id: "agent-203", title: "AutoGen & Multi-Agent Conversations", topics: ["ConversableAgent", "group chat", "user proxy", "code execution"] },
        { id: "agent-204", title: "CrewAI: Role-Based Agent Teams", topics: ["Crews", "Agents", "Tasks", "process types: sequential vs hierarchical"] },
        { id: "agent-205", title: "Semantic Kernel Agents", topics: ["plugins", "planners", "native functions", "prompt functions"] },
        { id: "agent-206", title: "Web Browsing & Code Execution Agents", topics: ["headless browser control", "DOM tree parsing", "sandbox code runners", "safety guardrails"] }
      ]
    },
    advanced: {
      title: "Production Agent Engineering",
      lessons: [
        { id: "agent-301", title: "Agent Evaluation & Benchmarking", topics: ["SWE-bench", "AgentBench", "trajectory evaluation", "task completion metrics"] },
        { id: "agent-302", title: "Guardrails & Safety in Agent Systems", topics: ["jailbreak defense", "unauthorized tool use prevention", "output sanitization", "human approval workflows"] },
        { id: "agent-303", title: "Observability for Autonomous Agents", topics: ["trace visualization", "token cost per task", "trajectory replay", "Langfuse / Arize"] },
        { id: "agent-304", title: "Autonomous Coding Agents", topics: ["repository understanding", "test-driven generation", "git operations", "patch generation"] }
      ]
    }
  }
};

fs.writeFileSync(curriculumPath, JSON.stringify(curriculum, null, 2));
console.log('Added Agentic AI curriculum');
