//! Lesson files (DAN-01, DAN-02, ADR-009): reading, atomic writing and the recovery copy kept by
//! the autosave. The web interface builds and reads the `.tablica` archive; this module only moves
//! bytes between the interface and the disk.

use std::borrow::Cow;
use std::fs::{self, File};
use std::io::{self, Write};
use std::path::{Path, PathBuf};

use tauri::ipc::{InvokeBody, Request, Response};
use tauri::{AppHandle, Manager, Runtime};

/// File name of the autosave copy in the recovery folder (P5: never the lesson file itself).
const RECOVERY_LESSON: &str = "autosave.tablica";
/// Description of the autosave copy (original path, time), written by the interface as JSON.
const RECOVERY_META: &str = "autosave.json";

/// Writes `data` to `path` atomically (DAN-01 K3): the bytes go to a temporary file in the same
/// folder, are flushed to the disk and only then replace the target. A failure at any point
/// leaves the previous file unchanged and removes the temporary file.
pub fn write_atomic(path: &Path, data: &[u8]) -> io::Result<()> {
    let name = path
        .file_name()
        .ok_or_else(|| io::Error::new(io::ErrorKind::InvalidInput, "path has no file name"))?;
    let folder = match path.parent() {
        Some(parent) if !parent.as_os_str().is_empty() => parent.to_path_buf(),
        _ => PathBuf::from("."),
    };
    let mut temporary_name = std::ffi::OsString::from(".");
    temporary_name.push(name);
    temporary_name.push(format!(".{}.tmp", std::process::id()));
    let temporary = folder.join(temporary_name);
    let result = (|| {
        let mut file = File::create(&temporary)?;
        file.write_all(data)?;
        file.sync_all()?;
        drop(file);
        // On Windows `rename` replaces an existing file (MoveFileEx with REPLACE_EXISTING).
        fs::rename(&temporary, path)
    })();
    if result.is_err() {
        let _ = fs::remove_file(&temporary);
    }
    // On Linux the new folder entry itself reaches the disk only after the folder is synced; a
    // failure here does not undo the completed replacement, so it is ignored.
    #[cfg(unix)]
    if result.is_ok() {
        if let Ok(directory) = File::open(&folder) {
            let _ = directory.sync_all();
        }
    }
    result
}

/// Decodes a header value written by `encodeURIComponent` (paths may contain Polish letters,
/// which HTTP headers cannot carry as they are).
pub fn decode_component(value: &str) -> Result<String, String> {
    let bytes = value.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut index = 0;
    while index < bytes.len() {
        if bytes[index] == b'%' {
            let hex = value
                .get(index + 1..index + 3)
                .ok_or_else(|| "invalid percent encoding".to_string())?;
            let byte = u8::from_str_radix(hex, 16).map_err(|_| "invalid percent encoding")?;
            out.push(byte);
            index += 3;
        } else {
            out.push(bytes[index]);
            index += 1;
        }
    }
    String::from_utf8(out).map_err(|_| "invalid UTF-8 in header".to_string())
}

fn header(request: &Request<'_>, name: &str) -> Result<String, String> {
    let value = request
        .headers()
        .get(name)
        .ok_or_else(|| format!("missing header {name}"))?
        .to_str()
        .map_err(|_| format!("invalid header {name}"))?;
    decode_component(value)
}

/// Bytes sent by the interface. They come raw through the custom IPC protocol. On Android, and
/// wherever the web view cannot use that protocol, Tauri sends them as a JSON array of numbers.
fn body_bytes(body: &InvokeBody) -> Result<Cow<'_, [u8]>, String> {
    match body {
        InvokeBody::Raw(data) => Ok(Cow::Borrowed(data)),
        InvokeBody::Json(value) => value
            .as_array()
            .and_then(|items| {
                items
                    .iter()
                    .map(|item| item.as_u64().and_then(|number| u8::try_from(number).ok()))
                    .collect::<Option<Vec<u8>>>()
            })
            .map(Cow::Owned)
            .ok_or_else(|| "expected bytes".to_string()),
    }
}

