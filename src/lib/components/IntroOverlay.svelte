<script lang="ts">
  import { base } from "$app/paths";

  let { onclose }: { onclose: () => void } = $props();

  let frame: HTMLIFrameElement | undefined = $state();

  // 説明のページが「はじめる」で送ってくる合図を受け取る
  function onMessage(event: MessageEvent) {
    if (event.source !== frame?.contentWindow) return;
    if (event.data?.type === "intro:close") onclose();
  }
</script>

<svelte:window onmessage={onMessage} />

<div class="overlay">
  <iframe
    bind:this={frame}
    src="{base}/intro/intro.html"
    title="説明"
    onload={() => frame?.contentWindow?.focus()}
  ></iframe>
  <button class="close" aria-label="閉じる" onclick={onclose}>×</button>
</div>

<style>
  .overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    background: #aab1bd;
  }

  iframe {
    width: 100%;
    height: 100%;
    border: none;
  }

  .close {
    position: absolute;
    top: 12px;
    right: 12px;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 1px solid var(--panel-border);
    background: var(--panel-bg);
    color: var(--text);
    font-size: 18px;
    line-height: 1;
    cursor: pointer;
  }
</style>