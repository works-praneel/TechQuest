// Progression manager implementation - Part 1
use wasm_bindgen::prelude::*;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use crate::{ProgressionError, Result, XpCurve, SkillTree, SkillTreeState, CurrencyType, DailyLoginReward};

#[derive(Debug, Clone)]
pub struct ProgressionManager {
    xp_curve: XpCurve,
    skill_trees: HashMap<String, SkillTree>,
}

impl ProgressionManager {
    pub fn new(xp_curve: XpCurve) -> Self {
        Self { xp_curve, skill_trees: HashMap::new() }
    }

    pub fn register_skill_tree(&mut self, tree: SkillTree) {
        self.skill_trees.insert(tree.subject_id.clone(), tree);
    }

    pub fn get_skill_tree(&self, subject_id: &str) -> Option<&SkillTree> {
        self.skill_trees.get(subject_id)
    }

    pub fn calculate_level(&self, total_xp: u64) -> u32 {
        self.xp_curve.level_from_xp(total_xp as u32)
    }

    pub fn xp_for_next_level(&self, current_level: u32) -> u32 {
        self.xp_curve.xp_for_level(current_level + 1)
    }

    pub fn total_xp_for_level(&self, level: u32) -> u32 {
        self.xp_curve.total_xp_for_level(level)
    }

// Progression manager implementation - Part 2
fn is_node_completed(state: &SkillTreeState, node_id: &str) -> bool {
    state.node_progress.get(node_id)
        .map(|p| p.status == crate::NodeStatus::Completed || p.status == crate::NodeStatus::Mastered)
        .unwrap_or(false)
}

impl ProgressionManager {
    pub fn complete_node(
        &self,
        state: &mut SkillTreeState,
        tree: &SkillTree,
        node_id: &str,
        score: u32,
        lives_lost: u32,
        hints_used: u32,
        time_spent_seconds: u64,
    ) -> Result<()> {
        let node = tree.get_node(node_id)
            .ok_or(ProgressionError::NodeNotFound(node_id.to_string()))?;

        for prereq in &node.prerequisites {
            if !is_node_completed(state, prereq) {
                return Err(ProgressionError::PrerequisitesNotMet(prereq.clone()));
            }
        }

        if is_node_completed(state, node_id) {
            return Err(ProgressionError::AlreadyCompleted(node_id.to_string()));
        }

        let progress = state.node_progress.entry(node_id.to_string()).or_insert(crate::NodeProgress {
            node_id: node_id.to_string(),
            status: crate::NodeStatus::InProgress,
            attempts: 0,
            best_score: 0,
            lives_lost: 0,
            hints_used: 0,
            time_spent_seconds: 0,
            completed_at: None,
            mastery_level: crate::MasteryLevel::None,
        });

        progress.attempts += 1;
        progress.best_score = progress.best_score.max(score);
        progress.lives_lost += lives_lost;
        progress.hints_used += hints_used;
        progress.time_spent_seconds += time_spent_seconds;

        if score >= 70 {
            progress.status = crate::NodeStatus::Completed;
            progress.completed_at = Some(chrono::Utc::now());
            
            state.total_xp += node.xp_reward as u64;
            state.wallet.add(CurrencyType::Xp, node.xp_reward);
            
            for (currency, amount) in &node.currency_rewards {
                state.wallet.add(*currency, *amount);
            }

            state.current_level = self.calculate_level(state.total_xp);
            
            if score == 100 && hints_used == 0 && lives_lost == 0 {
                progress.mastery_level = crate::MasteryLevel::Mastered;
                progress.status = crate::NodeStatus::Mastered;
            } else if score >= 90 && hints_used <= 1 {
                progress.mastery_level = crate::MasteryLevel::Proficient;
            } else {
                progress.mastery_level = crate::MasteryLevel::Basic;
            }
        }

        state.version += 1;
        state.last_active = chrono::Utc::now();
        Ok(())
    }

    pub fn spend_hint_tokens(&self, state: &mut SkillTreeState, amount: u32) -> bool {
        if state.wallet.spend(CurrencyType::HintTokens, amount) {
            state.version += 1;
            true
        } else { false }
    }

    pub fn spend_continue_tokens(&self, state: &mut SkillTreeState, amount: u32) -> bool {
        if state.wallet.spend(CurrencyType::ContinueTokens, amount) {
            state.version += 1;
            true
        } else { false }
    }

