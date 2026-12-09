// Session management for TechQuest
use wasm_bindgen::prelude::*;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use chrono::{DateTime, Utc};
use uuid::Uuid;
use thiserror::Error;

#[derive(Error, Debug, Serialize, Deserialize)]
pub enum SessionError {
    #[error("Session not found: {0}")]
    SessionNotFound(String),
    #[error("Invalid session data: {0}")]
    InvalidSessionData(String),
    #[error("Serialization error: {0}")]
    SerializationError(String),
    #[error("Version mismatch: expected {expected}, got {actual}")]
    VersionMismatch { expected: u32, actual: u32 },
}

impl From<SessionError> for JsValue {
    fn from(err: SessionError) -> Self {
        JsValue::from_str(&err.to_string())
    }
}

impl From<serde_json::Error> for SessionError {
    fn from(err: serde_json::Error) -> Self {
        SessionError::SerializationError(err.to_string())
    }
}

pub type Result<T> = std::result::Result<T, SessionError>;

/// Game session state combining all systems
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GameSession {
    pub id: String,
    pub user_id: String,
    pub subject_id: String,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub version: u32,
    
    pub progression_state: String,
    pub lives_state: String,
    pub hints_state: String,
    
    pub current_node_id: Option<String>,
    
    pub total_time_seconds: u64,
    pub is_active: bool,
    pub last_save_reason: SaveReason,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SaveReason {
    AutoSave,
    ManualSave,
    NodeComplete,
    LevelUp,
    GameOver,
    AppBackground,
    AppClose,
}

/// Auto-save configuration
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AutoSaveConfig {
    pub enabled: bool,
    pub interval_seconds: u64,
    pub save_on_node_complete: bool,
    pub save_on_level_up: bool,
    pub save_on_game_over: bool,
    pub save_on_background: bool,
    pub max_save_slots: u32,
    pub keep_save_history: bool,
}

impl Default for AutoSaveConfig {
    fn default() -> Self {
        Self {
            enabled: true,
            interval_seconds: 30,
            save_on_node_complete: true,
            save_on_level_up: true,
            save_on_game_over: true,
            save_on_background: true,
            max_save_slots: 5,
            keep_save_history: true,
        }
    }
}
/// Session manager
#[derive(Debug, Clone)]
pub struct SessionManager {
    sessions: HashMap<String, GameSession>,
    auto_save_config: AutoSaveConfig,
    last_auto_save: HashMap<String, DateTime<Utc>>,
}

impl SessionManager {
    pub fn new(auto_save_config: AutoSaveConfig) -> Self {
        Self {
            sessions: HashMap::new(),
            auto_save_config,
            last_auto_save: HashMap::new(),
        }
    }

    pub fn create_session(&mut self, user_id: String, subject_id: String, progression_state: String) -> GameSession {
        let now = Utc::now();
        let session = GameSession {
            id: Uuid::new_v4().to_string(),
            user_id,
            subject_id,
            created_at: now,
            updated_at: now,
            version: 1,
            progression_state,
            lives_state: "{}".to_string(),
            hints_state: "{}".to_string(),
            current_node_id: None,
            total_time_seconds: 0,
            is_active: true,
            last_save_reason: SaveReason::ManualSave,
        };
        self.sessions.insert(session.id.clone(), session.clone());
        session
    }

    pub fn get_session(&self, session_id: &str) -> Option<&GameSession> {
        self.sessions.get(session_id)
    }

    pub fn get_session_mut(&mut self, session_id: &str) -> Option<&mut GameSession> {
        self.sessions.get_mut(session_id)
    }

    pub fn get_latest_session(&self, user_id: &str, subject_id: &str) -> Option<&GameSession> {
        self.sessions.values()
            .filter(|s| s.user_id == user_id && s.subject_id == subject_id)
            .max_by_key(|s| s.updated_at)
    }

    pub fn update_session(
        &mut self,
        session_id: &str,
        progression_state: Option<String>,
        lives_state: Option<String>,
        hints_state: Option<String>,
        current_node_id: Option<String>,
        time_delta_seconds: u64,
        reason: SaveReason,
    ) -> Result<()> {
        let session = self.sessions.get_mut(session_id)
            .ok_or(SessionError::SessionNotFound(session_id.to_string()))?;

        if let Some(state) = progression_state {
            session.progression_state = state;
        }
        if let Some(state) = lives_state {
            session.lives_state = state;
        }
        if let Some(state) = hints_state {
            session.hints_state = state;
        }
        if let Some(node_id) = current_node_id {
            session.current_node_id = Some(node_id);
        }

        session.total_time_seconds += time_delta_seconds;
        session.updated_at = Utc::now();
        session.version += 1;
        session.last_save_reason = reason;
        session.is_active = reason != SaveReason::GameOver && reason != SaveReason::AppClose;

        Ok(())
    }

    pub fn should_auto_save(&self, session_id: &str) -> bool {
        if !self.auto_save_config.enabled {
            return false;
        }
        if let Some(session) = self.sessions.get(session_id) {
            if !session.is_active {
                return false;
            }
            if let Some(last_save) = self.last_auto_save.get(session_id) {
                let elapsed = (Utc::now() - *last_save).num_seconds();
                elapsed >= self.auto_save_config.interval_seconds as i64
            } else {
                true
            }
        } else {
            false
        }
    }

    pub fn mark_auto_saved(&mut self, session_id: &str) {
        self.last_auto_save.insert(session_id.to_string(), Utc::now());
    }

    pub fn delete_session(&mut self, session_id: &str) -> Result<()> {
        self.sessions.remove(session_id)
            .ok_or(SessionError::SessionNotFound(session_id.to_string()))?;
        self.last_auto_save.remove(session_id);
        Ok(())
    }

    pub fn list_user_sessions(&self, user_id: &str) -> Vec<&GameSession> {
        self.sessions.values()
            .filter(|s| s.user_id == user_id)
            .collect()
    }

    pub fn list_subject_sessions(&self, user_id: &str, subject_id: &str) -> Vec<&GameSession> {
        self.sessions.values()
            .filter(|s| s.user_id == user_id && s.subject_id == subject_id)
            .collect()
    }
}
// WASM bindings - Use standalone functions instead of impl SessionManager
// because HashMap doesn't implement wasm_bindgen traits

#[wasm_bindgen]
pub fn session_manager_new() -> *mut SessionManager {
    Box::into_raw(Box::new(SessionManager::new(AutoSaveConfig::default())))
}

#[wasm_bindgen]
pub fn session_manager_free(ptr: *mut SessionManager) {
    if !ptr.is_null() {
        unsafe { let _ = Box::from_raw(ptr); }
    }
}

#[wasm_bindgen]
pub fn session_manager_create_session(
    ptr: *mut SessionManager,
    user_id: &str,
    subject_id: &str,
    progression_state: &str,
) -> std::result::Result<String, JsValue> {
    if ptr.is_null() {
        return Err(JsValue::from_str("Null pointer"));
    }
    let manager = unsafe { &mut *ptr };
    let session = manager.create_session(user_id.to_string(), subject_id.to_string(), progression_state.to_string());
    serde_json::to_string(&session)
        .map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn session_manager_get_session(
    ptr: *mut SessionManager,
    session_id: &str,
) -> std::result::Result<String, JsValue> {
    if ptr.is_null() {
        return Err(JsValue::from_str("Null pointer"));
    }
    let manager = unsafe { &mut *ptr };
    if let Some(session) = manager.get_session(session_id) {
        serde_json::to_string(session)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    } else {
        Err(JsValue::from_str("Session not found"))
    }
}

#[wasm_bindgen]
pub fn session_manager_get_latest_session(
    ptr: *mut SessionManager,
    user_id: &str,
    subject_id: &str,
) -> std::result::Result<String, JsValue> {
    if ptr.is_null() {
        return Err(JsValue::from_str("Null pointer"));
    }
    let manager = unsafe { &mut *ptr };
    if let Some(session) = manager.get_latest_session(user_id, subject_id) {
        serde_json::to_string(session)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    } else {
        Err(JsValue::from_str("No session found"))
    }
}

#[wasm_bindgen]
pub fn session_manager_update_session(
    ptr: *mut SessionManager,
    session_id: &str,
    progression_state: Option<String>,
    lives_state: Option<String>,
    hints_state: Option<String>,
    current_node_id: Option<String>,
    time_delta_seconds: u64,
    reason: u8,
) -> std::result::Result<String, JsValue> {
    if ptr.is_null() {
        return Err(JsValue::from_str("Null pointer"));
    }
    let manager = unsafe { &mut *ptr };
    let reason = match reason {
        0 => SaveReason::AutoSave,
        1 => SaveReason::ManualSave,
        2 => SaveReason::NodeComplete,
        3 => SaveReason::LevelUp,
        4 => SaveReason::GameOver,
        5 => SaveReason::AppBackground,
        6 => SaveReason::AppClose,
        _ => SaveReason::AutoSave,
    };

    manager.update_session(
        session_id,
        progression_state,
        lives_state,
        hints_state,
        current_node_id,
        time_delta_seconds,
        reason,
    ).map_err(|e| JsValue::from_str(&e.to_string()))?;

    if let Some(session) = manager.get_session(session_id) {
        serde_json::to_string(session)
            .map_err(|e| JsValue::from_str(&e.to_string()))
    } else {
        Err(JsValue::from_str("Session not found after update"))
    }
}

#[wasm_bindgen]
pub fn session_manager_should_auto_save(
    ptr: *mut SessionManager,
    session_id: &str,
) -> bool {
    if ptr.is_null() {
        return false;
    }
    let manager = unsafe { &mut *ptr };
    manager.should_auto_save(session_id)
}

#[wasm_bindgen]
pub fn session_manager_mark_auto_saved(
    ptr: *mut SessionManager,
    session_id: &str,
) {
    if ptr.is_null() {
        return;
    }
    let manager = unsafe { &mut *ptr };
    manager.mark_auto_saved(session_id);
}

#[wasm_bindgen]
pub fn session_manager_delete_session(
    ptr: *mut SessionManager,
    session_id: &str,
) -> std::result::Result<(), JsValue> {
    if ptr.is_null() {
        return Err(JsValue::from_str("Null pointer"));
    }
    let manager = unsafe { &mut *ptr };
    manager.delete_session(session_id)
        .map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn session_manager_list_user_sessions(
    ptr: *mut SessionManager,
    user_id: &str,
) -> std::result::Result<String, JsValue> {
    if ptr.is_null() {
        return Err(JsValue::from_str("Null pointer"));
    }
    let manager = unsafe { &mut *ptr };
    let sessions = manager.list_user_sessions(user_id);
    serde_json::to_string(&sessions)
        .map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen]
pub fn session_manager_list_subject_sessions(
    ptr: *mut SessionManager,
    user_id: &str,
    subject_id: &str,
) -> std::result::Result<String, JsValue> {
    if ptr.is_null() {
        return Err(JsValue::from_str("Null pointer"));
    }
    let manager = unsafe { &mut *ptr };
    let sessions = manager.list_subject_sessions(user_id, subject_id);
    serde_json::to_string(&sessions)
        .map_err(|e| JsValue::from_str(&e.to_string()))
}

#[wasm_bindgen(start)]
pub fn init() {
    console_error_panic_hook::set_once();
}