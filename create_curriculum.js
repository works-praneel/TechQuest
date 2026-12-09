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
      }
    }
  }
};

fs.writeFileSync('curriculum_data.json', JSON.stringify(curriculum, null, 2));
console.log('Written curriculum_data.json');