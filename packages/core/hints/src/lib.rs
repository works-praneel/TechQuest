// Hints system for TechQuest
use wasm_bindgen::prelude::*;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use chrono::{DateTime, Utc};
use thiserror::Error;

#[derive(Error, Debug, Serialize, Deserialize)]
pub enum HintsError {
    #[error("Insufficient hint tokens: need {needed}, have {have}")]
    InsufficientTokens { needed: u32, have: u32 },
    #[error("Hint not found: {0}")]
    HintNotFound(String),
    #[error("Hint already unlocked: {0}")]
    AlreadyUnlocked(String),
    #[error("Invalid tier: {0}")]
    InvalidTier(u8),
}

impl From<HintsError> for JsValue {
    fn from(err: HintsError) -> Self {
        JsValue::from_str(&err.to_string())
    }
}

impl From<serde_json::Error> for HintsError {
    fn from(err: serde_json::Error) -> Self {
        HintsError::HintNotFound(err.to_string())
    }
}

pub type Result<T> = std::result::Result<T, HintsError>;

/// Hint tier levels
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum HintTier {
    Free = 1,      // Concept reminder, keyword highlight
    Guided = 2,    // Step-by-step guidance, pseudocode
    Solution = 3,  // Full solution walkthrough
}

impl HintTier {
    pub fn cost(&self) -> u32 {
        match self {
            HintTier::Free => 0,
            HintTier::Guided => 1,
            HintTier::Solution => 3,
        }
    }

    pub fn from_u8(tier: u8) -> Result<Self> {
        match tier {
            1 => Ok(HintTier::Free),
            2 => Ok(HintTier::Guided),
            3 => Ok(HintTier::Solution),
            _ => Err(HintsError::InvalidTier(tier)),
        }
    }
}

