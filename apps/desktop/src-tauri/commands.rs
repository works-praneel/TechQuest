use tauri::{command, AppHandle, State};
use crate::state::AppState;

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