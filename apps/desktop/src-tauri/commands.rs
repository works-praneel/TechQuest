use tauri::{command, AppHandle, State};
use crate::state::AppState;
use techquest_progression::{ProgressionManager, XpCurve, SkillTree, SkillTreeState, SkillTreeNode, NodeProgress, Wallet, CurrencyType, NodeStatus, MasteryLevel};
use techquest_lives::{LivesManager, LivesConfig, LivesState};
use techquest_hints::{hints_manager_new, hints_manager_free, hints_manager_register_hints as hints_register_hints, hints_manager_get_hints as hints_get_hints, hints_manager_use_hint as hints_use_hint, hints_manager_record_failure as hints_record_failure, hints_manager_add_time_spent as hints_add_time_spent, hints_manager_get_available_hints as hints_get_available_hints, hints_manager_get_state as hints_get_state, HintTier};
use techquest_session::{session_manager_new, session_manager_free, session_manager_create_session as sess_create_session, session_manager_get_session as sess_get_session, session_manager_get_latest_session as sess_get_latest_session, session_manager_update_session as sess_update_session, session_manager_should_auto_save as sess_should_auto_save, session_manager_mark_auto_saved as sess_mark_auto_saved, session_manager_delete_session as sess_delete_session, session_manager_list_user_sessions as sess_list_user_sessions, session_manager_list_subject_sessions as sess_list_subject_sessions, GameSession, AutoSaveConfig, SaveReason};

#[command]
pub async fn get_app_version() -> Result<String, String> {
    Ok(env!("CARGO_PKG_VERSION").to_string())
}

#[command]
pub async fn greet(name: &str) -> Result<String, String> {
    Ok(format!("Hello, {}! Welcome to TechQuest!", name))
}

#[command]
pub async fn init_database(app: AppHandle, state: State<'_, AppState>) -> Result<(), String> {
    state.init_store(&app)?;
    Ok(())
}

#[command]
pub async fn get_subjects() -> Result<Vec<SubjectInfo>, String> {
    let subjects = vec![
        SubjectInfo {
            id: "blockchain".to_string(),
            name: "Blockchain".to_string(),
            description: "Learn blockchain fundamentals, smart contracts, and Web3 development".to_string(),
            icon: "⛓️".to_string(),
            color: "from-orange-500 to-amber-600".to_string(),
            nodes_count: 45,
            estimated_hours: 80,
            difficulty: "Intermediate".to_string(),
        },
        SubjectInfo {
            id: "iot".to_string(),
            name: "Internet of Things".to_string(),
            description: "Master IoT protocols, embedded systems, and device management".to_string(),
            icon: "📡".to_string(),
            color: "from-blue-500 to-cyan-600".to_string(),
            nodes_count: 38,
            estimated_hours: 70,
            difficulty: "Intermediate".to_string(),
        },
        SubjectInfo {
            id: "cybersecurity".to_string(),
            name: "Cyber Security".to_string(),
            description: "Network security, ethical hacking, cryptography, and defense strategies".to_string(),
            icon: "🔒".to_string(),
            color: "from-red-500 to-rose-600".to_string(),
            nodes_count: 52,
            estimated_hours: 100,
            difficulty: "Advanced".to_string(),
        },
    ];
    Ok(subjects)
}

