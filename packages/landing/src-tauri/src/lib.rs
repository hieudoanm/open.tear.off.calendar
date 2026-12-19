fn builder() -> tauri::Builder<tauri::Wry> {
    tauri::Builder::default().plugin(tauri_plugin_notification::init())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    builder()
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use serde_json::Value;

    fn config() -> Value {
        serde_json::from_str(include_str!("../tauri.conf.json"))
            .expect("tauri.conf.json must be valid JSON")
    }

    /// Plugin initialization and builder registration must not panic; this
    /// exercises the same wiring used by `run` without entering the event
    /// loop (which macOS restricts to the main thread).
    #[test]
    fn builder_accepts_notification_plugin() {
        drop(super::builder());
    }

    #[test]
    fn bundle_identifier_is_stable() {
        assert_eq!(
            config()["identifier"],
            "io.github.hieudoanm.opentearoffcalendar"
        );
    }

    #[test]
    fn main_window_is_configured() {
        let binding = config();
        let windows = binding["app"]["windows"]
            .as_array()
            .expect("windows must be an array");
        assert_eq!(windows.len(), 1);
        assert_eq!(windows[0]["title"], "Open Tear-Off Calendar");
        assert_eq!(windows[0]["width"], 420);
        assert_eq!(windows[0]["height"], 760);
    }

    #[test]
    fn notification_capability_is_declared() {
        let parsed: Value = serde_json::from_str(include_str!("../capabilities/default.json"))
            .expect("capabilities must be valid JSON");
        let permissions = parsed["permissions"]
            .as_array()
            .expect("permissions must be an array");
        assert!(
            permissions
                .iter()
                .any(|permission| permission.as_str() == Some("notification:default")),
            "notification:default permission must be declared"
        );
    }

    #[test]
    fn mobile_build_uses_bundled_frontend() {
        let binding = config();
        let frontend = binding["build"]["frontendDist"]
            .as_str()
            .expect("frontendDist must be a string");
        assert!(
            frontend.contains("out"),
            "frontend must be bundled from the static export, got {frontend}"
        );
    }
}
