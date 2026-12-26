<script lang="ts">
  import type { Board } from '../lib/core/board';
  import { t } from '../lib/i18n/i18n.svelte';

  interface Props {
    board: Board;
  }

  const { board }: Props = $props();
</script>

<!-- OBS-01 K2: "100 %" and "show all", over the corner of the board. -->
<div class="view">
  <button
    type="button"
    data-testid="view-100"
    title={t('view.resetZoomHint')}
    onclick={() => board.resetZoom()}>{t('view.resetZoom')}</button
  >
  <button
    type="button"
    data-testid="view-all"
    title={t('view.showAllHint')}
    onclick={() => board.showAll()}>{t('view.showAll')}</button
  >
</div>

<style>
  .view {
    position: absolute;
    right: 8px;
    bottom: 8px;
    display: flex;
    gap: 4px;
  }

  button {
    height: 28px;
    padding: 0 8px;
    font: inherit;
    font-size: 13px;
    color: var(--color-text);
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: 4px;
    cursor: pointer;
  }

  button:focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: 1px;
  }
</style>
