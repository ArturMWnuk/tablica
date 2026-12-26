// Images of the background (TLO-08): recognising a chosen file and loading embedded images.
import type { AssetAccess } from '@tablica/plugin-api';

/** TLO-08 K1: accepted formats. */
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml'] as const;
export type ImageType = (typeof IMAGE_TYPES)[number];

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG = [0xff, 0xd8, 0xff];
/** The root element of an SVG file is looked for only at its beginning. */
const SVG_HEAD_BYTES = 4096;

/** Recognises the format by the content, not by the name; undefined for any other file. */
export function imageType(bytes: Uint8Array): ImageType | undefined {
  const starts = (signature: readonly number[]) =>
    signature.every((value, index) => bytes[index] === value);
  if (starts(PNG)) return 'image/png';
  if (starts(JPEG)) return 'image/jpeg';
  const head = new TextDecoder().decode(bytes.subarray(0, SVG_HEAD_BYTES));
  return /<svg[\s>]/i.test(head) ? 'image/svg+xml' : undefined;
}

/** Size of an SVG without `width` and `height`, as browsers use for replaced elements. */
const FALLBACK_SIZE = { width: 300, height: 150 };

export function naturalSize(image: HTMLImageElement): { width: number; height: number } {
  const { naturalWidth: width, naturalHeight: height } = image;
  return width > 0 && height > 0 ? { width, height } : FALLBACK_SIZE;
}

type Entry = {
  image: HTMLImageElement | undefined;
  loading: Promise<HTMLImageElement | undefined>;
};

/** Loaded images of the open lesson, by the identifier of the file. */
export class ImageCache {
  private entries = new Map<string, Entry>();

  constructor(private readonly assets: AssetAccess) {}

  /** The image if it is already loaded. */
  get(asset: string): HTMLImageElement | undefined {
    return this.entries.get(asset)?.image;
  }

  /** Loads an image; undefined when the lesson does not have it or it cannot be read. */
  load(asset: string): Promise<HTMLImageElement | undefined> {
    const known = this.entries.get(asset);
    if (known) return known.loading;
    const url = this.assets.url(asset);
    if (url === undefined) return Promise.resolve(undefined);
    const image = new Image();
    const entry: Entry = {
      image: undefined,
      loading: new Promise((resolve) => {
        image.addEventListener('load', () => {
          entry.image = image;
          resolve(image);
        });
        image.addEventListener('error', () => resolve(undefined));
      }),
    };
    this.entries.set(asset, entry);
    image.src = url;
    return entry.loading;
  }

  /** Forgets images of a lesson that is not open any more. */
  prune(): void {
    for (const asset of this.entries.keys()) {
      if (this.assets.url(asset) === undefined) this.entries.delete(asset);
    }
  }
}
