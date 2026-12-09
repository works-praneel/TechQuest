use tauri::{AppHandle, Manager};
use tauri_plugin_store::StoreExt;
use std::sync::{Arc, Mutex};
use techquest_progression::ProgressionManager;
use techquest_lives::LivesManager;
use techquest_hints::HintsManager;
use techquest_session::SessionManager;

pub struct AppState {
    pub store: Mutex<Option<Arc<tauri_plugin_store::Store<tauri::Wry>>>>,
    pub progression: Mutex<ProgressionManager>,
    pub lives: Mutex<LivesManager>,
    pub hints: Mutex<HintsManager>,
    pub session: Mutex<SessionManager>,
}

impl AppState {
    pub fn new() -> Self {
        Self {
            store: Mutex::new(None),
            progression: Mutex::new(ProgressionManager::new()),
            lives: Mutex::new(LivesManager::new()),
            hints: Mutex::new(HintsManager::new()),
            session: Mutex::new(SessionManager::new(techquest_session::AutoSaveConfig::default())),
        }
    }

    pub fn init_store(&self, app: &AppHandle) -> Result<(), String> {
        let store = app.store("techquest-store.dat")
            .map_err(|e| e.to_string())?;
        *self.store.lock().unwrap() = Some(store);
        Ok(())
    }
}