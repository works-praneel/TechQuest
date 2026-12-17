---
id: "blockchain-101"
title: "Blockchain 101"
type: "lesson"
subject: "blockchain"
estimatedTime: "1-2 hours"
difficulty: "Intermediate"
prerequisites: []
tags: ["blockchain", "distributed ledger", "immutability", "consensus", "cryptographic hashing", "merkle trees"]
---

# Blockchain 101: Introduction to Blockchain Fundamentals

## Overview

This lesson covers distributed ledger, immutability, consensus in Blockchain Fundamentals.

**Estimated Time**: 1-2 hours  
**Difficulty**: Intermediate  
**Type**: Lesson

## Learning Objectives

1. **Distributed ledger** - Apply distributed ledger concepts
2. **Immutability** - Apply immutability concepts
3. **Consensus** - Apply consensus concepts
4. **Cryptographic hashing** - Apply cryptographic hashing concepts
5. **Merkle trees** - Apply merkle trees concepts



## Prerequisites

- Understanding of distributed ledger
- Understanding of immutability
- Understanding of consensus

## Content

### Introduction

Blockchain Fundamentals is a critical domain. This lesson focuses on distributed ledger, immutability, consensus.

### Key Concepts

#### 1. Distributed ledger

A distributed ledger is a database replicated across multiple nodes in a network. Each node maintains an identical copy, and changes are propagated through consensus mechanisms. This eliminates single points of failure and enables trustless coordination.

**Key Takeaways:**
- distributed ledger is essential for applying distributed ledger in Blockchain Fundamentals
- Common pitfalls: assuming immediate finality
- Best practice: wait for sufficient confirmations


#### 2. Immutability

Immutability means once data is written to the blockchain, it cannot be altered without detection. This is achieved through cryptographic hashing where each block references the previous block's hash, creating an unbreakable chain.

**Key Takeaways:**
- immutability is essential for applying immutability in Blockchain Fundamentals
- Common pitfalls: overlooking edge cases
- Best practice: follow established patterns


#### 3. Consensus

Consensus mechanisms ensure all nodes agree on the state of the ledger. Proof of Work (Bitcoin) and Proof of Stake (Ethereum 2.0) are the two dominant approaches, each with different security, decentralization, and energy trade-offs.

**Key Takeaways:**
- consensus is essential for applying consensus in Blockchain Fundamentals
- Common pitfalls: overlooking edge cases
- Best practice: follow established patterns


#### 4. Cryptographic hashing

Hash functions like SHA-256 and Keccak-256 produce fixed-size outputs from arbitrary inputs. They are deterministic, fast to compute, preimage-resistant, and collision-resistant — essential for blockchain integrity.

**Key Takeaways:**
- cryptographic hashing is essential for applying cryptographic hashing in Blockchain Fundamentals
- Common pitfalls: overlooking edge cases
- Best practice: follow established patterns


#### 5. Merkle trees

Merkle trees enable efficient verification of large data structures. Leaf nodes contain data hashes, parent nodes hash their children, and the root hash represents the entire dataset. Used in Bitcoin blocks and Ethereum state trees.

**Key Takeaways:**
- merkle trees is essential for applying merkle trees in Blockchain Fundamentals
- Common pitfalls: overlooking edge cases
- Best practice: follow established patterns



### Hands-On Exercise

**Exercise**: Build a demonstration of distributed ledger and immutability.

**Steps:**
1. Set up environment
2. Implement core logic for distributed ledger
3. Add error handling
4. Write unit tests (>90% coverage)
5. Document implementation
6. Reflect on challenges


### Real-World Application

Building DeFi protocols, NFT marketplaces, DAO governance systems, and cross-chain bridges that secure billions in value.

### Common Pitfalls

- **Distributed ledger**: assuming immediate finality
- **Immutability**: overlooking edge cases
- **Consensus**: overlooking edge cases
- **Cryptographic hashing**: overlooking edge cases
- **Merkle trees**: overlooking edge cases

### Summary

- **Distributed ledger**: Master distributed ledger to build robust blockchain fundamentals systems
- **Immutability**: Master immutability to build robust blockchain fundamentals systems
- **Consensus**: Master consensus to build robust blockchain fundamentals systems
- **Cryptographic hashing**: Master cryptographic hashing to build robust blockchain fundamentals systems
- **Merkle trees**: Master merkle trees to build robust blockchain fundamentals systems

## Resources

### Documentation & References

- Official documentation
- Academic papers
- Industry best practices
- Open source implementations

### Tools & Libraries

- Foundry, Hardhat, Solidity, Ethers.js, viem, Tenderly

### Further Reading

- "Designing Data-Intensive Applications" by Martin Kleppmann
- "Clean Architecture" by Robert Martin
- "Site Reliability Engineering" by Google
- Domain-specific conferences

## Quiz Questions

### Question 1

**What is a key characteristic of distributed ledger?**

A) Centralized database
B) Replicated across multiple nodes with consensus
C) Immutable but not distributed
D) Incorrect answer

> **Correct Answer: B** — This is the defining characteristic of distributed ledger.

### Question 2

**What is a key characteristic of immutability?**

A) Data can be easily modified
B) Data cannot be altered without detection
C) Only applies to blockchain
D) Incorrect answer

> **Correct Answer: B** — This is the defining characteristic of immutability.

### Question 3

**What is a key characteristic of consensus?**

A) Majority vote without crypto
B) Agreement on ledger state across nodes
C) Single leader decides
D) Incorrect answer

> **Correct Answer: B** — This is the defining characteristic of consensus.

---

*Part of TechQuest Blockchain Fundamentals curriculum.*