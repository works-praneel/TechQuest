// Progression system for TechQuest - Core types
use wasm_bindgen::prelude::*;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use chrono::{DateTime, Utc};
use thiserror::Error;

#[derive(Error, Debug, Serialize, Deserialize)]
pub enum ProgressionError {
    #[error("Node not found: {0}")]
    NodeNotFound(String),
    #[error("Prerequisites not met for node: {0}")]
    PrerequisitesNotMet(String),
    #[error("Insufficient XP: need {needed}, have {have}")]
    InsufficientXP { needed: u32, have: u32 },
    #[error("Node already completed: {0}")]
    AlreadyCompleted(String),
    #[error("Invalid skill tree: {0}")]
    InvalidSkillTree(String),
    #[error("Serialization error: {0}")]
    SerializationError(String),
}

impl From<ProgressionError> for JsValue {
    fn from(err: ProgressionError) -> Self {
        JsValue::from_str(&err.to_string())
    }
}

impl From<serde_json::Error> for ProgressionError {
    fn from(err: serde_json::Error) -> Self {
        ProgressionError::SerializationError(err.to_string())
    }
}

pub type ProgressionResult<T> = std::result::Result<T, ProgressionError>;

mod types;
pub use types::*;

mod manager;
pub use manager::ProgressionManager;