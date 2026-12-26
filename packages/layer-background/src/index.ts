// Background layer plugin (step 1.8): plain colour, grid, ruled lines, millimetre paper, coordinate
// system and the user's own image (TLO-01, TLO-04–TLO-08), for the lesson or for a single page (D16).
import { defineLayerPlugin, type LayerContext } from '@tablica/plugin-api';
import { ImageCache, imageType, naturalSize } from './images';
import {
  type Background,
  type BackgroundData,
  backgroundOf,
  changeBackground,
  createData,
  deserialize,
  hasOwnBackground,
  pageCommand,
  serialize,
} from './model';
import { imageAreaOf, imageRect, paintBackground } from './paint';
import { mountBackgroundPanel } from './panel';

export type {
  Background,
  BackgroundData,
  BackgroundImage,
  BackgroundKind,
  ImageMode,
} from './model';

/** Mounted layers, to know which part of the board is visible. */
const mounted = new Map<string, LayerContext<BackgroundData>>();

/** Images of the open lesson; set when the plugin is activated. */
let images: ImageCache | undefined;

/** The part of the board visible now. */
function visibleArea(layer: LayerContext<BackgroundData> | undefined) {
  if (!layer) return undefined;
  const { container, camera } = layer;
  const { zoom } = camera.state;
  const { x, y } = camera.screenToWorld({ x: 0, y: 0 });
  const area = { x, y, width: container.clientWidth / zoom, height: container.clientHeight / zoom };
  return area.width > 0 && area.height > 0 ? area : undefined;
}

/** File of the image to show. While it is not loaded (or cannot be), only the colour is shown. */
function pictureOf({ kind, image }: Background): string | undefined {
  return kind === 'image' && image ? image.asset : undefined;
}

export default defineLayerPlugin<BackgroundData>({
  // Version 1 (step 1.2) had no settings.
  schemaVersion: 2,
  // D16: one background for all pages, with exceptions for single pages.
  dataScope: 'lesson',

  createData,
  serialize,
  deserialize,
  pageCommand,

  // P30: an image lies on the board, so "show all" shows it; colours, patterns and tiles never end.
  bounds({ lesson }) {
    if (lesson.kind !== 'image' || lesson.imageMode === 'tile') return undefined;
    const area = imageAreaOf(lesson, undefined);
    return lesson.imageMode === 'fill' && lesson.image ? area : imageRect(lesson, area);
  },

  async paint({ data, page, context, camera, width, height }) {
    const background = backgroundOf(data, page?.id);
    const asset = pictureOf(background);
    const picture = asset === undefined ? undefined : await images?.load(asset);
    paintBackground({ context, camera, width, height, ratio: 1, page }, background, picture);
  },

  activate(context) {
    const store = context.assets;
    images = new ImageCache(store);
    context.document.subscribe(() => images?.prune());

    const layerId = () => context.document.activeLayerId();
    const areaChange = (): Partial<Background> => {
      const imageArea = visibleArea(mounted.get(layerId() ?? ''));
      return imageArea ? { imageArea } : {};
    };
    context.registerPanel({
      id: 'background',
      titleKey: 'panel',
      mount: (element) =>
        mountBackgroundPanel(element, context, {
          // TLO-07: on an infinite canvas the axes cross in the middle of the current view.
          kindChange(kind) {
            const area = kind === 'axes' ? visibleArea(mounted.get(layerId() ?? '')) : undefined;
            if (!area) return {};
            return { origin: { x: area.x + area.width / 2, y: area.y + area.height / 2 } };
          },
          async importImage(file) {
            const id = layerId();
            if (id === undefined) return 'dropped';
            // Loading takes a while, so the image is for the layer and the background (of the
            // lesson or of a single page) of the moment of choosing.
            const layer = context.document.layer<BackgroundData>(id);
            const { data } = layer;
            const shownPage = context.document.page()?.id;
            const ownPage = hasOwnBackground(data, shownPage) ? shownPage : undefined;
            // Another lesson can have a layer with the same identifier, but not the same data.
            const gone = () =>
              !context.document
                .layers()
                .some((item) => item.id === id && item.pluginId === context.pluginId) ||
              context.document.layer<BackgroundData>(id).data !== data;
            const bytes = new Uint8Array(await file.arrayBuffer());
            if (gone()) return 'dropped';
            const type = imageType(bytes);
            if (!type) return 'unreadable';
            const asset = store.add(bytes, type);
            const picture = await images?.load(asset);
            // Checked first: the image of a closed lesson cannot be loaded, but the file is good.
            if (gone()) return 'dropped';
            if (!picture) return 'unreadable';
            // The page is gone or looks like the lesson again: no other background takes the image.
            if (ownPage !== undefined && !hasOwnBackground(data, ownPage)) return 'dropped';
            const image = { asset, ...naturalSize(picture) };
            const command = changeBackground(data, ownPage, {
              kind: 'image',
              image,
              ...areaChange(),
            });
            let applied = false;
            layer.execute({
              ...command,
              ...(ownPage === undefined ? {} : { page: ownPage }),
              apply(target) {
                applied = true;
                command.apply(target);
              },
            });
            // WAR-03: a command is ignored on a locked (or hidden) layer.
            return applied ? 'done' : 'blocked';
          },
        }),
    });
  },

  mountLayer(layer) {
    mounted.set(layer.id, layer);
    const surface = document.createElement('div');
    surface.className = 'background-surface';
    surface.style.cssText = 'position:absolute;inset:0;';
    const canvas = document.createElement('canvas');
    canvas.className = 'background-canvas';
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    surface.append(canvas);
    layer.container.append(surface);
    const context = canvas.getContext('2d');
    let present = true;

    const render = () => {
      const background = backgroundOf(layer.data, layer.page?.id);
      surface.dataset['kind'] = background.kind;
      const ratio = globalThis.devicePixelRatio || 1;
      const { clientWidth: width, clientHeight: height } = layer.container;
      const [pixelWidth, pixelHeight] = [Math.round(width * ratio), Math.round(height * ratio)];
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      const asset = pictureOf(background);
      const picture = asset === undefined ? undefined : images?.get(asset);
      if (asset !== undefined && !picture) {
        void images?.load(asset).then((loaded) => {
          if (loaded && present) render();
        });
      }
      if (!context) return;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, pixelWidth, pixelHeight);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const { page } = layer;
      const camera = layer.camera.state;
      paintBackground({ context, camera, width, height, ratio, page }, background, picture);
    };
    return {
      render,
      unmount() {
        present = false;
        if (mounted.get(layer.id) === layer) mounted.delete(layer.id);
        surface.remove();
      },
    };
  },
});
