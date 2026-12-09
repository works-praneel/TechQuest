// Lives system for TechQuest
use wasm_bindgen::prelude::*;
use serde::{Deserialize, Serialize};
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

impl From<LivesError> for JsValue {
    fn from(err: LivesError) -> Self {
        JsValue::from_str(&err.to_string())
    }
}

impl From<serde_json::Error> for LivesError {
    fn from(err: serde_json::Error) -> Self {
        LivesError::InvalidConfig(err.to_string())
    }
}

pub type LivesResult<T> = std::result::Result<T, LivesError>;

/// Configuration for lives system per subject/difficulty
#[wasm_bindgen]
#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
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
#[wasm_bindgen]
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LivesState {
    pub current_lives: u32,
    pub max_lives: u32,
    pub config: LivesConfig,
    pub total_lives_lost: u32,
    pub total_lives_earned: u32,
    pub continues_used: u32,
    pub last_updated: i64,
}

#[wasm_bindgen]
impl LivesState {
    #[wasm_bindgen(constructor)]
    pub fn new(config: LivesConfig) -> LivesState {
        Self {
            current_lives: config.initial_lives.min(config.max_lives),
            max_lives: config.max_lives,
            config,
            total_lives_lost: 0,
            total_lives_earned: 0,
            continues_used: 0,
            last_updated: chrono::Utc::now().timestamp(),
        }
    }

    #[wasm_bindgen(getter)]
    pub fn current_lives(&self) -> u32 {
        self.current_lives
    }

    #[wasm_bindgen(getter)]
    pub fn max_lives(&self) -> u32 {
        self.max_lives
    }

    #[wasm_bindgen(getter)]
    pub fn total_lives_lost(&self) -> u32 {
        self.total_lives_lost
    }

    #[wasm_bindgen(getter)]
    pub fn total_lives_earned(&self) -> u32 {
        self.total_lives_earned
    }

    #[wasm_bindgen(getter)]
    pub fn continues_used(&self) -> u32 {
        self.continues_used
    }

    #[wasm_bindgen(getter)]
    pub fn last_updated(&self) -> i64 {
        self.last_updated
    }

    pub fn lose_life(&mut self, amount: u32) -> LivesResult<()> {
        if self.current_lives == 0 {
            return Err(LivesError::NoLivesRemaining);
        }
        let loss = amount.min(self.current_lives);
        self.current_lives -= loss;
        self.total_lives_lost += loss;
        self.last_updated = chrono::Utc::now().timestamp();
        Ok(())
    }

    pub fn gain_life(&mut self, amount: u32) -> u32 {
        let gained = amount.min(self.max_lives - self.current_lives);
        self.current_lives += gained;
        self.total_lives_earned += gained;
        self.last_updated = chrono::Utc::now().timestamp();
        gained
    }

    pub fn use_continue(&mut self, hint_tokens: u32) -> LivesResult<UseContinueResult> {
        if hint_tokens < self.config.continue_token_cost {
            return Ok(UseContinueResult { used: false, hint_tokens });
        }
        let new_hint_tokens = hint_tokens - self.config.continue_token_cost;
        self.current_lives = self.config.initial_lives.min(self.max_lives);
        self.continues_used += 1;
        self.last_updated = chrono::Utc::now().timestamp();
        Ok(UseContinueResult { used: true, hint_tokens: new_hint_tokens })
    }

    pub fn reset(&mut self) {
        self.current_lives = self.config.initial_lives.min(self.max_lives);
        self.last_updated = chrono::Utc::now().timestamp();
    }

    pub fn is_game_over(&self) -> bool {
        self.current_lives == 0
    }

    pub fn lives_remaining(&self) -> u32 {
        self.current_lives
    }
}

#[wasm_bindgen]
#[derive(Serialize)]
pub struct UseContinueResult {
    pub used: bool,
    pub hint_tokens: u32,
}

/// Lives manager for handling lives across sessions
#[wasm_bindgen]
#[derive(Debug, Clone)]
pub struct LivesManager {
    configs: std::collections::HashMap<String, LivesConfig>,
}

#[wasm_bindgen]
impl LivesManager {
    #[wasm_bindgen(constructor)]
    pub fn new() -> LivesManager {
        Self {
            configs: std::collections::HashMap::new(),
        }
    }

    #[wasm_bindgen(js_name = "setConfig")]
    pub fn set_config(&mut self, subject_id: &str, config_json: &str) -> LivesResult<()> {
        let config: LivesConfig = serde_json::from_str(config_json)?;
        self.configs.insert(subject_id.to_string(), config);
        Ok(())
    }

    #[wasm_bindgen(js_name = "createSession")]
    pub fn create_session(&self, subject_id: &str) -> LivesResult<String> {
        let config = self.configs.get(subject_id).cloned().unwrap_or_default();
        let state = LivesState::new(config);
        serde_json::to_string(&state).map_err(LivesError::from)
    }

    #[wasm_bindgen(js_name = "loseLife")]
    pub fn lose_life(&self, state_json: &str, amount: u32) -> LivesResult<String> {
        let mut state: LivesState = serde_json::from_str(state_json)?;
        state.lose_life(amount)?;
        serde_json::to_string(&state).map_err(LivesError::from)
    }

    #[wasm_bindgen(js_name = "gainLife")]
    pub fn gain_life(&self, state_json: &str, amount: u32) -> LivesResult<String> {
        let mut state: LivesState = serde_json::from_str(state_json)?;
        state.gain_life(amount);
        serde_json::to_string(&state).map_err(LivesError::from)
    }

    #[wasm_bindgen(js_name = "useContinue")]
    pub fn use_continue(&self, state_json: &str, hint_tokens: u32) -> LivesResult<String> {
        let mut state: LivesState = serde_json::from_str(state_json)?;
        let result = state.use_continue(hint_tokens)?;
        serde_json::to_string(&result).map_err(LivesError::from)
    }

    #[wasm_bindgen(js_name = "reset")]
    pub fn reset(&self, state_json: &str) -> LivesResult<String> {
        let mut state: LivesState = serde_json::from_str(state_json)?;
        state.reset();
        serde_json::to_string(&state).map_err(LivesError::from)
    }

    #[wasm_bindgen(js_name = "isGameOver")]
    pub fn is_game_over(&self, state_json: &str) -> LivesResult<bool> {
        let state: LivesState = serde_json::from_str(state_json)?;
        Ok(state.is_game_over())
    }

    #[wasm_bindgen(js_name = "livesRemaining")]
    pub fn lives_remaining(&self, state_json: &str) -> LivesResult<u32> {
        let state: LivesState = serde_json::from_str(state_json)?;
        Ok(state.lives_remaining())
    }
}

#[wasm_bindgen(start)]
pub fn init() {
    console_error_panic_hook::set_once();
}