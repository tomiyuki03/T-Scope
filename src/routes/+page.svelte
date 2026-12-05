<script lang="ts">
  import ChannelFilterPanel from "$lib/components/ChannelFilterPanel.svelte";
  import CivilianStatusPanel from "$lib/components/CivilianStatusPanel.svelte";
  import ControlPanel from "$lib/components/ControlPanel.svelte";
  import IdleAgentsPanel from "$lib/components/IdleAgentsPanel.svelte";
  import InfoPanel from "$lib/components/InfoPanel.svelte";
  import CivilianFlowBar from "$lib/components/CivilianFlowBar.svelte";
  import LayerFilterPanel from "$lib/components/LayerFilterPanel.svelte";
  import RelatedAgents from "$lib/components/RelatedAgents.svelte";
  import LegendPanel from "$lib/components/LegendPanel.svelte";
  import ResultPanel from "$lib/components/ResultPanel.svelte";
  import IntroOverlay from "$lib/components/IntroOverlay.svelte";
  import ScorePanel from "$lib/components/ScorePanel.svelte";
  import SimMap from "$lib/components/SimMap.svelte";
  import TeamNamePanel from "$lib/components/TeamNamePanel.svelte";
  import TimelinePanel from "$lib/components/TimelinePanel.svelte";
  import { selectedEntity } from "$lib/stores/simulation";
  import { EntityURN, isAgent } from "$lib/rcrs/urns";
  import { t } from "$lib/i18n";
  import {
    downloadProgress,
    downloadSize,
    entities,
    extractProgress,
    loading,
    loadUrl,
    mapViewport,
    maxStep,
    multiLogMode,
    multiLogSync,
    parseProgress,
    perceptionViewMode,
    remoteViewportCommand,
    seekToStep,
    selectedId,
    setStepRoute,
    seekToStepLocal,
    setSelectRoute,
    viewFeatures,
    visiblePanels,
    setAllViewFeatures,
  } from "$lib/stores/simulation";
  import { base } from "$app/paths";
  import { onMount } from "svelte";
  import { get } from "svelte/store";

  function fmtBytes(b: number): string {
    if (b >= 1024 * 1024 * 1024) return `${(b / (1024 * 1024 * 1024)).toFixed(1)} GB`;
    if (b >= 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(1)} MB`;
    if (b >= 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${b} B`;
  }

  //let timelineOpen = $state(false);
  let activeDrawer: "timeline" | "layers" | null = $state(null);
  let screenshotMode = $state(false);
  let dataLoaded = $state(false);
  let showIntro = $state(false);
  let embedded = $state(false);
  let receivingViewportSync = false;
  let iframe1: HTMLIFrameElement ;
  let iframe2: HTMLIFrameElement ;

    // URL に view=original があれば、後から足した表示を、最初から全部オフにする（元の SimScope の表示）
  if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("view") === "original") {
    setAllViewFeatures(false);
  }

  onMount(async () => {
    const params = new URLSearchParams(window.location.search);
    screenshotMode = params.has("screenshot");
    const autoUrl = params.get("autoload");
    const autoStep = params.get("step");
    const isEmbedded = new URLSearchParams(window.location.search).has("embed");
    embedded = isEmbedded;

    if (autoUrl) {
      const result = await loadUrl(autoUrl);
      if (result === "ok" && autoStep !== null) {
        seekToStep(parseInt(autoStep, 10));
      }
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          dataLoaded = true;
        }),
      );
    }

    // CLI スナップショット用
    (window as unknown as Record<string, unknown>).__simscope_seekTo = (step: number) => seekToStep(step);
    (window as unknown as Record<string, unknown>).__simscope_maxStep = () => get(maxStep);

    // 親フレーム側
    window.addEventListener("message", (event) => {
      if (event.data?.type === "tscope:toggleSync"){
        multiLogSync.update((v) => !v);
        const newValue = get(multiLogSync);
        iframe1?.contentWindow?.postMessage({ type: "tscope:setSync", sync: newValue }, "*");
        iframe2?.contentWindow?.postMessage({ type: "tscope:setSync", sync: newValue }, "*");
      }

      if (event.data?.type === "tscope:viewport" && get(multiLogSync)) {
        if (event.source === iframe1?.contentWindow) {
          iframe2?.contentWindow?.postMessage({ type: "tscope:setViewport", cx: event.data.cx, cy: event.data.cy, zoom: event.data.zoom }, "*");
        } else if (event.source === iframe2?.contentWindow) {
          iframe1?.contentWindow?.postMessage({ type: "tscope:setViewport", cx: event.data.cx, cy: event.data.cy, zoom: event.data.zoom }, "*");
        }
      }

    });

    (window as unknown as Record<string, unknown>).__tscopeSeek = (step: number): boolean => {
      if (!get(multiLogSync)) return false;
      for (const f of [iframe1, iframe2]) {
        const w = f?.contentWindow as unknown as Record<string, unknown> | undefined;
        (w?.__tscopeSeekLocal as ((step: number) => void) | undefined)?.(step);
      }
      return true;
    };

    (window as unknown as Record<string, unknown>).__tscopeSelect = (id: number | null): boolean => {
      if (!get(multiLogSync)) return false;
      for (const f of [iframe1, iframe2]) {
        const w = f?.contentWindow as unknown as Record<string, unknown> | undefined;
        (w?.__tscopeSelectLocal as ((id: number | null) => void) | undefined)?.(id);
      }
      return true;
    };

    if (!isEmbedded) return;

    //子フレーム側

    (window as unknown as Record<string, unknown>).__tscopeSeekLocal = (step: number) => seekToStepLocal(step);
    setStepRoute((step) => {
      const parent = window.parent as unknown as Record<string, unknown>;
      const syncSeek = parent.__tscopeSeek as ((step: number) => boolean) | undefined;
      return syncSeek ? syncSeek(step) : false;
    });

    (window as unknown as Record<string, unknown>).__tscopeSelectLocal = (id: number | null) => {
      if (id !== null && !get(entities).has(id)) return;
      selectedId.setLocal(id);
    };

    setSelectRoute((id) => {
      const parent = window.parent as unknown as Record<string, unknown>;
      const syncSelect = parent.__tscopeSelect as ((id: number | null) => boolean) | undefined;
      return syncSelect ? syncSelect(id) : false;
    });

    mapViewport.subscribe((vp)=> {
      if (!vp || receivingViewportSync) return;
      window.parent.postMessage({ type: "tscope:viewport", cx: vp.cx, cy: vp.cy, zoom: vp.zoom }, "*");
    });


    window.addEventListener("message", (event) => {
      if (event.data?.type === "tscope:setSync") {
        multiLogSync.set(event.data.sync);
      }
      else if (event.data?.type === "tscope:setViewport") {
        receivingViewportSync = true;
        remoteViewportCommand.set({ cx: event.data.cx, cy: event.data.cy, zoom: event.data.zoom });
        receivingViewportSync = false;
      }
    });
  });

  // ログの読み込みが終わるたびに、説明を出す（複数ログの左右の画面と、スクリーンショットでは出さない）
  let wasLoading = false;
  $effect(() => {
    const isLoading = $loading;
    if (wasLoading && !isLoading && $maxStep > 0 && !embedded && !screenshotMode && $viewFeatures.intro) {
      showIntro = true;
    }
    wasLoading = isLoading;
  });

  const TIMELINE_WIDTH = 300;
  const PANEL_GAP = 12;
  const leftOffset = $derived(activeDrawer !== null ? TIMELINE_WIDTH + PANEL_GAP : 0);
