// Progression manager implementation - Part 1
use wasm_bindgen::prelude::*;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use crate::{ProgressionError, XpCurve, SkillTree, SkillTreeState, CurrencyType, DailyLoginReward, NodeStatus, MasteryLevel};

fn is_node_completed(state: &SkillTreeState, node_id: &str) -> bool {
    state.node_progress.get(node_id)
        .map(|p| p.status == NodeStatus::Completed || p.status == NodeStatus::Mastered)
        .unwrap_or(false)
}

#[wasm_bindgen]
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProgressionManager {
    xp_curve: XpCurve,
    skill_trees: HashMap<String, SkillTree>,
}

#[wasm_bindgen]
impl ProgressionManager {
    #[wasm_bindgen(constructor)]
    pub fn new() -> ProgressionManager {
        ProgressionManager {
            xp_curve: XpCurve::default(),
            skill_trees: HashMap::new(),
        }
    }

    #[wasm_bindgen(js_name = "registerSkillTree")]
    pub fn register_skill_tree(&mut self, tree_json: &str) -> Result<(), JsValue> {
        let tree: SkillTree = serde_json::from_str(tree_json)
            .map_err(|e| JsValue::from_str(&format!("Invalid skill tree JSON: {}", e)))?;
        self.skill_trees.insert(tree.subject_id.clone(), tree);
        Ok(())
    }

    #[wasm_bindgen(js_name = "createInitialState")]
    pub fn create_initial_state(&self, subject_id: &str) -> Result<String, JsValue> {
        let state = SkillTreeState::new(subject_id.to_string());
        serde_json::to_string(&state)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }
}

// Progression manager implementation - Part 2
#[wasm_bindgen]
impl ProgressionManager {
    #[wasm_bindgen(js_name = "completeNode")]
    pub fn complete_node(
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

        let node = tree.get_node(node_id)
            .ok_or_else(|| ProgressionError::NodeNotFound(node_id.to_string()))?;

        for prereq in &node.prerequisites {
            if !is_node_completed(&state, prereq) {
                return Err(ProgressionError::PrerequisitesNotMet(prereq.clone()).into());
            }
        }

        if is_node_completed(&state, node_id) {
            return Err(ProgressionError::AlreadyCompleted(node_id.to_string()).into());
        }

        let progress = state.node_progress.entry(node_id.to_string()).or_insert(crate::NodeProgress {
            node_id: node_id.to_string(),
            status: NodeStatus::InProgress,
            attempts: 0,
            best_score: 0,
            lives_lost: 0,
            hints_used: 0,
            time_spent_seconds: 0,
            completed_at: None,
            mastery_level: MasteryLevel::None,
        });

        progress.attempts += 1;
        progress.best_score = progress.best_score.max(score);
        progress.lives_lost += lives_lost;
        progress.hints_used += hints_used;
        progress.time_spent_seconds += time_spent_seconds;

        if score >= 70 {
            progress.status = NodeStatus::Completed;
            progress.completed_at = Some(chrono::Utc::now());
            
            state.total_xp += node.xp_reward as u64;
            state.wallet.add(CurrencyType::Xp, node.xp_reward);
            
            for (currency, amount) in &node.currency_rewards {
                state.wallet.add(*currency, *amount);
            }

            state.current_level = self.xp_curve.level_from_xp(state.total_xp as u32);
            
            if score == 100 && hints_used == 0 && lives_lost == 0 {
                progress.mastery_level = MasteryLevel::Mastered;
                progress.status = NodeStatus::Mastered;
            } else if score >= 90 && hints_used <= 1 {
                progress.mastery_level = MasteryLevel::Proficient;
            } else {
                progress.mastery_level = MasteryLevel::Basic;
            }
        }

        state.version += 1;
        state.last_active = chrono::Utc::now();
        
        serde_json::to_string(&state)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    #[wasm_bindgen(js_name = "spendHintTokens")]
    pub fn spend_hint_tokens(&self, state_json: &str, amount: u32) -> Result<String, JsValue> {
        let mut state: SkillTreeState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        
        if state.wallet.spend(CurrencyType::HintTokens, amount) {
            state.version += 1;
        }
        
        serde_json::to_string(&state)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    #[wasm_bindgen(js_name = "spendContinueTokens")]
    pub fn spend_continue_tokens(&self, state_json: &str, amount: u32) -> Result<String, JsValue> {
        let mut state: SkillTreeState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        
        if state.wallet.spend(CurrencyType::ContinueTokens, amount) {
            state.version += 1;
        }
        
        serde_json::to_string(&state)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }
}

// Progression manager implementation - Part 3
#[wasm_bindgen]
impl ProgressionManager {
    #[wasm_bindgen(js_name = "awardDailyLogin")]
    pub fn award_daily_login(&self, state_json: &str) -> Result<String, JsValue> {
        let mut state: SkillTreeState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        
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
        
        #[derive(Serialize)]
        struct ResultWrapper {
            state: SkillTreeState,
            reward: DailyLoginReward,
        }
        
        serde_json::to_string(&ResultWrapper { state, reward })
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    #[wasm_bindgen(js_name = "calculateLevel")]
    pub fn calculate_level(&self, total_xp: u64) -> u32 {
        self.xp_curve.level_from_xp(total_xp as u32)
    }

    #[wasm_bindgen(js_name = "xpForNextLevel")]
    pub fn xp_for_next_level(&self, current_level: u32) -> u32 {
        self.xp_curve.xp_for_level(current_level + 1)
    }

    #[wasm_bindgen(js_name = "getAvailableNodes")]
    pub fn get_available_nodes(&self, state_json: &str, tree_json: &str) -> Result<String, JsValue> {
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