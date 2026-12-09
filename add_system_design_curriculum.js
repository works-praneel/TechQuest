const fs = require('fs');

const existing = JSON.parse(fs.readFileSync('curriculum_data.json', 'utf8'));

existing["system-design"] = {
  name: "System Design & Architecture",
  modules: {
    foundation: {
      title: "System Design Fundamentals",
      lessons: [
        { id: "system-design-101", title: "System Design Process", topics: ["requirements", "constraints", "API design", "data model", "high-level design", "detailed design"] },
        { id: "system-design-102", title: "Scalability Patterns", topics: ["vertical/horizontal", "stateless", "sharding", "replication", "caching", "async processing"] },
        { id: "system-design-103", title: "Availability & Reliability", topics: ["SLA/SLO/SLI", "nines", "fault tolerance", "redundancy", "failover", "chaos engineering"] },
        { id: "system-design-104", title: "Consistency & CAP", topics: ["CAP theorem", "PACELC", "consistency models", "linearizability", "eventual consistency", "conflict resolution"] },
        { id: "system-design-105", title: "Distributed Systems Patterns", topics: ["leader election", "distributed locking", "consensus (Raft/Paxos)", "idempotency", "exactly-once"] },
        { id: "system-design-106", title: "Performance & Latency", topics: ["latency numbers", "tail latency", "throughput", "bottleneck analysis", "profiling", "optimization"] }
      ]
    },
    storage: {
      title: "Data Storage & Databases",
      lessons: [
        { id: "system-design-201", title: "Relational Databases", topics: ["ACID", "isolation levels", "locking", "MVCC", "indexing", "query optimization", "partitioning"] },
        { id: "system-design-202", title: "NoSQL Databases", topics: ["key-value", "document", "column-family", "graph", "wide-column", "NewSQL", "multi-model"] },
        { id: "system-design-203", title: "Caching Strategies", topics: ["cache aside", "read/write through", "write behind", "cache invalidation", "Redis", "Memcached"] },
        { id: "system-design-204", title: "Message Queues & Streaming", topics: ["Kafka", "RabbitMQ", "Pulsar", "NATS", "patterns", "exactly-once", "ordering", "dead letter"] },
        { id: "system-design-205", title: "Search & Analytics", topics: ["Elasticsearch", "inverted index", "log analytics", "OLAP", "columnar", "ClickHouse", "Druid"] },
        { id: "system-design-206", title: "File & Object Storage", topics: ["S3", "HDFS", "Ceph", "MinIO", "erasure coding", "tiering", "CDN", "multipart upload"] }
      ]
    },
    architecture: {
      title: "Architectural Patterns",
      lessons: [
        { id: "system-design-301", title: "Microservices Architecture", topics: ["decomposition", "communication", "service discovery", "API gateway", "circuit breaker", "saga"] },
        { id: "system-design-302", title: "Event-Driven Architecture", topics: ["event sourcing", "CQRS", "event streaming", "choreography", "orchestration", "outbox pattern"] },
        { id: "system-design-303", title: "Serverless Architecture", topics: ["FaaS", "BaaS", "cold starts", "vendor lock-in", "local development", "observability"] },
        { id: "system-design-304", title: "Multi-Region & Global Systems", topics: ["active-active", "active-passive", "data replication", "conflict resolution", "latency routing"] },
        { id: "system-design-305", title: "Security Architecture", topics: ["zero trust", "mTLS", "OAuth2/OIDC", "API security", "secrets management", "compliance"] },
        { id: "system-design-306", title: "Observability & Operations", topics: ["three pillars", "distributed tracing", "structured logging", "metrics", "alerting", "on-call"] }
      ]
    },
    "case-studies": {
      title: "Real-World System Designs",
      lessons: [
        { id: "system-design-401", title: "Design: URL Shortener", topics: ["hashing", "base62", "collision handling", "analytics", "scaling to billions"] },
        { id: "system-design-402", title: "Design: Rate Limiter", topics: ["token bucket", "sliding window", "distributed", "Redis Lua", "algorithms comparison"] },
        { id: "system-design-403", title: "Design: Notification System", topics: ["push/email/SMS", "templates", "preferences", "delivery guarantees", "throttling"] },
        { id: "system-design-404", title: "Design: Chat/Messaging", topics: ["WebSocket", "presence", "message ordering", "group chat", "E2E encryption", "scaling"] },
        { id: "system-design-405", title: "Design: Video Streaming", topics: ["CDN", "adaptive bitrate", "HLS/DASH", "transcoding", "live vs VOD", "DRM"] },
        { id: "system-design-406", title: "Design: Search Engine", topics: ["crawling", "indexing", "ranking", "query processing", "personalization", "real-time"] }
      ]
    },
    capstone: {
      title: "Capstone Projects",
      lessons: [
        { id: "system-design-501", title: "Boss Battle: Design Twitter/X", type: "boss", description: "Timeline, tweets, follow graph, search, trends at 300M DAU" },
        { id: "system-design-502", title: "Boss Battle: Design Uber/Lyft", type: "boss", description: "Matching, routing, pricing, surge, payments, driver/rider apps" },
        { id: "system-design-503", title: "Boss Battle: Design Netflix/YouTube", type: "boss", description: "Encoding, CDN, recommendation, playback, analytics at scale" },
        { id: "system-design-601", title: "Project: Distributed Key-Value Store", type: "project", description: "Raft consensus, sharding, client library, admin CLI" },
        { id: "system-design-602", title: "Project: API Gateway", type: "project", description: "Rate limiting, auth, routing, transformation, observability" },
        { id: "system-design-603", title: "Project: Job Queue System", type: "project", description: "Priority queues, retries, scheduling, distributed workers, DLQ" }
      ]
    }
  }
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(existing, null, 2));
console.log('Added System Design curriculum');