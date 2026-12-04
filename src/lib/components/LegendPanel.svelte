<script lang="ts">
  import waitUrl from "$lib/assets/icons/wait-stretcher.png";
  import { viewFeatures } from "$lib/stores/simulation/state";
  import { theme } from "$lib/theme";


  // 左端からの位置（左の引き出しが開いているときは、押し出す）
  let { left = 40 }: { left?: number } = $props();

  let open = $state(true);

  // 色は SimMap.svelte と同じ値（変えるときは、両方を直す）
  const C = $derived({
    civilian: "rgb(60,200,80)",
    dead: "rgb(10,10,10)",
    ring: "rgb(30,150,70)",
    fire: "rgb(220,30,30)",
    rescue: "rgb(255,140,0)",
    ambulance: "rgb(240,240,240)",
    carry: "rgb(255,200,60)",
    police: $theme === "dark" ? "rgb(60,140,255)" : "rgb(30,90,220)",
    clear: "rgb(255,80,200)",
    refuge: "rgb(20,140,60)",
    buried: "rgb(125,60,170)",
    blockade: $theme === "dark" ? "rgb(200,160,40)" : "rgb(10,10,10)",
  });
</script>

<div class="panel" style="left:{left}px">
  <button class="head" onclick={() => (open = !open)}>
    <span class="title">凡例</span>
    <span class="arrow">{open ? "▾" : "▸"}</span>
  </button>
  {#if open}
    <div class="cols">
      <div class="col">
        <div class="sub">市民</div>
        {#if $viewFeatures.burial}
          <div class="row"><i class="dot" style="background:{C.civilian}"></i>生きている</div>
          <div class="row"><i class="dot" style="background:{C.dead}"></i>亡くなった</div>
          <div class="row">
            <i class="ring" style="border-color:{C.ring}"><i class="dot in" style="background:{C.civilian}"></i></i>
            輪：体力（短いほど少ない）
          </div>
        {:else}
          <div class="row">
            <i class="dot" style="background:{C.civilian}"></i><i class="dot" style="background:{C.dead}"></i>
            体力（多い：緑 → 少ない：黒）
          </div>
        {/if}
        {#if $viewFeatures.waiting}
          <div class="row"><img src={waitUrl} alt="" />搬送待ち</div>
        {/if}
      </div>
      <div class="col">
        <div class="sub">救助隊</div>
        <div class="row"><i class="dot" style="background:{C.fire}"></i><i class="dot" style="background:{C.rescue}"></i>消防隊（救助中は橙）</div>
        <div class="row"><i class="dot" style="background:{C.ambulance}"></i><i class="dot" style="background:{C.carry}"></i>救急隊（搬送中は黄）</div>
        <div class="row"><i class="dot" style="background:{C.police}"></i>土木隊</div>
        {#if $viewFeatures.bubble}
          <div class="row">
            <i class="bub dashed" style="border-color:{C.rescue}"></i>向かっている
            <i class="bub" style="border-color:{C.rescue}"></i>作業中
          </div>
        {/if}
      </div>
      <div class="col">
        <div class="sub">町</div>
        <div class="row"><i class="sq" style="background:{C.refuge}"></i>避難所</div>
        {#if $viewFeatures.burial}
          <div class="row"><i class="sq" style="background:{C.buried}"></i>埋まっている人がいる建物</div>
        {/if}
        <div class="row"><i class="sq" style="background:{C.blockade}"></i>瓦礫</div>
        <div class="row"><i class="sq frame" style="border-color:{C.clear}"></i>瓦礫を取り除く範囲</div>
      </div>
    </div>
  {/if}
</div>

<style>
  .panel {
    position: absolute;
    bottom: 12px;
    background: var(--panel-bg);
    border: 1px solid var(--panel-border);
    border-radius: 6px;
    padding: 5px 10px 6px;
    color: var(--text);
    line-height: 1.2;
    backdrop-filter: blur(6px);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
    z-index: 10;
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 0;
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
  }

  .title {
    font-size: 10px;
    line-height: 12px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--accent);
  }

  .arrow {
    font-size: 11px;
  }

  .cols {
    display: flex;
    gap: 18px;
    margin-top: 4px;
  }

  .col {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .sub {
    font-size: 10px;
    font-weight: 600;
    color: var(--accent);
  }

  .row {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    white-space: nowrap;
  }

  .dot {
    display: inline-block;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 1px solid rgba(var(--ink-rgb), 0.3);
    flex-shrink: 0;
  }

  .ring {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 17px;
    height: 17px;
    border: 3px solid;
    border-radius: 50%;
    box-sizing: border-box;
    flex-shrink: 0;
  }

  .dot.in {
    width: 7px;
    height: 7px;
    border: none;
  }

  .row img {
    width: 18px;
    height: 18px;
    object-fit: contain;
    flex-shrink: 0;
  }

  .bub {
    display: inline-block;
    width: 13px;
    height: 13px;
    border: 2px solid;
    border-radius: 3px;
    box-sizing: border-box;
    flex-shrink: 0;
  }

  .bub.dashed {
    border-style: dashed;
  }

  .sq {
    display: inline-block;
    width: 14px;
    height: 11px;
    border-radius: 2px;
    border: 1px solid rgba(var(--ink-rgb), 0.3);
    flex-shrink: 0;
  }

  .sq.frame {
    background: transparent;
    border: 2px solid;
  }
</style>