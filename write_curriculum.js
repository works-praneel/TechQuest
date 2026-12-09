const fs = require('fs');

const curriculum = {
  blockchain: {
    name: "Blockchain Fundamentals",
    modules: {
      foundation: {
        title: "Blockchain Foundations",
        lessons: [
          { id: "blockchain-101", title: "What is Blockchain? Core Concepts", topics: ["distributed ledger", "immutability", "consensus", "cryptographic hashing", "merkle trees"] },
          { id: "blockchain-102", title: "Bitcoin: The First Blockchain", topics: ["UTXO model", "proof of work", "mining", "difficulty adjustment", "block rewards"] },
          { id: "blockchain-103", title: "Ethereum & Smart Contracts", topics: ["EVM", "gas", "solidity basics", "account model", "transactions vs calls"] },
          { id: "blockchain-104", title: "Consensus Mechanisms Deep Dive", topics: ["PoW vs PoS", "delegated PoS", "proof of authority", "finality", "fork choice rules"] },
          { id: "blockchain-105", title: "Cryptography in Blockchain", topics: ["elliptic curve cryptography", "digital signatures", "hash functions", "key derivation", "BIP32/39/44"] },
          { id: "blockchain-106", title: "Blockchain Data Structures", topics: ["merkle patricia tries", "state trees", "receipt trees", "block headers", "light client verification"] }
        ]
      },
      "smart-contracts": {
        title: "Smart Contract Development",
        lessons: [
          { id: "blockchain-201", title: "Solidity Fundamentals", topics: ["variables", "functions", "modifiers", "events", "error handling", "visibility"] },
          { id: "blockchain-202", title: "Advanced Solidity Patterns", topics: ["proxy patterns", "diamond standard", "create2", "assembly", "gas optimization"] },
          { id: "blockchain-203", title: "Token Standards (ERC-20, ERC-721, ERC-1155)", topics: ["fungible tokens", "non-fungible tokens", "semi-fungible", "metadata standards", "royalties"] },
          { id: "blockchain-204", title: "DeFi Primitives", topics: ["AMMs", "lending protocols", "flash loans", "oracles", "yield farming"] },
          { id: "blockchain-205", title: "Security & Auditing", topics: ["reentrancy", "overflow/underflow", "access control", "formal verification", "fuzzing"] },
          { id: "blockchain-206", title: "Testing & Deployment", topics: ["foundry", "hardhat", "forge", "anvil", "mainnet fork testing", "verification"] }
        ]
      },
      advanced: {
        title: "Advanced Topics",
        lessons: [
          { id: "blockchain-301", title: "Layer 2 Scaling Solutions", topics: ["optimistic rollups", "zk rollups", "state channels", "plasma", "validium"] },
          { id: "blockchain-302", title: "Cross-Chain Interoperability", topics: ["bridges", "IBC", "CCIP", "wormhole", "atomic swaps"] },
          { id: "blockchain-303", title: "MEV & Transaction Ordering", topics: ["MEV types", "flashbots", "PBS", "order flow auctions", "MEV protection"] },
          { id: "blockchain-304", title: "Zero-Knowledge Proofs", topics: ["ZK-SNARKs", "ZK-STARKs", "circuit design", "trusted setup", "recursive proofs"] },
          { id: "blockchain-305", title: "Account Abstraction (ERC-4337)", topics: ["user operations", "bundlers", "paymasters", "signature aggregation", "session keys"] },
          { id: "blockchain-306", title: "Blockchain Governance", topics: ["on-chain governance", "snapshot", "dao frameworks", "voting mechanisms", "treasury management"] }
        ]
      },
      specialized: {
        title: "Specialized Applications",
        lessons: [
          { id: "blockchain-401", title: "NFT Ecosystem & Standards", topics: ["ERC-721A", "ERC-6551", "dynamic NFTs", "compressed NFTs", "NFT lending"] },
          { id: "blockchain-402", title: "Stablecoins & CBDCs", topics: ["algorithmic stablecoins", "fiat-backed", "crypto-backed", "CBDC designs", "regulation"] },
          { id: "blockchain-403", title: "Privacy-Preserving Blockchains", topics: ["monero", "zcash", "tornado cash", "aztec", "stealth addresses"] },
          { id: "blockchain-404", title: "Blockchain Storage & Data", topics: ["IPFS", "Filecoin", "Arweave", "data availability", "light clients"] },
          { id: "blockchain-405", title: "Institutional DeFi & RWA", topics: ["tokenized assets", "compliance", "KYC/AML on-chain", "permissioned DeFi", "Ondo Finance"] }
        ]
      },
      capstone: {
        title: "Capstone Projects",
        lessons: [
          { id: "blockchain-501", title: "Boss Battle: Build a DEX", type: "boss", description: "Implement a complete AMM DEX with concentrated liquidity" },
          { id: "blockchain-502", title: "Boss Battle: DAO Governance System", type: "boss", description: "Build a full DAO with proposal execution and treasury management" },
          { id: "blockchain-503", title: "Boss Battle: Cross-Chain Bridge", type: "boss", description: "Design and implement a trust-minimized bridge" },
          { id: "blockchain-601", title: "Project: DeFi Protocol Suite", type: "project", description: "Build lending + AMM + governance token" },
          { id: "blockchain-602", title: "Project: NFT Marketplace with Royalties", type: "project", description: "Full marketplace with ERC-2981 and collection offers" },
          { id: "blockchain-603", title: "Project: L2 Rollup Implementation", type: "project", description: "Deploy a sovereign rollup with custom execution environment" }
        ]
      }
    }
  }
};

fs.writeFileSync('subject_curriculum.json', JSON.stringify(curriculum, null, 2));
console.log('Written blockchain curriculum');