    pub fn award_daily_login(&self, state: &mut SkillTreeState) -> DailyLoginReward {
        let now = chrono::Utc::now();
        let last = state.last_active;
        let days_diff = (now.date_naive() - last.date_naive()).num_days();

        let mut reward = DailyLoginReward::default();
        
        if days_diff >= 1 {
            reward.hint_tokens = 1;
            state.wallet.add(CurrencyType::HintTokens, 1);
            
            if days_diff == 1 {
                state.streak_days += 1;
                if state.streak_days % 7 == 0 {
                    reward.continue_tokens = 1;
                    state.wallet.add(CurrencyType::ContinueTokens, 1);
                }
                if state.streak_days % 30 == 0 {
                    reward.skill_points = 1;
                    state.wallet.add(CurrencyType::SkillPoints, 1);
                }
            } else {
                state.streak_days = 1;
            }
        }

        state.last_active = now;
        state.version += 1;
        reward
    }

// WASM bindings
#[wasm_bindgen]
impl ProgressionManager {
    #[wasm_bindgen(constructor)]
    pub fn new_wasm() -> ProgressionManager {
        ProgressionManager::new(XpCurve::default())
    }

    #[wasm_bindgen(js_name = "registerSkillTree")]
    pub fn register_skill_tree_wasm(&mut self, tree_json: &str) -> Result<(), JsValue> {
        let tree: SkillTree = serde_json::from_str(tree_json)
            .map_err(|e| JsValue::from_str(&format!("Invalid skill tree JSON: {}", e)))?;
        self.register_skill_tree(tree);
        Ok(())
    }

    #[wasm_bindgen(js_name = "createInitialState")]
    pub fn create_initial_state(&self, subject_id: &str) -> Result<String, JsValue> {
        let state = SkillTreeState::new(subject_id.to_string());
        serde_json::to_string(&state)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    #[wasm_bindgen(js_name = "completeNode")]
    pub fn complete_node_wasm(
        &self,
        state_json: &str,
        tree_json: &str,
        node_id: &str,
        score: u32,
        lives_lost: u32,
        hints_used: u32,
        time_spent_seconds: u64,
    ) -> Result<String, JsValue> {
        let mut state: SkillTreeState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        let tree: SkillTree = serde_json::from_str(tree_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;

        self.complete_node(&mut state, &tree, node_id, score, lives_lost, hints_used, time_spent_seconds)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;

        serde_json::to_string(&state)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    #[wasm_bindgen(js_name = "spendHintTokens")]
    pub fn spend_hint_tokens_wasm(&self, state_json: &str, amount: u32) -> Result<String, JsValue> {
        let mut state: SkillTreeState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        self.spend_hint_tokens(&mut state, amount);
        serde_json::to_string(&state)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    #[wasm_bindgen(js_name = "spendContinueTokens")]
    pub fn spend_continue_tokens_wasm(&self, state_json: &str, amount: u32) -> Result<String, JsValue> {
        let mut state: SkillTreeState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        self.spend_continue_tokens(&mut state, amount);
        serde_json::to_string(&state)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    #[wasm_bindgen(js_name = "awardDailyLogin")]
    pub fn award_daily_login_wasm(&self, state_json: &str) -> Result<String, JsValue> {
        let mut state: SkillTreeState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        let reward = self.award_daily_login(&mut state);
        
        #[derive(Serialize)]
        struct Result { state: SkillTreeState, reward: DailyLoginReward }
        
        serde_json::to_string(&Result { state, reward })
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    #[wasm_bindgen(js_name = "calculateLevel")]
    pub fn calculate_level_wasm(&self, total_xp: u64) -> u32 {
        self.calculate_level(total_xp)
    }

    #[wasm_bindgen(js_name = "xpForNextLevel")]
    pub fn xp_for_next_level_wasm(&self, current_level: u32) -> u32 {
        self.xp_for_next_level(current_level)
    }

    #[wasm_bindgen(js_name = "getAvailableNodes")]
    pub fn get_available_nodes_wasm(&self, state_json: &str, tree_json: &str) -> Result<String, JsValue> {
        let state: SkillTreeState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        let tree: SkillTree = serde_json::from_str(tree_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        let nodes = tree.get_available_nodes(&state.node_progress);
        serde_json::to_string(&nodes)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }
}

#[wasm_bindgen(start)]
pub fn init() {
    console_error_panic_hook::set_once();
}
}