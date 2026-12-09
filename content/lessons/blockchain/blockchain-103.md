---
id: "blockchain-103"
title: "Ethereum & Smart Contracts"
type: "lesson"
subject: "blockchain"
estimatedTime: "1-2 hours"
difficulty: "Intermediate"
prerequisites: []
tags: ["EVM", "gas", "solidity basics", "account model", "transactions vs calls"]
---

# Ethereum & Smart Contracts

## Overview

This lesson covers EVM, gas, solidity basics in Blockchain Fundamentals.

**Estimated Time**: 1-2 hours  
**Difficulty**: Intermediate  
**Type**: Lesson

## Learning Objectives

1. **EVM** - Apply EVM concepts
2. **Gas** - Apply gas concepts
3. **Solidity basics** - Apply solidity basics concepts
4. **Account model** - Apply account model concepts
5. **Transactions vs calls** - Apply transactions vs calls concepts



## Prerequisites

- Understanding of EVM
- Understanding of gas
- Understanding of solidity basics

## Content

### Introduction

Blockchain Fundamentals is a critical domain. This lesson focuses on EVM, gas, solidity basics.

### Key Concepts

#### 1. EVM

Ethereum Virtual Machine (EVM) is a stack-based virtual machine executing smart contract bytecode. Turing-complete, gas-metered, deterministic execution across all nodes.

**Key Takeaways:**
- EVM is essential for applying EVM in Blockchain Fundamentals
- Common pitfalls: overlooking edge cases
- Best practice: follow established patterns


#### 2. Gas

Gas measures computational effort in Ethereum. Each opcode has a gas cost. Users pay gas fees (gas used * gas price) to validators. Prevents infinite loops and spam.

**Key Takeaways:**
- gas is essential for applying gas in Blockchain Fundamentals
- Common pitfalls: overlooking edge cases
- Best practice: follow established patterns


#### 3. Solidity basics

Solidity is Ethereum's primary smart contract language. Statically typed, inheritance, libraries, events, modifiers. Compiles to EVM bytecode.

**Key Takeaways:**
- solidity basics is essential for applying solidity basics in Blockchain Fundamentals
- Common pitfalls: overlooking edge cases
- Best practice: follow established patterns


#### 4. Account model

Ethereum uses account-based model (vs UTXO). Externally Owned Accounts (EOAs) controlled by private keys. Contract Accounts controlled by code. Both have balance and nonce.

**Key Takeaways:**
- account model is essential for applying account model in Blockchain Fundamentals
- Common pitfalls: overlooking edge cases
- Best practice: follow established patterns


#### 5. Transactions vs calls

Transactions modify state, cost gas, included in blocks. Calls (eth_call) are read-only, free, executed locally. Static calls (STATICCALL) cannot modify state.

**Key Takeaways:**
- transactions vs calls is essential for applying transactions vs calls in Blockchain Fundamentals
- Common pitfalls: overlooking edge cases
- Best practice: follow established patterns



### Hands-On Exercise

**Exercise**: Build a demonstration of EVM and gas.

**Steps:**
1. Set up environment
2. Implement core logic for EVM
3. Add error handling
4. Write unit tests (>90% coverage)
5. Document implementation
6. Reflect on challenges


### Real-World Application

Building DeFi protocols, NFT marketplaces, DAO governance systems, and cross-chain bridges that secure billions in value.

### Common Pitfalls

- **EVM**: overlooking edge cases
- **Gas**: overlooking edge cases
- **Solidity basics**: overlooking edge cases
- **Account model**: overlooking edge cases
- **Transactions vs calls**: overlooking edge cases

### Summary

- **EVM**: Master EVM to build robust blockchain fundamentals systems
- **Gas**: Master gas to build robust blockchain fundamentals systems
- **Solidity basics**: Master solidity basics to build robust blockchain fundamentals systems
- **Account model**: Master account model to build robust blockchain fundamentals systems
- **Transactions vs calls**: Master transactions vs calls to build robust blockchain fundamentals systems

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

**What is a key characteristic of EVM?**

A) Incorrect A
B) Core concept in the domain
C) Incorrect B
D) Incorrect answer

> **Correct Answer: B** — This is the defining characteristic of EVM.

### Question 2

**What is a key characteristic of gas?**

A) Incorrect A
B) Core concept in the domain
C) Incorrect B
D) Incorrect answer

> **Correct Answer: B** — This is the defining characteristic of gas.

### Question 3

**What is a key characteristic of solidity basics?**

A) Incorrect A
B) Core concept in the domain
C) Incorrect B
D) Incorrect answer

> **Correct Answer: B** — This is the defining characteristic of solidity basics.

---

*Part of TechQuest Blockchain Fundamentals curriculum.*