</script>

<div class="app" data-loaded={dataLoaded ? "true" : undefined}>
  {#if !$multiLogMode}
  <!-- Tomi エージェント選択時以外は一画面に -->
    {#if $selectedId !== null && isAgent($selectedEntity.urn)}
      <div style="display: flex; width: 100%; height: 100%;">
        <div style="flex: 1; height: 100%; position: relative;">
          <SimMap suppressHighlight={true} />
        </div>
        <div style="flex: 1; height: 100%; position: relative;">
          <SimMap alwaysFollow={true} />
            {#if !screenshotMode}
              {#if $viewFeatures.flowBar}<CivilianFlowBar />{/if}
              {#if $viewFeatures.related}<RelatedAgents />{/if}
            {/if}
        </div>
      </div>
    {:else}
      <SimMap />
    {/if}

    <!-- Tomi タイムラインと表示設定 -->
    {#if !screenshotMode}
      <!-- Sliding timeline panel -->
      <div
        class="timeline-drawer"
        class:open={activeDrawer !== null}
      >
      {#if activeDrawer === "timeline"}
        <TimelinePanel />
      {:else if activeDrawer === "layers"}
        <LayerFilterPanel />
      {/if}
      </div>

      <!-- Toggle tab -->
      <button
        class="timeline-toggle"
        class:open={activeDrawer === "timeline"}
        style="left:{activeDrawer !==null ? TIMELINE_WIDTH : 0}px; top: 50%;"
        onclick={() => (activeDrawer = activeDrawer === "timeline" ? null :"timeline")}
      >
        {$t("drawer.timeline")}
      </button>

      <button
        class="timeline-toggle"
        class:open={activeDrawer === "layers"}
        style="left:{activeDrawer !==null ? TIMELINE_WIDTH : 0}px; top: calc(50% + 80px);"
        onclick={() => (activeDrawer = activeDrawer === "layers" ? null :"layers")}
      >
        {$t("drawer.display")}
      </button>

      {#if $viewFeatures.intro}
        <button
          class="timeline-toggle"
          style="left:{activeDrawer !==null ? TIMELINE_WIDTH : 0}px; top: calc(50% + 160px);"
          onclick={() => (showIntro = true)}
        >
          {$t("drawer.intro")}
        </button>
      {/if}

      <div class="left-col" style="left:{leftOffset + PANEL_GAP}px">
        <ControlPanel />
        <TeamNamePanel />
        <ScorePanel />
        {#if $visiblePanels.channel}<ChannelFilterPanel />{/if}
      </div>
      {#if $visiblePanels.idleAgents}<IdleAgentsPanel leftOffset={leftOffset + PANEL_GAP} />{/if}
      <InfoPanel />
      {#if $visiblePanels.civilianStatus}<CivilianStatusPanel />{/if}
      {#if $viewFeatures.result}<ResultPanel />{/if}
      {#if $viewFeatures.legend}<LegendPanel left={leftOffset + 40} />{/if}
    {/if}

    {#if $loading}
      <div class="loading-overlay">
        <div class="loading-box">
          <div class="spinner"></div>
          {#if $downloadProgress !== null}
            <div class="progress-wrap">
              {#if $downloadProgress < 0}
                <div class="progress-bar indeterminate"></div>
              {:else}
                <div
                  class="progress-bar"
                  style="width:{$downloadProgress * 100}%"
                ></div>
              {/if}
            </div>
            <span>
              {#if $downloadProgress < 0}
                {$t("loading.downloading")}{$downloadSize !== null ? ` (${fmtBytes($downloadSize)})` : ""}
              {:else}
                {$t("loading.downloading")} {Math.round($downloadProgress * 100)}%{$downloadSize !== null ? ` / ${fmtBytes($downloadSize)}` : ""}
              {/if}
            </span>
          {:else if $extractProgress !== null}
            <div class="progress-wrap">
              <div class="progress-bar" style="width:{$extractProgress}%"></div>
            </div>
            <span>{$t("loading.extracting")} {$extractProgress}%</span>
          {:else if $parseProgress !== null}
            <div class="progress-wrap">
              <div
                class="progress-bar"
                style="width:{$parseProgress * 100}%"
              ></div>
            </div>
            <span>{$t("loading.parsing")} {Math.round($parseProgress * 100)}%</span>
          {:else}
            <span>{$t("loading.loading")}</span>
          {/if}
        </div>
      </div>
    {/if}
  {:else}
  <!-- 複数ログモード -->
    <div style="display: flex; width: 100%; height: 100%;">
      <iframe bind:this={iframe1} src="{base}/?embed=1&primary=1" style="flex: 1; height: 100%; border: none;" title="log1"></iframe>
      <iframe bind:this={iframe2} src="{base}/?embed=1" style="flex: 1; height: 100%; border: none;" title="log2"></iframe>
    </div>
  {/if}
  {#if showIntro}
    <IntroOverlay onclose={() => (showIntro = false)} />
  {/if}
</div>

<style>
  .app {
    position: fixed;
    inset: 0;
    background: var(--map-bg);
  }

  .timeline-drawer {
    position: absolute;
    top: 0;
    left: 0;
    width: 300px;
    height: 100%;
    background: var(--panel-bg);
    border-right: 1px solid rgba(var(--accent-rgb),0.18);
    backdrop-filter: blur(8px);
    box-shadow: 4px 0 24px rgba(0, 0, 0, 0.4);
    z-index: 20;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
    overflow: hidden;
  }

  .timeline-drawer.open {
    transform: translateX(0);
  }

  .timeline-toggle {
    position: absolute;
    transform: translateY(-50%);
    z-index: 21;
    min-width: 20px;
    height: auto;
    min-height: 32px;
    background: var(--panel-bg);
    border:1px solid var(--panel-border);
    border-left: none;
    border-radius: 0 6px 6px 0;
    color: var(--accent);
    font-size: 12px;
    line-height: 1.2;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 6px 10px;
    transition:
      left 0.25s ease,
      background 0.12s,
      box-shadow 0.12s;
    box-shadow: 2px 0 10px rgba(0, 0, 0, 0.25);
    writing-mode: vertical-rl;
  }

  .timeline-toggle:hover {
    background: rgba(var(--accent-rgb), 0.55);
    color: var(--accent);
    box-shadow: 2px 0 8px rgba(0, 0, 0, 0.25);
  }

  .left-col {
    position: absolute;
    top: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    z-index: 10;
    transition: left 0.25s ease;
  }

  .loading-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(4px);
  }

  .loading-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    color: var(--accent);
    font-size: 14px;
    line-height: 17px;
    font-family: monospace;
    min-width: 200px;
  }

  .progress-wrap {
    width: 100%;
    height: 4px;
    background: rgba(var(--accent-rgb),0.15);
    border-radius: 2px;
    overflow: hidden;
  }

  .progress-bar {
    height: 100%;
    background: var(--accent);
    border-radius: 2px;
  }

  .progress-bar.indeterminate {
    width: 40%;
    animation: slide 1.2s ease-in-out infinite;
  }

  @keyframes slide {
    0% {
      transform: translateX(-150%);
    }
    100% {
      transform: translateX(350%);
    }
  }

  .spinner {
    width: 40px;
    height: 40px;
    border: 3px solid rgba(var(--accent-rgb),0.2);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
