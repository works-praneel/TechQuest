// Additional types for progression system
use super::*;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
pub struct XpCurve {
    pub base_xp: u32,
    pub exponent: f32,
    pub max_level: u32,
}

impl Default for XpCurve {
    fn default() -> Self {
        Self {
            base_xp: 100,
            exponent: 1.5,
            max_level: 100,
        }
    }
}

impl XpCurve {
    pub fn xp_for_level(&self, level: u32) -> u32 {
        if level <= 1 { return 0; }
        (self.base_xp as f32 * (level as f32).powf(self.exponent)) as u32
    }
    
    pub fn total_xp_for_level(&self, level: u32) -> u32 {
        (1..=level).map(|l| self.xp_for_level(l)).sum()
    }
    
    pub fn level_from_xp(&self, xp: u32) -> u32 {
        let mut level = 1;
        while self.total_xp_for_level(level + 1) <= xp {
            level += 1;
        }
        level
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CurrencyType {
    Xp,
    HintTokens,
    ContinueTokens,
    SkillPoints,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum MasteryLevel { None = 0, Basic = 1, Proficient = 2, Mastered = 3 }

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NodeProgress {
    pub node_id: String,
    pub status: NodeStatus,
    pub attempts: u32,
    pub best_score: u32,
    pub lives_lost: u32,
    pub hints_used: u32,
    pub time_spent_seconds: u64,
    pub completed_at: Option<DateTime<Utc>>,
    pub mastery_level: MasteryLevel,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum NodeStatus { Locked, Available, InProgress, Completed, Mastered }

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SkillTreeNode {
    pub id: String,
    pub name: String,
    pub description: String,
    pub xp_reward: u32,
    pub currency_rewards: HashMap<CurrencyType, u32>,
    pub prerequisites: Vec<String>,
    pub position: (f32, f32),
    pub node_type: SkillNodeType,
    pub max_mastery: MasteryLevel,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SkillNodeType { Lesson, Challenge, Project, Quiz, Boss, Certification }

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SkillTree {
    pub subject_id: String,
    pub name: String,
    pub nodes: HashMap<String, SkillTreeNode>,
    pub root_nodes: Vec<String>,
}

impl SkillTree {
    pub fn new(subject_id: String, name: String) -> Self {
        Self { subject_id, name, nodes: HashMap::new(), root_nodes: Vec::new() }
    }
    pub fn add_node(&mut self, node: SkillTreeNode) {
        let is_root = node.prerequisites.is_empty();
        let id = node.id.clone();
        self.nodes.insert(id.clone(), node);
        if is_root { self.root_nodes.push(id); }
    }
    pub fn get_node(&self, id: &str) -> Option<&SkillTreeNode> { self.nodes.get(id) }
    pub fn get_available_nodes(&self, completed: &HashMap<String, NodeProgress>) -> Vec<&SkillTreeNode> {
        self.nodes.values().filter(|node| {
            if completed.contains_key(&node.id) { return false; }
            node.prerequisites.iter().all(|prereq| {
                completed.get(prereq).map_or(false, |p| p.status == NodeStatus::Completed || p.status == NodeStatus::Mastered)
            })
        }).collect()
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Wallet {
    pub xp: u32,
    pub hint_tokens: u32,
    pub continue_tokens: u32,
    pub skill_points: u32,
}

impl Wallet {
    pub fn new() -> Self {
        Self { xp: 0, hint_tokens: 0, continue_tokens: 0, skill_points: 0 }
    }
    pub fn add(&mut self, currency: CurrencyType, amount: u32) {
        match currency {
            CurrencyType::Xp => self.xp += amount,
            CurrencyType::HintTokens => self.hint_tokens += amount,
            CurrencyType::ContinueTokens => self.continue_tokens += amount,
            CurrencyType::SkillPoints => self.skill_points += amount,
        }
    }
    pub fn spend(&mut self, currency: CurrencyType, amount: u32) -> bool {
        match currency {
            CurrencyType::Xp => { if self.xp >= amount { self.xp -= amount; true } else { false } },
            CurrencyType::HintTokens => { if self.hint_tokens >= amount { self.hint_tokens -= amount; true } else { false } },
            CurrencyType::ContinueTokens => { if self.continue_tokens >= amount { self.continue_tokens -= amount; true } else { false } },
            CurrencyType::SkillPoints => { if self.skill_points >= amount { self.skill_points -= amount; true } else { false } },
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SkillTreeState {
    pub subject_id: String,
    pub node_progress: HashMap<String, NodeProgress>,
    pub wallet: Wallet,
    pub current_level: u32,
    pub total_xp: u64,
    pub streak_days: u32,
    pub last_active: DateTime<Utc>,
    pub version: u32,
}

impl SkillTreeState {
    pub fn new(subject_id: String) -> Self {
        Self { subject_id, node_progress: HashMap::new(), wallet: Wallet::new(),
            current_level: 1, total_xp: 0, streak_days: 0, last_active: Utc::now(), version: 1 }
    }
    pub fn get_node_progress(&self, node_id: &str) -> Option<&NodeProgress> { self.node_progress.get(node_id) }
    pub fn is_node_completed(&self, node_id: &str) -> bool {
        self.node_progress.get(node_id).map(|p| p.status == NodeStatus::Completed || p.status == NodeStatus::Mastered).unwrap_or(false)
    }
    pub fn is_node_available(&self, node_id: &str, tree: &SkillTree) -> bool {
        if self.is_node_completed(node_id) { return false; }
        tree.get_node(node_id).map_or(false, |node| node.prerequisites.iter().all(|prereq| self.is_node_completed(prereq)))
    }
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct DailyLoginReward {
    pub hint_tokens: u32,
    pub continue_tokens: u32,
    pub skill_points: u32,
    pub streak_days: u32,
}