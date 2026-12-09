const fs = require('fs');

const existing = JSON.parse(fs.readFileSync('curriculum_data.json', 'utf8'));

existing.devops = {
  name: "DevOps & Cloud",
  modules: {
    foundation: {
      title: "DevOps Foundations",
      lessons: [
        { id: "devops-101", title: "DevOps Culture & Principles", topics: ["CALMS", "flow", "feedback", "continual learning", "blameless postmortems"] },
        { id: "devops-102", title: "Version Control Mastery", topics: ["Git internals", "branching strategies", "monorepo vs polyrepo", "git hooks", "semantic versioning"] },
        { id: "devops-103", title: "CI/CD Fundamentals", topics: ["pipeline stages", "build artifacts", "deployment strategies", "feature flags", "rollback"] },
        { id: "devops-104", title: "Containerization with Docker", topics: ["images", "layers", "multi-stage builds", "distroless", "security scanning", "buildkit"] },
        { id: "devops-105", title: "Infrastructure as Code", topics: ["Terraform", "state management", "modules", "workspaces", "policy as code"] },
        { id: "devops-106", title: "Configuration Management", topics: ["Ansible", "idempotency", "roles", "collections", "vault", "dynamic inventory"] }
      ]
    },
    kubernetes: {
      title: "Kubernetes & Orchestration",
      lessons: [
        { id: "devops-201", title: "Kubernetes Architecture", topics: ["control plane", "kubelet", "kube-proxy", "CRI", "CNI", "CSI", "etcd"] },
        { id: "devops-202", title: "Workloads & Scheduling", topics: ["pods", "deployments", "statefulsets", "daemonsets", "jobs/cronjobs", "priority classes"] },
        { id: "devops-203", title: "Networking & Services", topics: ["CNI plugins", "service mesh", "ingress", "network policies", "DNS", "load balancing"] },
        { id: "devops-204", title: "Storage & State", topics: ["PVC/PV", "storage classes", "volume snapshots", "operators", "stateful workloads"] },
        { id: "devops-205", title: "Security & RBAC", topics: ["authentication", "authorization", "admission controllers", "pod security", "OPA Gatekeeper"] },
        { id: "devops-206", title: "Observability", topics: ["Prometheus", "Grafana", "Loki", "Tempo", "OpenTelemetry", "SLI/SLO/SLA"] }
      ]
    },
    cloud: {
      title: "Cloud Platforms",
      lessons: [
        { id: "devops-301", title: "AWS Core Services", topics: ["EC2", "VPC", "S3", "IAM", "RDS", "Lambda", "CloudFormation", "Systems Manager"] },
        { id: "devops-302", title: "Azure Core Services", topics: ["VMs", "VNet", "Blob Storage", "Entra ID", "SQL Database", "Functions", "Bicep"] },
        { id: "devops-303", title: "GCP Core Services", topics: ["Compute Engine", "VPC", "Cloud Storage", "IAM", "Cloud SQL", "Cloud Run", "Deployment Manager"] },
        { id: "devops-304", title: "Serverless & Functions", topics: ["Lambda", "Cloud Functions", "Cloud Run", "Knative", "cold starts", "provisioned concurrency"] },
        { id: "devops-305", title: "Multi-Cloud & Hybrid", topics: ["Anthos", "Arc", "Outposts", "cross-cloud networking", "identity federation"] },
        { id: "devops-306", title: "Cost Optimization", topics: ["FinOps", "rightsizing", "spot instances", "savings plans", "cost allocation", "showback"] }
      ]
    },
    advanced: {
      title: "Advanced DevOps",
      lessons: [
        { id: "devops-401", title: "GitOps & ArgoCD/Flux", topics: ["declarative", "reconciliation", "drift detection", "progressive delivery", "app of apps"] },
        { id: "devops-402", title: "Service Mesh (Istio/Linkerd)", topics: ["mTLS", "traffic management", "resilience", "observability", "authorization policies"] },
        { id: "devops-403", title: "Platform Engineering", topics: ["IDP", "Backstage", "self-service", "golden paths", "developer experience", "platform APIs"] },
        { id: "devops-404", title: "Chaos Engineering", topics: ["hypothesis", "blast radius", "LitmusChaos", "Chaos Mesh", "game days", "reliability"] },
        { id: "devops-405", title: "Policy as Code & Compliance", topics: ["OPA/Rego", "Kyverno", "Gatekeeper", "CIS benchmarks", "continuous compliance"] },
        { id: "devops-406", title: "Supply Chain Security", topics: ["SBOM", "SLSA", "Sigstore", "cosign", "in-toto", "artifact signing"] }
      ]
    },
    capstone: {
      title: "Capstone Projects",
      lessons: [
        { id: "devops-501", title: "Boss Battle: Multi-Region Kubernetes", type: "boss", description: "Deploy active-active K8s across 3 regions with GitOps" },
        { id: "devops-502", title: "Boss Battle: Enterprise Landing Zone", type: "boss", description: "Build complete AWS/Azure/GCP landing zone with guardrails" },
        { id: "devops-503", title: "Boss Battle: Platform Engineering", type: "boss", description: "Build Internal Developer Platform with Backstage" },
        { id: "devops-601", title: "Project: CI/CD Platform", type: "project", description: "Custom pipeline engine with plugin system" },
        { id: "devops-602", title: "Project: Observability Stack", type: "project", description: "Unified logging, metrics, traces with alerting" },
        { id: "devops-603", title: "Project: Disaster Recovery Automation", type: "project", description: "Automated DR with RTO/RPO validation" }
      ]
    }
  }
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(existing, null, 2));
console.log('Added DevOps curriculum');