/// Individual hint definition
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Hint {
    pub id: String,
    pub node_id: String,
    pub tier: HintTier,
    pub title: String,
    pub content: String,
    pub trigger: HintTrigger,
    pub unlock_condition: Option<String>,
    pub auto_unlock_after_failures: Option<u32>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum HintTrigger {
    Manual,
    AutoAfterFailures,
    TimeBased,
}

/// Hints available for a node
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NodeHints {
    pub node_id: String,
    pub hints: Vec<Hint>,
}
/// User's hint usage state
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HintState {
    pub node_id: String,
    pub unlocked_tiers: Vec<HintTier>,
    pub used_tiers: Vec<HintTier>,
    pub failure_count: u32,
    pub time_spent_seconds: u64,
    pub last_updated: DateTime<Utc>,
}

impl HintState {
    pub fn new(node_id: String) -> Self {
        Self {
            node_id,
            unlocked_tiers: vec![HintTier::Free],
            used_tiers: Vec::new(),
            failure_count: 0,
            time_spent_seconds: 0,
            last_updated: Utc::now(),
        }
    }

    pub fn is_unlocked(&self, tier: HintTier) -> bool {
        self.unlocked_tiers.contains(&tier)
    }

    pub fn is_used(&self, tier: HintTier) -> bool {
        self.used_tiers.contains(&tier)
    }

    pub fn unlock_tier(&mut self, tier: HintTier) {
        if !self.unlocked_tiers.contains(&tier) {
            self.unlocked_tiers.push(tier);
            self.last_updated = Utc::now();
        }
    }

    pub fn use_hint(&mut self, tier: HintTier) {
        if self.is_unlocked(tier) && !self.used_tiers.contains(&tier) {
            self.used_tiers.push(tier);
            self.last_updated = Utc::now();
        }
    }

    pub fn record_failure(&mut self) {
        self.failure_count += 1;
        self.last_updated = Utc::now();
    }

    pub fn add_time_spent(&mut self, seconds: u64) {
        self.time_spent_seconds += seconds;
        self.last_updated = Utc::now();
    }
}

/// Hints manager
#[derive(Debug, Clone)]
pub struct HintsManager {
    node_hints: HashMap<String, NodeHints>,
    hint_states: HashMap<String, HintState>,
}

impl HintsManager {
    pub fn new() -> Self {
        Self {
            node_hints: HashMap::new(),
            hint_states: HashMap::new(),
        }
    }

    pub fn register_hints(&mut self, hints: NodeHints) {
        self.node_hints.insert(hints.node_id.clone(), hints);
    }

    pub fn get_hints(&self, node_id: &str) -> Option<&NodeHints> {
        self.node_hints.get(node_id)
    }

    pub fn get_state(&mut self, node_id: &str) -> &mut HintState {
        self.hint_states.entry(node_id.to_string())
            .or_insert_with(|| HintState::new(node_id.to_string()))
    }

    pub fn unlock_hint(&mut self, node_id: &str, tier: HintTier) -> Result<()> {
        let hints = self.node_hints.get(node_id)
            .ok_or(HintsError::HintNotFound(node_id.to_string()))?;
        
        let hint = hints.hints.iter().find(|h| h.tier == tier)
            .ok_or(HintsError::HintNotFound(format!("{} tier {:?}", node_id, tier)))?;

        if hint.trigger == HintTrigger::Manual {
            let state = self.get_state(node_id);
            if state.is_unlocked(tier) {
                return Err(HintsError::AlreadyUnlocked(format!("{} tier {:?}", node_id, tier)));
            }
            state.unlock_tier(tier);
        }
        Ok(())
    }

    pub fn use_hint(&mut self, node_id: &str, tier: HintTier, hint_tokens: &mut u32) -> Result<Hint> {
        let cost = tier.cost();
        
        // Check tokens first
        if *hint_tokens < cost {
            return Err(HintsError::InsufficientTokens { needed: cost, have: *hint_tokens });
        }

        // Get hint info (we need to clone it to avoid borrow issues)
        let hints = self.node_hints.get(node_id)
            .ok_or(HintsError::HintNotFound(node_id.to_string()))?;
        
        let hint = hints.hints.iter().find(|h| h.tier == tier)
            .ok_or(HintsError::HintNotFound(format!("{} tier {:?}", node_id, tier)))?;
        
        let hint_clone = hint.clone();
        
        // Now update state
        let state = self.get_state(node_id);
        if !state.is_unlocked(tier) {
            state.unlock_tier(tier);
        }
        state.use_hint(tier);
        *hint_tokens -= cost;
        
        Ok(hint_clone)
    }

    pub fn record_failure(&mut self, node_id: &str) {
        let state = self.get_state(node_id);
        state.record_failure();
        
        // Get hints to check for auto-unlock - clone to avoid borrow issues
        if let Some(hints) = self.node_hints.get(node_id).cloned() {
            for hint in &hints.hints {
                if hint.trigger == HintTrigger::AutoAfterFailures {
                    if let Some(threshold) = hint.auto_unlock_after_failures {
                        let state = self.get_state(node_id);
                        if state.failure_count >= threshold && !state.is_unlocked(hint.tier) {
                            state.unlock_tier(hint.tier);
                        }
                    }
                }
            }
        }
    }

    pub fn add_time_spent(&mut self, node_id: &str, seconds: u64) {
        let state = self.get_state(node_id);
        state.add_time_spent(seconds);
        
        // Get hints to check for time-based unlock - clone to avoid borrow issues
        if let Some(hints) = self.node_hints.get(node_id).cloned() {
            for hint in &hints.hints {
                if hint.trigger == HintTrigger::TimeBased {
                    if let Some(condition) = &hint.unlock_condition {
                        if condition.starts_with("time_spent_") {
                            if let Ok(threshold_secs) = condition["time_spent_".len()..].parse::<u64>() {
                                let state = self.get_state(node_id);
                                if state.time_spent_seconds >= threshold_secs && !state.is_unlocked(hint.tier) {
                                    state.unlock_tier(hint.tier);
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    pub fn get_available_hints(&self, node_id: &str) -> Vec<&Hint> {
        if let Some(hints) = self.node_hints.get(node_id) {
            if let Some(state) = self.hint_states.get(node_id) {
                return hints.hints.iter()
                    .filter(|h| state.is_unlocked(h.tier))
                    .collect();
            }
            return hints.hints.iter()
                .filter(|h| h.tier == HintTier::Free)
                .collect();
        }
        Vec::new()
    }
}

// WASM bindings - Use standalone functions instead of impl HintsManager
// because HashMap doesn't implement wasm_bindgen traits

#[wasm_bindgen]
pub fn hints_manager_new() -> *mut HintsManager {
    Box::into_raw(Box::new(HintsManager::new()))
}

#[wasm_bindgen]
pub fn hints_manager_free(ptr: *mut HintsManager) {
    if !ptr.is_null() {
        unsafe { Box::from_raw(ptr); }
    }
}

#[wasm_bindgen]
pub fn hints_manager_register_hints(ptr: *mut HintsManager, hints_json: &str) -> std::result::Result<(), JsValue> {
    if ptr.is_null() {
        return Err(JsValue::from_str("Null pointer"));
    }
    let manager = unsafe { &mut *ptr };
    let hints: NodeHints = serde_json::from_str(hints_json)
        .map_err(|e| JsValue::from_str(&e.to_string()))?;
    manager.register_hints(hints);
    Ok(())
}

#[wasm_bindgen]
pub fn hints_manager_get_hints(ptr: *mut HintsManager, node_id: &str) -> std::result::Result<String, JsValue> {
    if ptr.is_null() {
        return Err(JsValue::from_str("Null pointer"));
    }
    let manager = unsafe { &mut *ptr };
    if let Some(hints) = manager.get_hints(node_id) {
        serde_json::to_string(hints)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    } else {
        Err(JsValue::from_str("Hints not found"))
    }
}

#[wasm_bindgen]
pub fn hints_manager_use_hint(ptr: *mut HintsManager, node_id: &str, tier: u8, hint_tokens: u32) -> std::result::Result<String, JsValue> {
    if ptr.is_null() {
        return Err(JsValue::from_str("Null pointer"));
    }
    let manager = unsafe { &mut *ptr };
    let tier = HintTier::from_u8(tier)
        .map_err(|e| JsValue::from_str(&e.to_string()))?;
    
    let mut tokens = hint_tokens;
    let hint = manager.use_hint(node_id, tier, &mut tokens)
        .map_err(|e| JsValue::from_str(&e.to_string()))?;
    
    // Return JSON with both hint and remaining tokens
    #[derive(Serialize)]
    struct UseHintResult {
        hint: Hint,
        remaining_tokens: u32,
    }
    
    serde_json::to_string(&UseHintResult {
        hint,
        remaining_tokens: tokens,
    })
        .map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn hints_manager_record_failure(ptr: *mut HintsManager, node_id: &str) {
    if ptr.is_null() {
        return;
    }
    let manager = unsafe { &mut *ptr };
    manager.record_failure(node_id);
}

#[wasm_bindgen]
pub fn hints_manager_add_time_spent(ptr: *mut HintsManager, node_id: &str, seconds: u64) {
    if ptr.is_null() {
        return;
    }
    let manager = unsafe { &mut *ptr };
    manager.add_time_spent(node_id, seconds);
}

#[wasm_bindgen]
pub fn hints_manager_get_available_hints(ptr: *mut HintsManager, node_id: &str) -> std::result::Result<String, JsValue> {
    if ptr.is_null() {
        return Err(JsValue::from_str("Null pointer"));
    }
    let manager = unsafe { &mut *ptr };
    let hints = manager.get_available_hints(node_id);
    serde_json::to_string(&hints)
        .map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn hints_manager_get_state(ptr: *mut HintsManager, node_id: &str) -> std::result::Result<String, JsValue> {
    if ptr.is_null() {
        return Err(JsValue::from_str("Null pointer"));
    }
    let manager = unsafe { &mut *ptr };
    let state = manager.get_state(node_id);
    serde_json::to_string(state)
        .map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen(start)]
pub fn init() {
    console_error_panic_hook::set_once();
}