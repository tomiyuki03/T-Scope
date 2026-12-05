<script lang="ts">
  import { base } from "$app/paths";
  import { locale, setLocale, t } from "$lib/i18n";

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
    src="{base}/intro/{$locale === 'en' ? 'intro.en.html' : 'intro.html'}"
    title={$t("drawer.intro")}
    onload={() => frame?.contentWindow?.focus()}
  ></iframe>
  <!-- 説明が全画面なので、言語はここでも切り替えられるようにする -->
  <button class="lang" onclick={() => setLocale($locale === "en" ? "ja" : "en")}>
    {$locale === "en" ? "日本語" : "English"}
  </button>
  <button class="close" aria-label={$t("common.close")} onclick={onclose}>×</button>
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

  .lang {
    position: absolute;
    top: 12px;
    right: 52px;
    height: 32px;
    padding: 0 14px;
    border-radius: 16px;
    border: 1px solid var(--panel-border);
    background: var(--panel-bg);
    color: var(--text);
    font-size: 14px;
    cursor: pointer;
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