fn recovery_folder<R: Runtime>(app: &AppHandle<R>) -> Result<PathBuf, String> {
    let folder = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?
        .join("recovery");
    Ok(folder)
}

/// Reads a lesson file (DAN-01 K4: Open, Recent files).
#[tauri::command]
pub fn lesson_read(path: String) -> Result<Response, String> {
    fs::read(&path)
        .map(Response::new)
        .map_err(|error| error.to_string())
}

/// Writes a lesson file atomically (DAN-01 K3). The path comes in the `path` header, URI-encoded.
#[tauri::command]
pub fn lesson_write(request: Request<'_>) -> Result<(), String> {
    let path = header(&request, "path")?;
    write_atomic(Path::new(&path), &body_bytes(request.body())?).map_err(|error| error.to_string())
}

/// Writes the autosave copy and its description to the recovery folder (DAN-02, P5).
#[tauri::command]
pub fn recovery_write<R: Runtime>(app: AppHandle<R>, request: Request<'_>) -> Result<(), String> {
    let folder = recovery_folder(&app)?;
    fs::create_dir_all(&folder).map_err(|error| error.to_string())?;
    let meta = header(&request, "meta")?;
    write_atomic(&folder.join(RECOVERY_LESSON), &body_bytes(request.body())?)
        .and_then(|()| write_atomic(&folder.join(RECOVERY_META), meta.as_bytes()))
        .map_err(|error| error.to_string())
}

/// Description of the autosave copy in `folder`; `None` when there is no copy. A copy without a
/// description gets an empty one (the interface then shows an untitled lesson without a time).
pub fn read_recovery_meta(folder: &Path) -> io::Result<Option<String>> {
    if !folder.join(RECOVERY_LESSON).is_file() {
        return Ok(None);
    }
    match fs::read_to_string(folder.join(RECOVERY_META)) {
        Ok(meta) => Ok(Some(meta)),
        Err(error) if error.kind() == io::ErrorKind::NotFound => Ok(Some("{}".to_string())),
        Err(error) => Err(error),
    }
}

/// Removes the autosave copy and its description from `folder`; missing files are not an error.
pub fn clear_recovery(folder: &Path) -> io::Result<()> {
    for name in [RECOVERY_LESSON, RECOVERY_META] {
        match fs::remove_file(folder.join(name)) {
            Ok(()) => {}
            Err(error) if error.kind() == io::ErrorKind::NotFound => {}
            Err(error) => return Err(error),
        }
    }
    Ok(())
}

/// Subfolder of the recovery folder with copies the user did not restore (P21 b).
const ARCHIVE_FOLDER: &str = "archive";
/// Number of refused copies kept in the archive; older ones are removed (P21 b).
pub const ARCHIVE_LIMIT: usize = 5;
/// Name prefix of a refused copy (removed when more than `ARCHIVE_LIMIT` are archived).
const REFUSED_PREFIX: &str = "autosave-";
/// Name prefix of a copy that could not be read (damaged or from a newer program): never removed
/// automatically (P21 b).
const KEPT_PREFIX: &str = "kept-";

fn remove_if_present(path: &Path) -> io::Result<()> {
    match fs::remove_file(path) {
        Err(error) if error.kind() != io::ErrorKind::NotFound => Err(error),
        _ => Ok(()),
    }
}

