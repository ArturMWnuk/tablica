// Files embedded in the lesson (TLO-08 K2, ADR-009): images added by plugins live under `assets/`
// in the lesson file. Entries the program does not know are carried over unchanged.
import type { SerializedDocument } from './document';

const FOLDER = 'assets/';
const EXTENSIONS: Readonly<Record<string, string>> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/svg+xml': 'svg',
};
const UNKNOWN_EXTENSION = 'bin';
const UNKNOWN_TYPE = 'application/octet-stream';

/** Names given by {@link AssetStore.add}; only these are left out when no layer uses them. */
const MANAGED = /^assets\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.[a-z]+$/;

function typeOf(name: string): string {
  const extension = name.slice(name.lastIndexOf('.') + 1);
  const entry = Object.entries(EXTENSIONS).find(([, value]) => value === extension);
  return entry?.[0] ?? UNKNOWN_TYPE;
}

function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

export class AssetStore {
  private files = new Map<string, Uint8Array>();
  private urls = new Map<string, string>();

  /** Takes over the files of a lesson being opened. */
  reset(files: ReadonlyMap<string, Uint8Array> = new Map()): void {
    for (const url of this.urls.values()) URL.revokeObjectURL(url);
    this.urls.clear();
    this.files = new Map(files);
  }

  /** Embeds a file and returns its identifier (API 1.5.0, `AssetAccess.add`). */
  add(bytes: Uint8Array, type: string): string {
    const extension = EXTENSIONS[type] ?? UNKNOWN_EXTENSION;
    for (const [name, content] of this.files) {
      if (MANAGED.test(name) && name.endsWith(`.${extension}`) && sameBytes(content, bytes)) {
        return name;
      }
    }
    const id = `${FOLDER}${globalThis.crypto.randomUUID()}.${extension}`;
    this.files.set(id, bytes.slice());
    return id;
  }

  /** Address of an embedded file for `src` attributes; valid until another lesson is opened. */
  url(id: string): string | undefined {
    const known = this.urls.get(id);
    if (known !== undefined) return known;
    const bytes = id.startsWith(FOLDER) ? this.files.get(id) : undefined;
    if (!bytes) return undefined;
    const url = URL.createObjectURL(new Blob([bytes.slice()], { type: typeOf(id) }));
    this.urls.set(id, url);
    return url;
  }

  /**
   * Files to be stored with the lesson: those used by its layers and the unknown ones. A file no
   * layer uses any more stays in memory, because undo can bring it back.
   */
  filesFor(document: SerializedDocument): Map<string, Uint8Array> {
    const managed = [...this.files.keys()].filter((name) => MANAGED.test(name));
    const text = managed.length > 0 ? JSON.stringify(document.layers) : '';
    const unused = new Set(managed.filter((name) => !text.includes(name)));
    return new Map([...this.files].filter(([name]) => !unused.has(name)));
  }
}
