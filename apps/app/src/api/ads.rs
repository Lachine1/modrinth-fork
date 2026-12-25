use tauri::Runtime;
use tauri::plugin::TauriPlugin;

// This fork ships without ads. The plugin is kept registered (and keeps its
// command surface) only so the `ads` capability and any stray frontend calls
// resolve; it never creates the ads webview, loads the ad endpoint, or shows
// a consent prompt.

pub fn init<R: Runtime>() -> TauriPlugin<R> {
    tauri::plugin::Builder::<R>::new("ads")
        .invoke_handler(tauri::generate_handler![
            init_ads_window,
            hide_ads_window,
            update_ads_window_hold,
            show_ads_consent_ui,
            expand_ads_consent_webview,
            open_ads_consent_preferences,
            finish_ads_consent_flow,
            should_show_ads_consent_popup,
            perform_ads_consent_action,
            record_ads_click,
            open_link,
            get_ads_personalization,
            get_ads_debug_state,
            report_ads_debug_state,
            set_ads_filled,
            open_ads_placeholder,
        ])
        .build()
}

#[tauri::command]
pub async fn init_ads_window<R: Runtime>(
    app: tauri::AppHandle<R>,
    dpr: f32,
    override_shown: bool,
) -> crate::api::Result<()> {
    let _ = (&app, dpr, override_shown);
    Ok(())
}

#[tauri::command]
pub async fn hide_ads_window<R: Runtime>(
    app: tauri::AppHandle<R>,
    reset: Option<bool>,
) -> crate::api::Result<()> {
    let _ = (&app, reset);
    Ok(())
}

#[tauri::command]
pub async fn update_ads_window_hold<R: Runtime>(
    app: tauri::AppHandle<R>,
    acquire: bool,
    dpr: f32,
) -> crate::api::Result<()> {
    let _ = (&app, acquire, dpr);
    Ok(())
}

#[tauri::command]
pub async fn show_ads_consent_ui<R: Runtime>(
    app: tauri::AppHandle<R>,
    notification_enabled: bool,
) -> crate::api::Result<()> {
    let _ = (&app, notification_enabled);
    Ok(())
}

#[tauri::command]
pub async fn expand_ads_consent_webview<R: Runtime>(
    app: tauri::AppHandle<R>,
) -> crate::api::Result<()> {
    let _ = &app;
    Ok(())
}

#[tauri::command]
pub async fn open_ads_consent_preferences<R: Runtime>(
    app: tauri::AppHandle<R>,
) -> crate::api::Result<()> {
    let _ = &app;
    Ok(())
}

#[tauri::command]
pub async fn finish_ads_consent_flow<R: Runtime>(
    app: tauri::AppHandle<R>,
    dpr: Option<f32>,
) -> crate::api::Result<()> {
    let _ = (&app, dpr);
    Ok(())
}

#[tauri::command]
pub async fn should_show_ads_consent_popup<R: Runtime>(
    app: tauri::AppHandle<R>,
) -> crate::api::Result<bool> {
    let _ = &app;
    Ok(false)
}

#[tauri::command]
pub async fn perform_ads_consent_action<R: Runtime>(
    app: tauri::AppHandle<R>,
    action: String,
) -> crate::api::Result<()> {
    let _ = (&app, action);
    Ok(())
}

#[tauri::command]
pub async fn record_ads_click<R: Runtime>(
    app: tauri::AppHandle<R>,
) -> crate::api::Result<()> {
    let _ = &app;
    Ok(())
}

#[tauri::command]
pub async fn open_link<R: Runtime>(
    app: tauri::AppHandle<R>,
    path: String,
    origin: String,
) -> crate::api::Result<()> {
    let _ = (&app, path, origin);
    Ok(())
}

#[tauri::command]
pub async fn get_ads_personalization() -> crate::api::Result<bool> {
    Ok(false)
}

#[tauri::command]
pub async fn get_ads_debug_state<R: Runtime>(
    app: tauri::AppHandle<R>,
) -> crate::api::Result<Option<serde_json::Value>> {
    let _ = &app;
    Ok(None)
}

#[tauri::command]
pub async fn report_ads_debug_state<R: Runtime>(
    app: tauri::AppHandle<R>,
    debug_state: serde_json::Value,
) -> crate::api::Result<()> {
    let _ = (&app, debug_state);
    Ok(())
}

#[tauri::command]
pub async fn set_ads_filled<R: Runtime>(
    app: tauri::AppHandle<R>,
    filled: bool,
) -> crate::api::Result<()> {
    let _ = (&app, filled);
    Ok(())
}

#[tauri::command]
pub async fn open_ads_placeholder<R: Runtime>(
    app: tauri::AppHandle<R>,
) -> crate::api::Result<()> {
    let _ = &app;
    Ok(())
}