/// Moves the autosave copy of `folder` (with its description) into the archive subfolder
/// (P21 b), named after `stamp` (milliseconds since 1970) so that names sort by time. A refused
/// copy (`kept` false) counts towards the limit of `ARCHIVE_LIMIT` refused copies; a copy that
/// could not be read (`kept` true) is never removed automatically. Nothing to move is not an error.
pub fn archive_recovery(folder: &Path, kept: bool, stamp: u128) -> io::Result<()> {
    let lesson = folder.join(RECOVERY_LESSON);
    if !lesson.is_file() {
        return remove_if_present(&folder.join(RECOVERY_META));
    }
    let archive = folder.join(ARCHIVE_FOLDER);
    fs::create_dir_all(&archive)?;
    let prefix = if kept { KEPT_PREFIX } else { REFUSED_PREFIX };
    let base = format!("{prefix}{stamp:020}");
    let mut stem = base.clone();
    let mut counter = 1;
    while archive.join(format!("{stem}.tablica")).exists() {
        stem = format!("{base}-{counter}");
        counter += 1;
    }
    fs::rename(&lesson, archive.join(format!("{stem}.tablica")))?;
    if let Err(error) = fs::rename(
        folder.join(RECOVERY_META),
        archive.join(format!("{stem}.json")),
    ) {
        if error.kind() != io::ErrorKind::NotFound {
            return Err(error);
        }
    }
    if !kept {
        prune_archive(&archive, ARCHIVE_LIMIT)?;
    }
    Ok(())
}

/// Keeps the newest `limit` refused copies in `archive`; kept copies are not touched.
fn prune_archive(archive: &Path, limit: usize) -> io::Result<()> {
    let mut stems: Vec<String> = fs::read_dir(archive)?
        .filter_map(|entry| entry.ok())
        .filter_map(|entry| entry.file_name().into_string().ok())
        .filter(|name| name.starts_with(REFUSED_PREFIX))
        .filter_map(|name| name.strip_suffix(".tablica").map(str::to_string))
        .collect();
    stems.sort();
    let excess = stems.len().saturating_sub(limit);
    for stem in &stems[..excess] {
        remove_if_present(&archive.join(format!("{stem}.tablica")))?;
        remove_if_present(&archive.join(format!("{stem}.json")))?;
    }
    Ok(())
}

/// Description of the autosave copy left by a session that did not close properly (DAN-02 K3);
/// `None` when there is none.
#[tauri::command]
pub fn recovery_meta<R: Runtime>(app: AppHandle<R>) -> Result<Option<String>, String> {
    read_recovery_meta(&recovery_folder(&app)?).map_err(|error| error.to_string())
}

/// Reads the autosave copy.
#[tauri::command]
pub fn recovery_read<R: Runtime>(app: AppHandle<R>) -> Result<Response, String> {
    let folder = recovery_folder(&app)?;
    fs::read(folder.join(RECOVERY_LESSON))
        .map(Response::new)
        .map_err(|error| error.to_string())
}

/// Removes the autosave copy (after saving the lesson, opening another one or a proper close).
#[tauri::command]
pub fn recovery_clear<R: Runtime>(app: AppHandle<R>) -> Result<(), String> {
    clear_recovery(&recovery_folder(&app)?).map_err(|error| error.to_string())
}

