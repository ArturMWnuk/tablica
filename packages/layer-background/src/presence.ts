// Recognising a layer after a wait (TLO-08): the user can open another lesson in the meantime.
import type { PluginContext } from '@tablica/plugin-api';
import type { BackgroundData } from './model';

/**
 * Tells whether the lesson still has the layer whose data are `data`. The identifier is not enough:
 * another lesson can have a layer with the same one, but not the same data.
 */
export function layerPresent(
  { document, pluginId }: Pick<PluginContext, 'document' | 'pluginId'>,
  id: string,
  data: Readonly<BackgroundData>,
): boolean {
  const known = document.layers().some((item) => item.id === id && item.pluginId === pluginId);
  return known && document.layer<BackgroundData>(id).data === data;
}
