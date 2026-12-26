<script lang="ts">
  import type { Board } from '../lib/core/board';
  import { PAGE_SIZES, type PageFormat } from '../lib/core/document';
  import { Thumbnails } from '../lib/core/thumbnails';
  import { t } from '../lib/i18n/i18n.svelte';

  interface Props {
    board: Board;
  }

  /** Width of a thumbnail in pixels; tall pages get a narrower one. */
  const WIDTH: Record<PageFormat, number> = { '16:9': 116, 'a4-landscape': 116, 'a4-portrait': 84 };

  const { board }: Props = $props();
  let format: PageFormat | undefined = $state();
  let pages: readonly string[] = $state([]);
  let current: string | undefined = $state();
  let thumbnails: Thumbnails | undefined = $state.raw();

  $effect(() => {
    const update = () => {
      format = board.pages.format;
      pages = [...board.pages.ids];
      current = board.pages.currentId;
    };
    update();
    return board.document.changed.subscribe(update);
  });

  $effect(() => {
    const painter = new Thumbnails(board);
    thumbnails = painter;
    return () => painter.destroy();
  });

  const index = $derived(current === undefined ? -1 : pages.indexOf(current));

  /** Keeps the picture of the page up to date (D16). */
  function thumbnail(canvas: HTMLCanvasElement, id: string, painter: Thumbnails | undefined) {
    return painter?.show(id, canvas);
  }

  /** The page shown now stays visible in the list. */
  function follow(element: HTMLElement, shown: boolean) {
    if (shown) element.scrollIntoView({ block: 'nearest' });
  }

  function move(step: number) {
    if (current !== undefined) board.pages.move(current, index + step);
  }

  const actions = $derived([
    {
      id: 'add',
      icon: 'M12 5v14M5 12h14',
      disabled: false,
      run: () => board.pages.add(),
    },
    {
      id: 'duplicate',
      icon: 'M9 9h11v11H9zM15 9V4H4v11h5',
      disabled: false,
      run: () => board.pages.duplicate(),
    },
    {
      id: 'remove',
      icon: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
      disabled: pages.length < 2,
      run: () => board.pages.remove(),
    },
    {
      id: 'moveUp',
      icon: 'm6 15 6-6 6 6',
      disabled: index <= 0,
      run: () => move(-1),
    },
    {
      id: 'moveDown',
      icon: 'm6 9 6 6 6-6',
      disabled: index >= pages.length - 1,
      run: () => move(1),
    },
  ]);
</script>

{#if format}
  {@const size = PAGE_SIZES[format]}
  {@const width = WIDTH[format]}
  {@const height = Math.round((width * size.height) / size.width)}
  {@const density = Math.max(1, globalThis.devicePixelRatio || 1)}
  <aside class="pages" aria-label={t('pages.title')} data-testid="pages">
    <div class="line">
      <button
        type="button"
        data-testid="page-previous"
        disabled={index <= 0}
        aria-label={t('pages.previous')}
        title={t('pages.previousHint')}
        onclick={() => board.pages.previous()}
      >
        <svg viewBox="0 0 24 24" aria-hidden={true}><path d="m15 6-6 6 6 6" /></svg>
      </button>
      <span class="position" data-testid="page-position">
        {t('pages.position', { current: index + 1, total: pages.length })}
      </span>
      <button
        type="button"
        data-testid="page-next"
        disabled={index >= pages.length - 1}
        aria-label={t('pages.next')}
        title={t('pages.nextHint')}
        onclick={() => board.pages.next()}
      >
        <svg viewBox="0 0 24 24" aria-hidden={true}><path d="m9 6 6 6-6 6" /></svg>
      </button>
    </div>
    <ol>
      {#each pages as id, position (id)}
        <li>
          <button
            type="button"
            class="page"
            class:current={id === current}
            data-testid="page-thumbnail"
            data-page-id={id}
            aria-label={t('pages.show', { number: position + 1 })}
            aria-current={id === current ? 'page' : undefined}
            onclick={() => board.pages.show(id)}
            {@attach (element) => follow(element, id === current)}
          >
            <span class="number">{position + 1}</span>
            <canvas
              width={Math.round(width * density)}
              height={Math.round(height * density)}
              style:width={`${width}px`}
              style:height={`${height}px`}
              {@attach (canvas) => thumbnail(canvas, id, thumbnails)}
            ></canvas>
          </button>
        </li>
      {/each}
    </ol>
    <div class="line actions">
      {#each actions as action (action.id)}
        <button
          type="button"
          data-testid={`page-${action.id}`}
          disabled={action.disabled}
          aria-label={t(`pages.${action.id}`)}
          title={t(`pages.${action.id}`)}
          onclick={action.run}
        >
          <svg viewBox="0 0 24 24" aria-hidden={true}><path d={action.icon} /></svg>
        </button>
      {/each}
    </div>
  </aside>
{/if}

<style>
  .pages {
    display: flex;
    flex-direction: column;
    flex: none;
    width: 160px;
    min-height: 0;
    background: var(--color-surface);
    border-right: 1px solid var(--color-border);
  }

  .line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px;
  }

  .position {
    font-size: 13px;
  }

  ol {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 6px;
    min-height: 0;
    margin: 0;
    padding: 4px;
    overflow-y: auto;
    list-style: none;
  }

  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
    font: inherit;
    color: var(--color-text);
    background: none;
    border: 1px solid transparent;
    border-radius: 4px;
    cursor: pointer;
  }

  button:disabled {
    color: var(--color-text-muted);
    opacity: 0.4;
    cursor: default;
  }

  button:focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: 1px;
  }

  .page {
    gap: 4px;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    height: auto;
    padding: 2px;
  }

  .page.current {
    border-color: var(--color-accent);
    box-shadow: inset 0 0 0 1px var(--color-accent);
  }

  .number {
    min-width: 18px;
    font-size: 12px;
    text-align: right;
    color: var(--color-text-muted);
  }

  canvas {
    background: var(--color-board);
    border: 1px solid var(--color-border);
  }

  svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
</style>
