const fs = require('fs');

const existing = JSON.parse(fs.readFileSync('curriculum_data.json', 'utf8'));

existing.genai = {
  name: "Generative AI & LLMs",
  modules: {
    foundation: {
      title: "Foundations of Generative AI",
      lessons: [
        { id: "genai-101", title: "Deep Learning Refresher", topics: ["neural networks", "backpropagation", "CNNs", "RNNs", "attention", "transformers"] },
        { id: "genai-102", title: "Transformer Architecture", topics: ["self-attention", "multi-head", "positional encoding", "encoder-decoder", "scaling laws"] },
        { id: "genai-103", title: "LLM Training Pipeline", topics: ["pretraining", "tokenization", "data curation", "scaling laws", "compute optimal", "checkpointing"] },
        { id: "genai-104", title: "Model Architectures", topics: ["GPT", "BERT", "T5", "LLaMA", "Mixture of Experts", "Retrieval-Augmented", "State Space Models"] },
        { id: "genai-105", title: "Inference & Serving", topics: ["KV cache", "speculative decoding", "continuous batching", "PagedAttention", "vLLM", "TensorRT-LLM"] },
        { id: "genai-106", title: "Evaluation & Benchmarks", topics: ["MMLU", "HELM", "HumanEval", "MT-Bench", "LMSYS Chatbot Arena", "custom evals"] }
      ]
    },
    "prompt-engineering": {
      title: "Prompt Engineering & Applications",
      lessons: [
        { id: "genai-201", title: "Prompt Engineering Fundamentals", topics: ["zero-shot", "few-shot", "chain-of-thought", "tree-of-thought", "self-consistency", "ReAct"] },
        { id: "genai-202", title: "Advanced Prompting", topics: ["meta-prompting", "prompt optimization", "DSPy", "soft prompts", "prefix tuning", "prompt templates"] },
        { id: "genai-203", title: "RAG (Retrieval-Augmented Generation)", topics: ["embeddings", "vector databases", "chunking", "hybrid search", "reranking", "long-context RAG", "GraphRAG"] },
        { id: "genai-204", title: "Tool Use & Function Calling", topics: ["OpenAI functions", "LangChain tools", "agents", "planning", "code execution", "web search"] },
        { id: "genai-205", title: "Structured Output & Constraints", topics: ["JSON mode", "grammar-constrained", "Outlines", "guidance", "instructor", "Pydantic validation"] },
        { id: "genai-206", title: "Multimodal Models", topics: ["CLIP", "GPT-4V", "Gemini", "LLaVA", "image generation", "video understanding", "audio"] }
      ]
    },
    "fine-tuning": {
      title: "Fine-Tuning & Customization",
      lessons: [
        { id: "genai-301", title: "Supervised Fine-Tuning (SFT)", topics: ["instruction tuning", "chat templates", "data formatting", "LoRA/QLoRA", "full fine-tuning", "FSDP"] },
        { id: "genai-302", title: "Preference Alignment", topics: ["RLHF", "DPO", "KTO", "PPO", "reward modeling", "constitutional AI", "RLAIF"] },
        { id: "genai-303", title: "Parameter-Efficient Fine-Tuning", topics: ["LoRA", "QLoRA", "AdaLoRA", "prefix tuning", "prompt tuning", "IA³", "vera"] },
        { id: "genai-304", title: "Continual Learning", topics: ["catastrophic forgetting", "replay", "regularization", "parameter isolation", "task arithmetic"] },
        { id: "genai-305", title: "Distillation & Quantization", topics: ["knowledge distillation", "GPTQ", "AWQ", "GGUF", "EXL2", "bitsandbytes", "calibration"] }
      ]
    },
    production: {
      title: "Production LLMs",
      lessons: [
        { id: "genai-401", title: "LLM Operations (LLMOps)", topics: ["model registry", "experiment tracking", "CI/CD for LLMs", "canary deployment", "A/B testing", "monitoring"] },
        { id: "genai-402", title: "Guardrails & Safety", topics: ["content filtering", "PII detection", "prompt injection defense", "jailbreak prevention", "NeMo Guardrails"] },
        { id: "genai-403", title: "Cost Optimization", topics: ["model selection", "caching", "request batching", "smaller models", "distillation", "routing"] },
        { id: "genai-404", title: "Privacy & Compliance", topics: ["data privacy", "federated learning", "differential privacy", "on-device inference", "regulations"] }
      ]
    },
    capstone: {
      title: "Capstone Projects",
      lessons: [
        { id: "genai-501", title: "Boss Battle: Train a 7B Model", type: "boss", description: "End-to-end pretraining + SFT + DPO on custom dataset" },
        { id: "genai-502", title: "Boss Battle: Production RAG System", type: "boss", description: "Enterprise RAG with hybrid search, reranking, evaluation pipeline" },
        { id: "genai-503", title: "Boss Battle: Multimodal Assistant", type: "boss", description: "Vision-language model with tool use and memory" },
        { id: "genai-601", title: "Project: LLM Evaluation Framework", type: "project", description: "Automated eval with custom benchmarks and human alignment" },
        { id: "genai-602", title: "Project: Fine-Tuning Pipeline", type: "project", description: "Configurable LoRA/QLoRA training with experiment tracking" },
        { id: "genai-603", title: "Project: LLM Gateway", type: "project", description: "Unified API with routing, caching, guardrails, cost tracking" }
      ]
    }
  }
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(existing, null, 2));
console.log('Added GenAI curriculum');