/// Moves the autosave copy to the archive (P21 b): `kept` for a copy that could not be read.
#[tauri::command]
pub fn recovery_archive<R: Runtime>(app: AppHandle<R>, kept: bool) -> Result<(), String> {
    let stamp = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|elapsed| elapsed.as_millis())
        .unwrap_or_default();
    archive_recovery(&recovery_folder(&app)?, kept, stamp).map_err(|error| error.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn leftovers(folder: &Path) -> Vec<String> {
        fs::read_dir(folder)
            .unwrap()
            .map(|entry| entry.unwrap().file_name().to_string_lossy().into_owned())
            .filter(|name| name.ends_with(".tmp"))
            .collect()
    }

    #[test]
    fn dan_01_atomic_write_creates_and_replaces_the_file() {
        let folder = tempfile::tempdir().unwrap();
        let path = folder.path().join("Lekcja żółw.tablica");
        write_atomic(&path, b"first").unwrap();
        assert_eq!(fs::read(&path).unwrap(), b"first");
        write_atomic(&path, b"second, longer").unwrap();
        assert_eq!(fs::read(&path).unwrap(), b"second, longer");
        assert!(leftovers(folder.path()).is_empty());
    }

    #[test]
    fn dan_01_failed_atomic_write_keeps_the_previous_target() {
        let folder = tempfile::tempdir().unwrap();
        // A folder in place of the file: the final replacement fails.
        let path = folder.path().join("lesson.tablica");
        fs::create_dir(&path).unwrap();
        fs::write(path.join("inside.txt"), b"kept").unwrap();
        assert!(write_atomic(&path, b"new").is_err());
        assert_eq!(fs::read(path.join("inside.txt")).unwrap(), b"kept");
        assert!(leftovers(folder.path()).is_empty());
    }

    #[test]
    fn dan_01_atomic_write_into_a_missing_folder_fails_without_traces() {
        let folder = tempfile::tempdir().unwrap();
        let path = folder.path().join("missing").join("lesson.tablica");
        assert!(write_atomic(&path, b"data").is_err());
        assert!(!path.exists());
    }

    fn put_copy(folder: &Path, content: &[u8], meta: Option<&str>) {
        fs::write(folder.join(RECOVERY_LESSON), content).unwrap();
        if let Some(meta) = meta {
            fs::write(folder.join(RECOVERY_META), meta).unwrap();
        }
    }

    fn archived(folder: &Path) -> Vec<String> {
        let mut names: Vec<String> = fs::read_dir(folder.join(ARCHIVE_FOLDER))
            .unwrap()
            .map(|entry| entry.unwrap().file_name().to_string_lossy().into_owned())
            .collect();
        names.sort();
        names
    }

    #[test]
    fn dan_02_recovery_meta_is_none_without_a_copy() {
        let folder = tempfile::tempdir().unwrap();
        assert_eq!(read_recovery_meta(folder.path()).unwrap(), None);
        // A description left without its copy does not count as a copy.
        fs::write(folder.path().join(RECOVERY_META), "{}").unwrap();
        assert_eq!(read_recovery_meta(folder.path()).unwrap(), None);
        // The folder itself may be missing (first start).
        assert_eq!(
            read_recovery_meta(&folder.path().join("missing")).unwrap(),
            None
        );
    }

    #[test]
    fn dan_02_recovery_meta_of_a_copy_without_description_is_empty() {
        let folder = tempfile::tempdir().unwrap();
        put_copy(folder.path(), b"zip", None);
        assert_eq!(
            read_recovery_meta(folder.path()).unwrap(),
            Some("{}".to_string())
        );
        fs::write(folder.path().join(RECOVERY_META), r#"{"path":"a"}"#).unwrap();
        assert_eq!(
            read_recovery_meta(folder.path()).unwrap(),
            Some(r#"{"path":"a"}"#.to_string())
        );
    }

    #[test]
    fn dan_02_clearing_removes_the_copy_and_tolerates_missing_files() {
        let folder = tempfile::tempdir().unwrap();
        clear_recovery(folder.path()).unwrap();
        put_copy(folder.path(), b"zip", Some("{}"));
        clear_recovery(folder.path()).unwrap();
        assert!(!folder.path().join(RECOVERY_LESSON).exists());
        assert!(!folder.path().join(RECOVERY_META).exists());
        put_copy(folder.path(), b"zip", None);
        clear_recovery(folder.path()).unwrap();
        assert_eq!(read_recovery_meta(folder.path()).unwrap(), None);
    }

    #[test]
    fn dan_02_p21_refused_copy_moves_to_the_archive() {
        let folder = tempfile::tempdir().unwrap();
        put_copy(folder.path(), b"work", Some(r#"{"path":"x"}"#));
        archive_recovery(folder.path(), false, 1_000).unwrap();
        assert_eq!(read_recovery_meta(folder.path()).unwrap(), None);
        assert_eq!(
            archived(folder.path()),
            [
                "autosave-00000000000000001000.json",
                "autosave-00000000000000001000.tablica"
            ]
        );
        let archive = folder.path().join(ARCHIVE_FOLDER);
        assert_eq!(
            fs::read(archive.join("autosave-00000000000000001000.tablica")).unwrap(),
            b"work"
        );
        // Nothing to archive is not an error; the same time does not overwrite an archived copy.
        archive_recovery(folder.path(), false, 2_000).unwrap();
        put_copy(folder.path(), b"again", None);
        archive_recovery(folder.path(), false, 1_000).unwrap();
        assert_eq!(
            fs::read(archive.join("autosave-00000000000000001000.tablica")).unwrap(),
            b"work"
        );
        assert_eq!(
            fs::read(archive.join("autosave-00000000000000001000-1.tablica")).unwrap(),
            b"again"
        );
    }

    #[test]
    fn dan_02_p21_archive_keeps_the_five_newest_refused_copies() {
        let folder = tempfile::tempdir().unwrap();
        for stamp in 1..=7u128 {
            put_copy(
                folder.path(),
                format!("copy {stamp}").as_bytes(),
                Some("{}"),
            );
            archive_recovery(folder.path(), false, stamp * 10).unwrap();
        }
        let names = archived(folder.path());
        let copies: Vec<&String> = names.iter().filter(|n| n.ends_with(".tablica")).collect();
        assert_eq!(copies.len(), ARCHIVE_LIMIT);
        assert_eq!(names.len(), 2 * ARCHIVE_LIMIT);
        assert_eq!(copies[0], "autosave-00000000000000000030.tablica");
        assert_eq!(copies[4], "autosave-00000000000000000070.tablica");
    }

    #[test]
    fn dan_02_p21_unreadable_copies_are_never_removed_automatically() {
        let folder = tempfile::tempdir().unwrap();
        put_copy(folder.path(), b"damaged", Some("{}"));
        archive_recovery(folder.path(), true, 5).unwrap();
        for stamp in 1..=8u128 {
            put_copy(folder.path(), b"refused", None);
            archive_recovery(folder.path(), false, 100 + stamp).unwrap();
        }
        let names = archived(folder.path());
        assert!(names.contains(&"kept-00000000000000000005.tablica".to_string()));
        assert!(names.contains(&"kept-00000000000000000005.json".to_string()));
        let refused = names
            .iter()
            .filter(|n| n.starts_with(REFUSED_PREFIX) && n.ends_with(".tablica"))
            .count();
        assert_eq!(refused, ARCHIVE_LIMIT);
        assert_eq!(
            fs::read(
                folder
                    .path()
                    .join(ARCHIVE_FOLDER)
                    .join("kept-00000000000000000005.tablica")
            )
            .unwrap(),
            b"damaged"
        );
    }

    #[test]
    fn dan_01_dan_02_bytes_are_accepted_raw_and_as_a_json_array() {
        let bytes = [0u8, 80, 75, 255];
        assert_eq!(
            body_bytes(&InvokeBody::Raw(bytes.to_vec()))
                .unwrap()
                .as_ref(),
            bytes
        );
        // Android and the fallback IPC channel.
        let json = InvokeBody::Json(serde_json::json!([0, 80, 75, 255]));
        assert_eq!(body_bytes(&json).unwrap().as_ref(), bytes);
        for wrong in [
            serde_json::json!({ "path": "a" }),
            serde_json::json!([256]),
            serde_json::json!([-1]),
            serde_json::json!([1.5]),
            serde_json::json!(["1"]),
            serde_json::json!(null),
        ] {
            assert!(body_bytes(&InvokeBody::Json(wrong)).is_err());
        }
    }

    #[test]
    fn dan_01_header_paths_are_decoded() {
        assert_eq!(
            decode_component("C%3A%5CLekcje%5C%C5%BC%C3%B3%C5%82w%20Nr%201.tablica").unwrap(),
            "C:\\Lekcje\\żółw Nr 1.tablica"
        );
        assert!(decode_component("%zz").is_err());
        assert!(decode_component("%4").is_err());
    }
}
