//! Description of the system the prototypes run on, stored next to the results.

use serde_json::{json, Value};

fn var(name: &str) -> Option<String> {
    std::env::var(name).ok().filter(|v| !v.is_empty())
}

/// Window system used by the toolkit. `GDK_BACKEND=x11` in a Wayland session means XWayland.
fn backend(gdk_backend: Option<&str>, session_type: Option<&str>) -> &'static str {
    match gdk_backend.or(session_type) {
        Some(v) if v.starts_with("wayland") => "wayland",
        Some(v) if v.starts_with("x11") => "x11",
        _ => "unknown",
    }
}

/// Name used in the result files: `windows`, `linux-wayland`, `linux-x11`.
pub fn run_name() -> String {
    let os = std::env::consts::OS;
    if os != "linux" {
        return os.to_owned();
    }
    let gdk = var("GDK_BACKEND");
    let session = var("XDG_SESSION_TYPE");
    format!("{os}-{}", backend(gdk.as_deref(), session.as_deref()))
}

/// Value of `PRETTY_NAME` in an os-release file.
fn pretty_name(os_release: &str) -> Option<String> {
    os_release
        .lines()
        .find_map(|l| l.strip_prefix("PRETTY_NAME="))
        .map(|v| v.trim_matches('"').to_owned())
}

pub fn describe() -> Value {
    json!({
        "run": run_name(),
        "os": std::env::consts::OS,
        "distribution": std::fs::read_to_string("/etc/os-release").ok().and_then(|t| pretty_name(&t)),
        "webview": tauri::webview_version().unwrap_or_default(),
        "session_type": var("XDG_SESSION_TYPE"),
        "desktop": var("XDG_CURRENT_DESKTOP"),
        "gdk_backend": var("GDK_BACKEND"),
        "xwayland": var("WAYLAND_DISPLAY").is_some() && var("DISPLAY").is_some(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn backend_prefers_the_toolkit_setting_over_the_session() {
        assert_eq!(backend(Some("x11"), Some("wayland")), "x11");
        assert_eq!(backend(Some("wayland"), Some("wayland")), "wayland");
        assert_eq!(backend(None, Some("x11")), "x11");
        assert_eq!(backend(None, None), "unknown");
    }

    #[test]
    fn distribution_name_is_read_from_os_release() {
        let text = "NAME=\"Pop!_OS\"\nPRETTY_NAME=\"Pop!_OS 24.04 LTS\"\n";
        assert_eq!(pretty_name(text).as_deref(), Some("Pop!_OS 24.04 LTS"));
        assert_eq!(pretty_name("NAME=x"), None);
    }
}
