const fs = require('fs');

const existing = JSON.parse(fs.readFileSync('curriculum_data.json', 'utf8'));

existing.agile = {
  name: "Agile & Product Management",
  modules: {
    foundation: {
      title: "Agile Foundations",
      lessons: [
        { id: "agile-101", title: "Agile Manifesto & Principles", topics: ["values", "principles", "mindset", "waterfall vs agile", "scaling challenges"] },
        { id: "agile-102", title: "Scrum Framework", topics: ["roles", "events", "artifacts", "definition of done", "sprint goal", "increment"] },
        { id: "agile-103", title: "Kanban & Flow", topics: ["WIP limits", "cycle time", "lead time", "throughput", "cumulative flow", "classes of service"] },
        { id: "agile-104", title: "Extreme Programming (XP)", topics: ["pair programming", "TDD", "continuous integration", "refactoring", "simple design"] },
        { id: "agile-105", title: "Scaling Frameworks", topics: ["SAFe", "LeSS", "Nexus", "Scrum@Scale", "Spotify model", "when to scale"] },
        { id: "agile-106", title: "Agile Metrics & Reporting", topics: ["velocity", "burndown", "burnup", "cumulative flow", "predictability", "value metrics"] }
      ]
    },
    product: {
      title: "Product Management",
      lessons: [
        { id: "agile-201", title: "Product Discovery", topics: ["user research", "jobs to be done", "outcome vs output", "opportunity solution tree", "continuous discovery"] },
        { id: "agile-202", title: "Product Strategy & Vision", topics: ["vision", "strategy", "roadmap", "OKRs", "north star metric", "product strategy stack"] },
        { id: "agile-203", title: "Backlog Management", topics: ["user stories", "INVEST", "story mapping", "prioritization (WSJF, RICE, MoSCoW)", "refinement"] },
        { id: "agile-204", title: "Release Planning", topics: ["release trains", "PI planning", "capacity planning", "dependencies", "risk management"] },
        { id: "agile-205", title: "Stakeholder Management", topics: ["communication", "expectation setting", "saying no", "executive updates", "conflict resolution"] },
        { id: "agile-206", title: "Product Analytics", topics: ["metrics hierarchy", "A/B testing", "cohort analysis", "funnel analysis", "retention", "product sense"] }
      ]
    },
    advanced: {
      title: "Advanced Practices",
      lessons: [
        { id: "agile-301", title: "Facilitation & Coaching", topics: ["facilitation techniques", "powerful questions", "GROW model", "team dynamics", "psychological safety"] },
        { id: "agile-302", title: "Organizational Change", topics: ["change models", "resistance", "culture change", "leadership agility", "systems thinking"] },
        { id: "agile-303", title: "Technical Practices for Agility", topics: ["trunk-based development", "feature flags", "contract testing", "architectural runway", "technical debt"] },
        { id: "agile-304", title: "Remote & Distributed Agile", topics: ["async communication", "timezone management", "tools", "virtual ceremonies", "team cohesion"] }
      ]
    },
    capstone: {
      title: "Capstone Projects",
      lessons: [
        { id: "agile-401", title: "Boss Battle: Agile Transformation", type: "boss", description: "Design and execute agile transformation for 500-person org" },
        { id: "agile-402", title: "Boss Battle: Product Launch", type: "boss", description: "End-to-end product launch from discovery to market" },
        { id: "agile-403", title: "Boss Battle: Scaling Agile", type: "boss", description: "Implement scaled agile across 50 teams" },
        { id: "agile-501", title: "Project: Product Strategy Deck", type: "project", description: "Complete product strategy with vision, roadmap, OKRs" },
        { id: "agile-502", title: "Project: Agile Coaching Plan", type: "project", description: "Multi-team coaching engagement plan" }
      ]
    }
  }
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(existing, null, 2));
console.log('Added Agile curriculum');