// Progression commands
#[command]
pub async fn progression_register_skill_tree(state: State<'_, AppState>, tree_json: String) -> Result<(), String> {
    let mut manager = state.progression.lock().unwrap();
    manager.register_skill_tree(&tree_json).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn progression_create_initial_state(state: State<'_, AppState>, subject_id: String) -> Result<String, String> {
    let manager = state.progression.lock().unwrap();
    manager.create_initial_state(&subject_id).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn progression_complete_node(
    state: State<'_, AppState>,
    state_json: String,
    tree_json: String,
    node_id: String,
    score: u32,
    lives_lost: u32,
    hints_used: u32,
    time_spent_seconds: u64,
) -> Result<String, String> {
    let manager = state.progression.lock().unwrap();
    manager.complete_node(&state_json, &tree_json, &node_id, score, lives_lost, hints_used, time_spent_seconds)
        .map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn progression_spend_hint_tokens(state: State<'_, AppState>, state_json: String, amount: u32) -> Result<String, String> {
    let manager = state.progression.lock().unwrap();
    manager.spend_hint_tokens(&state_json, amount).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn progression_spend_continue_tokens(state: State<'_, AppState>, state_json: String, amount: u32) -> Result<String, String> {
    let manager = state.progression.lock().unwrap();
    manager.spend_continue_tokens(&state_json, amount).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn progression_award_daily_login(state: State<'_, AppState>, state_json: String) -> Result<String, String> {
    let manager = state.progression.lock().unwrap();
    manager.award_daily_login(&state_json).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn progression_calculate_level(state: State<'_, AppState>, total_xp: u64) -> Result<u32, String> {
    let manager = state.progression.lock().unwrap();
    Ok(manager.calculate_level(total_xp))
}

#[command]
pub async fn progression_xp_for_next_level(state: State<'_, AppState>, current_level: u32) -> Result<u32, String> {
    let manager = state.progression.lock().unwrap();
    Ok(manager.xp_for_next_level(current_level))
}

#[command]
pub async fn progression_get_available_nodes(state: State<'_, AppState>, state_json: String, tree_json: String) -> Result<String, String> {
    let manager = state.progression.lock().unwrap();
    manager.get_available_nodes(&state_json, &tree_json).map_err(|e| format!("{:?}", e))
}

// Lives commands
#[command]
pub async fn lives_set_config(state: State<'_, AppState>, subject_id: String, config_json: String) -> Result<(), String> {
    let mut manager = state.lives.lock().unwrap();
    manager.set_config(&subject_id, &config_json).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn lives_create_session(state: State<'_, AppState>, subject_id: String) -> Result<String, String> {
    let manager = state.lives.lock().unwrap();
    manager.create_session(&subject_id).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn lives_lose_life(state: State<'_, AppState>, state_json: String, amount: u32) -> Result<String, String> {
    let manager = state.lives.lock().unwrap();
    manager.lose_life(&state_json, amount).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn lives_gain_life(state: State<'_, AppState>, state_json: String, amount: u32) -> Result<String, String> {
    let manager = state.lives.lock().unwrap();
    manager.gain_life(&state_json, amount).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn lives_use_continue(state: State<'_, AppState>, state_json: String, hint_tokens: u32) -> Result<String, String> {
    let manager = state.lives.lock().unwrap();
    manager.use_continue(&state_json, hint_tokens).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn lives_reset(state: State<'_, AppState>, state_json: String) -> Result<String, String> {
    let manager = state.lives.lock().unwrap();
    manager.reset(&state_json).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn lives_is_game_over(state: State<'_, AppState>, state_json: String) -> Result<bool, String> {
    let manager = state.lives.lock().unwrap();
    manager.is_game_over(&state_json).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn lives_lives_remaining(state: State<'_, AppState>, state_json: String) -> Result<u32, String> {
    let manager = state.lives.lock().unwrap();
    manager.lives_remaining(&state_json).map_err(|e| format!("{:?}", e))
}

// Hints commands
#[command]
pub async fn hints_manager_create() -> Result<i64, String> {
    let ptr = hints_manager_new();
    Ok(ptr as i64)
}

#[command]
pub async fn hints_manager_destroy(ptr: i64) -> Result<(), String> {
    hints_manager_free(ptr as *mut techquest_hints::HintsManager);
    Ok(())
}

#[command]
pub async fn hints_manager_register_hints(ptr: i64, hints_json: String) -> Result<(), String> {
    hints_register_hints(ptr as *mut techquest_hints::HintsManager, &hints_json).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn hints_manager_get_hints(ptr: i64, node_id: String) -> Result<String, String> {
    hints_get_hints(ptr as *mut techquest_hints::HintsManager, &node_id).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn hints_manager_use_hint(ptr: i64, node_id: String, tier: u8, hint_tokens: u32) -> Result<String, String> {
    hints_use_hint(ptr as *mut techquest_hints::HintsManager, &node_id, tier, hint_tokens).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn hints_manager_record_failure(ptr: i64, node_id: String) -> Result<(), String> {
    hints_record_failure(ptr as *mut techquest_hints::HintsManager, &node_id);
    Ok(())
}

#[command]
pub async fn hints_manager_add_time_spent(ptr: i64, node_id: String, seconds: u64) -> Result<(), String> {
    hints_add_time_spent(ptr as *mut techquest_hints::HintsManager, &node_id, seconds);
    Ok(())
}

#[command]
pub async fn hints_manager_get_available_hints(ptr: i64, node_id: String) -> Result<String, String> {
    hints_get_available_hints(ptr as *mut techquest_hints::HintsManager, &node_id).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn hints_manager_get_state(ptr: i64, node_id: String) -> Result<String, String> {
    hints_get_state(ptr as *mut techquest_hints::HintsManager, &node_id).map_err(|e| format!("{:?}", e))
}

// Session commands
#[command]
pub async fn session_manager_create() -> Result<i64, String> {
    let ptr = session_manager_new();
    Ok(ptr as i64)
}

#[command]
pub async fn session_manager_destroy(ptr: i64) -> Result<(), String> {
    session_manager_free(ptr as *mut techquest_session::SessionManager);
    Ok(())
}

#[command]
pub async fn session_manager_create_session(
    ptr: i64,
    user_id: String,
    subject_id: String,
    progression_state: String,
) -> Result<String, String> {
    sess_create_session(ptr as *mut techquest_session::SessionManager, &user_id, &subject_id, &progression_state)
        .map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn session_manager_get_session(
    ptr: i64,
    session_id: String,
) -> Result<String, String> {
    sess_get_session(ptr as *mut techquest_session::SessionManager, &session_id)
        .map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn session_manager_get_latest_session(
    ptr: i64,
    user_id: String,
    subject_id: String,
) -> Result<String, String> {
    sess_get_latest_session(ptr as *mut techquest_session::SessionManager, &user_id, &subject_id)
        .map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn session_manager_update_session(
    ptr: i64,
    session_id: String,
    progression_state: Option<String>,
    lives_state: Option<String>,
    hints_state: Option<String>,
    current_node_id: Option<String>,
    time_delta_seconds: u64,
    reason: u8,
) -> Result<String, String> {
    sess_update_session(
        ptr as *mut techquest_session::SessionManager,
        &session_id,
        progression_state,
        lives_state,
        hints_state,
        current_node_id,
        time_delta_seconds,
        reason,
    ).map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn session_manager_should_auto_save(
    ptr: i64,
    session_id: String,
) -> Result<bool, String> {
    Ok(sess_should_auto_save(ptr as *mut techquest_session::SessionManager, &session_id))
}

#[command]
pub async fn session_manager_mark_auto_saved(
    ptr: i64,
    session_id: String,
) -> Result<(), String> {
    sess_mark_auto_saved(ptr as *mut techquest_session::SessionManager, &session_id);
    Ok(())
}

#[command]
pub async fn session_manager_delete_session(
    ptr: i64,
    session_id: String,
) -> Result<(), String> {
    sess_delete_session(ptr as *mut techquest_session::SessionManager, &session_id)
        .map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn session_manager_list_user_sessions(
    ptr: i64,
    user_id: String,
) -> Result<String, String> {
    sess_list_user_sessions(ptr as *mut techquest_session::SessionManager, &user_id)
        .map_err(|e| format!("{:?}", e))
}

#[command]
pub async fn session_manager_list_subject_sessions(
    ptr: i64,
    user_id: String,
    subject_id: String,
) -> Result<String, String> {
    sess_list_subject_sessions(ptr as *mut techquest_session::SessionManager, &user_id, &subject_id)
        .map_err(|e| format!("{:?}", e))
}

#[derive(serde::Serialize)]
pub struct SubjectInfo {
    id: String,
    name: String,
    description: String,
    icon: String,
    color: String,
    nodes_count: u32,
    estimated_hours: u32,
    difficulty: String,
}