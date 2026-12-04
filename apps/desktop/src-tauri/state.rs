use tauri::{AppHandle, Manager};
use tauri_plugin_store::StoreExt;
use std::sync::{Arc, Mutex};

pub struct AppState {
    pub store: Mutex<Option<Arc<tauri_plugin_store::Store<tauri::Wry>>>>,
}

impl AppState {
    pub fn new() -> Self {
        Self {
            store: Mutex::new(None),
        }
    }

    pub fn init_store(&self, app: &AppHandle) -> Result<(), String> {
        let store = app.store("techquest-store.dat")
            .map_err(|e| e.to_string())?;
        *self.store.lock().unwrap() = Some(store);
        Ok(())
    }
}