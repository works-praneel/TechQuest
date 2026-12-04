// Lives system for TechQuest
use wasm_bindgen::prelude::*;
use serde::{Deserialize, Serialize};
use chrono::{DateTime, Utc};
use thiserror::Error;

#[derive(Error, Debug, Serialize, Deserialize)]
pub enum LivesError {
    #[error("No lives remaining")]
    NoLivesRemaining,
    #[error("Invalid lives configuration: {0}")]
    InvalidConfig(String),
    #[error("Session not found: {0}")]
    SessionNotFound(String),
}

pub type Result<T> = std::result::Result<T, LivesError>;

/// Configuration for lives system per subject/difficulty
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LivesConfig {
    pub initial_lives: u32,
    pub max_lives: u32,
    pub earn_on_level_up: u32,
    pub earn_on_perfect_score: u32,
    pub lose_on_wrong_answer: u32,
    pub lose_on_hint_tier2: u32,
    pub lose_on_hint_tier3: u32,
    pub continue_token_cost: u32,
}

impl Default for LivesConfig {
    fn default() -> Self {
        Self {
            initial_lives: 3,
            max_lives: 5,
            earn_on_level_up: 1,
            earn_on_perfect_score: 1,
            lose_on_wrong_answer: 1,
            lose_on_hint_tier2: 0,
            lose_on_hint_tier3: 1,
            continue_token_cost: 10,
        }
    }
}
/// Lives state for a game session
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LivesState {
    pub current_lives: u32,
    pub max_lives: u32,
    pub config: LivesConfig,
    pub total_lives_lost: u32,
    pub total_lives_earned: u32,
    pub continues_used: u32,
    pub last_updated: DateTime<Utc>,
}

impl LivesState {
    pub fn new(config: LivesConfig) -> Self {
        Self {
            current_lives: config.initial_lives.min(config.max_lives),
            max_lives: config.max_lives,
            config,
            total_lives_lost: 0,
            total_lives_earned: 0,
            continues_used: 0,
            last_updated: Utc::now(),
        }
    }

    pub fn lose_life(&mut self, amount: u32) -> Result<()> {
        if self.current_lives == 0 {
            return Err(LivesError::NoLivesRemaining);
        }
        
        let loss = amount.min(self.current_lives);
        self.current_lives -= loss;
        self.total_lives_lost += loss;
        self.last_updated = Utc::now();
        Ok(())
    }

    pub fn gain_life(&mut self, amount: u32) -> u32 {
        let gained = amount.min(self.max_lives - self.current_lives);
        self.current_lives += gained;
        self.total_lives_earned += gained;
        self.last_updated = Utc::now();
        gained
    }

    pub fn use_continue(&mut self, hint_tokens: &mut u32) -> Result<bool> {
        if *hint_tokens < self.config.continue_token_cost {
            return Ok(false);
        }
        
        *hint_tokens -= self.config.continue_token_cost;
        self.current_lives = self.config.initial_lives.min(self.max_lives);
        self.continues_used += 1;
        self.last_updated = Utc::now();
        Ok(true)
    }

    pub fn reset(&mut self) {
        self.current_lives = self.config.initial_lives.min(self.max_lives);
        self.last_updated = Utc::now();
    }

    pub fn is_game_over(&self) -> bool {
        self.current_lives == 0
    }

    pub fn lives_remaining(&self) -> u32 {
        self.current_lives
    }
}

/// Lives manager for handling lives across sessions
#[derive(Debug, Clone)]
pub struct LivesManager {
    configs: std::collections::HashMap<String, LivesConfig>,
}

impl LivesManager {
    pub fn new() -> Self {
        Self {
            configs: std::collections::HashMap::new(),
        }
    }

    pub fn set_config(&mut self, subject_id: String, config: LivesConfig) {
        self.configs.insert(subject_id, config);
    }

    pub fn get_config(&self, subject_id: &str) -> LivesConfig {
        self.configs.get(subject_id).cloned().unwrap_or_default()
    }

    pub fn create_session(&self, subject_id: &str) -> LivesState {
        LivesState::new(self.get_config(subject_id))
    }

    pub fn on_level_up(&self, state: &mut LivesState) {
        state.gain_life(state.config.earn_on_level_up);
    }

    pub fn on_perfect_score(&self, state: &mut LivesState) {
        state.gain_life(state.config.earn_on_perfect_score);
    }

    pub fn on_wrong_answer(&self, state: &mut LivesState) -> Result<()> {
        state.lose_life(state.config.lose_on_wrong_answer)
    }

    pub fn on_hint_used(&self, state: &mut LivesState, tier: u8) -> Result<()> {
        match tier {
            2 => state.lose_life(state.config.lose_on_hint_tier2),
            3 => state.lose_life(state.config.lose_on_hint_tier3),
            _ => Ok(()),
        }
    }
}

// WASM bindings
#[wasm_bindgen]
impl LivesManager {
    #[wasm_bindgen(constructor)]
    pub fn new_wasm() -> LivesManager {
        LivesManager::new()
    }

    #[wasm_bindgen(js_name = "setConfig")]
    pub fn set_config_wasm(&mut self, subject_id: &str, config_json: &str) -> Result<(), JsValue> {
        let config: LivesConfig = serde_json::from_str(config_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        self.set_config(subject_id.to_string(), config);
        Ok(())
    }

    #[wasm_bindgen(js_name = "createSession")]
    pub fn create_session_wasm(&self, subject_id: &str) -> Result<String, JsValue> {
        let state = self.create_session(subject_id);
        serde_json::to_string(&state)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    #[wasm_bindgen(js_name = "loseLife")]
    pub fn lose_life_wasm(&self, state_json: &str, amount: u32) -> Result<String, JsValue> {
        let mut state: LivesState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        state.lose_life(amount)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        serde_json::to_string(&state)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    #[wasm_bindgen(js_name = "gainLife")]
    pub fn gain_life_wasm(&self, state_json: &str, amount: u32) -> Result<String, JsValue> {
        let mut state: LivesState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        state.gain_life(amount);
        serde_json::to_string(&state)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    #[wasm_bindgen(js_name = "useContinue")]
    pub fn use_continue_wasm(&self, state_json: &str, hint_tokens: &mut u32) -> Result<String, JsValue> {
        let mut state: LivesState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        let used = state.use_continue(hint_tokens)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        
        #[derive(Serialize)]
        struct Result { state: LivesState, used: bool, hint_tokens: u32 }
        
        serde_json::to_string(&Result { state, used, hint_tokens: *hint_tokens })
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    #[wasm_bindgen(js_name = "reset")]
    pub fn reset_wasm(&self, state_json: &str) -> Result<String, JsValue> {
        let mut state: LivesState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        state.reset();
        serde_json::to_string(&state)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    }

    #[wasm_bindgen(js_name = "isGameOver")]
    pub fn is_game_over_wasm(&self, state_json: &str) -> Result<bool, JsValue> {
        let state: LivesState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        Ok(state.is_game_over())
    }

    #[wasm_bindgen(js_name = "livesRemaining")]
    pub fn lives_remaining_wasm(&self, state_json: &str) -> Result<u32, JsValue> {
        let state: LivesState = serde_json::from_str(state_json)
            .map_err(|e| JsValue::from_str(&e.to_string()))?;
        Ok(state.lives_remaining())
    }
}

#[wasm_bindgen(start)]
pub fn init() {
    console_error_panic_hook::set_once();
}