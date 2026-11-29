<script>
  import { onMount } from 'svelte';
  import { page } from '$app/stores';

  let { data } = $props();

  const FONT_CSS = {
    display: 'var(--font-display)',
    body: 'var(--font-body)',
    mono: 'var(--font-mono)',
  };

  onMount(() => {
    if ($page.url.searchParams.get('autoprint') === '1') {
      setTimeout(() => window.print(), 350);
    }
  });
</script>

<div class="print-toolbar no-print" style="padding: 12px 20px; background: var(--color-paper-2); border-bottom: var(--rule-ink); display: flex; justify-content: space-between; align-items: center;">
  <div>
    <strong style="font-family: var(--font-display); font-size: 1.4rem; text-transform: uppercase;">
      PRINT PREVIEW — {data.project.title}
    </strong>
    <span class="mono-label" style="margin-left: 12px;">
      {data.project.pages.length} HALAMAN A4 (PORTRAIT / LANDSCAPE)
    </span>
  </div>
  <div style="display: flex; gap: 8px;">
    <a href="/" class="btn-mono" style="text-decoration: none;">← Kembali ke Studio</a>
    <button class="btn-accent" type="button" onclick={() => window.print()}>Print / Save as 1 PDF</button>
  </div>
</div>

<div class="print-container">
  {#each data.project.pages as pg}
    {@const dimsW = pg.orientation === 'landscape' ? 1123 : 794}
    {@const dimsH = pg.orientation === 'landscape' ? 794 : 1123}
    <div
      class="print-page {pg.orientation === 'landscape' ? 'is-landscape' : 'is-portrait'}"
      style="background-color: {pg.background_color}; margin: 16px auto; border: 1px solid var(--color-hairline);"
    >
      {#if pg.data.layout_mode === 'grid'}
        <div class="grid-canvas {pg.orientation === 'landscape' ? 'is-landscape' : 'is-portrait'}">
          {#each pg.data.grid.rows as row}
            <div class="grid-row cols-{row.cols}">
              {#each row.cells as cell}
                <div class="grid-cell border-{cell.borderWidth} radius-{cell.borderRadius}">
                  <div class="grid-cell-head">
                    <span class="grid-cell-title">{cell.title}</span>
                    <span class="grid-cell-badge">G{cell.order}</span>
                  </div>
                  <div class="grid-cell-body">
                    <div class="grid-cell-text">{cell.content}</div>
                    {#if cell.imageSrc}
                      <img class="grid-cell-img" src={cell.imageSrc} alt="" />
                    {/if}
                  </div>
                </div>
              {/each}
            </div>
          {/each}
        </div>
      {:else}
        <div class="a4-elements-layer">
          {#each pg.data.elements as el}
            <div
              style="position: absolute; left: {(el.x / dimsW) * 100}%; top: {(el.y / dimsH) * 100}%; width: {(el.width / dimsW) * 100}%; {el.rotation ? `transform: rotate(${el.rotation}deg);` : ''}"
            >
              {#if el.type === 'text'}
                <div
                  class="el-text-wrap"
                  style="font-family: {FONT_CSS[el.font] || FONT_CSS.body}; font-size: {el.fontSize}px; font-weight: {el.font === 'display' ? 800 : el.font === 'mono' ? 600 : 400}; line-height: {el.font === 'display' ? 1.0 : el.font === 'mono' ? 1.45 : 1.5}; text-transform: {el.uppercase ? 'uppercase' : 'none'};"
                >
                  {#if el.ghost}
                    <div class="el-text-ghost">{el.text}</div>
                  {/if}
                  <div class="el-text-main" style="color: {el.color};">{el.text}</div>
                </div>
              {:else if el.type === 'graphic'}
                <img class="el-graphic-img" src={el.src} alt="" />
              {/if}
            </div>
          {/each}
        </div>
      {/if}

      <div class="a4-frame-layer frame-{pg.frame_template_id}"></div>
    </div>
  {/each}
</div>

<style>
  @media print {
    .print-page {
      margin: 0 !important;
      border: none !important;
    }
  }
</style>
