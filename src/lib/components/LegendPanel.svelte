<script lang="ts">
  import { t } from "$lib/i18n";
  import waitUrl from "$lib/assets/icons/wait-stretcher.png";
  import fireApproachUrl from "$lib/assets/icons/fire-approach.png";
  import fireDigUrl from "$lib/assets/icons/fire-dig.png";
  import ambApproachUrl from "$lib/assets/icons/amb-approach.png";
  import ambCarryUrl from "$lib/assets/icons/amb-carry.png";
  import policeClearUrl from "$lib/assets/icons/police-clear.png";
  import { viewFeatures } from "$lib/stores/simulation/state";
  import { theme } from "$lib/theme";

  // 左端からの位置（左の引き出しが開いているときは、押し出す）
  let { left = 40 }: { left?: number } = $props();

  // 複数ログの左右の画面では、狭いので、たたんで始める
  let open = $state(!(typeof window !== "undefined" && new URLSearchParams(window.location.search).has("embed")));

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

  // 吹き出し：地図に出るものと、同じ絵・同じ枠の色。1行に「向かう」と「作業中」を並べる
  const BUBBLES = $derived([
    { text: $t("legend.rescue"), items: [{ img: fireApproachUrl, color: C.rescue, dashed: true }, { img: fireDigUrl, color: C.rescue, dashed: false }] },
    { text: $t("legend.carry"), items: [{ img: ambApproachUrl, color: C.carry, dashed: true }, { img: ambCarryUrl, color: C.carry, dashed: false }] },
    { text: $t("legend.clear"), items: [{ img: policeClearUrl, color: C.clear, dashed: false }] },
  ]);
</script>

<div class="panel" style="left:{left}px">
  <button class="head" onclick={() => (open = !open)}>
    <span class="title">{$t("legend.title")}</span>
    <span class="arrow">{open ? "▾" : "▸"}</span>
  </button>
  {#if open}
    <div class="cols">
      <div class="col">
        <div class="sub">{$t("legend.people")}</div>
        {#if $viewFeatures.burial}
          <div class="row"><span class="mark"><i class="dot" style="background:{C.civilian}"></i></span>{$t("legend.alive")}</div>
          <div class="row">
            <span class="mark"><i class="ring" style="border-color:{C.ring}"><i class="dot in" style="background:{C.civilian}"></i></i></span>
            {$t("legend.ring")}
          </div>
          <div class="row"><span class="mark"><i class="dot" style="background:{C.dead}"></i></span>{$t("legend.deadPerson")}</div>
        {:else}
          <div class="row">
            <span class="mark"><i class="dot" style="background:{C.civilian}"></i><i class="dot" style="background:{C.dead}"></i></span>
            {$t("legend.health")}
          </div>
        {/if}
        {#if $viewFeatures.waiting}
          <div class="row"><span class="mark"><img src={waitUrl} alt="" /></span>{$t("legend.waiting")}</div>
        {/if}
      </div>

      <div class="col">
        <div class="sub">{$t("legend.teams")}</div>
        <div class="row"><span class="mark"><i class="dot" style="background:{C.fire}"></i><i class="dot" style="background:{C.rescue}"></i></span>{$t("legend.fire")}</div>
        <div class="row"><span class="mark"><i class="dot" style="background:{C.ambulance}"></i><i class="dot" style="background:{C.carry}"></i></span>{$t("legend.ambulance")}</div>
        <div class="row"><span class="mark"><i class="dot" style="background:{C.police}"></i></span>{$t("legend.police")}</div>
      </div>

      {#if $viewFeatures.bubble}
        <div class="col">
          <div class="sub">{$t("legend.bubbles")}</div>
          {#each BUBBLES as b (b.text)}
            <div class="row">
              <span class="mark wide">
                {#each b.items as i (i.img)}
                  <span class="box" class:dashed={i.dashed} style="border-color:{i.color}"><img src={i.img} alt="" /></span>
                {/each}
              </span>
              {b.text}
            </div>
          {/each}
        </div>
      {/if}

      <div class="col">
        <div class="sub">{$t("legend.town")}</div>
        <div class="row">
          <span class="mark">
            {#if $viewFeatures.refugeMark}
              <svg class="house" viewBox="0 0 64 64">
                <rect x="4" y="4" width="56" height="56" rx="12" fill="rgb(0,140,70)" stroke="white" stroke-width="5" />
                <path d="M32 14 51 31H45V49H19V31H13Z" fill="white" />
                <rect x="28" y="37" width="8" height="12" fill="rgb(0,140,70)" />
              </svg>
            {:else}
              <i class="sq" style="background:{C.refuge}"></i>
            {/if}
          </span>
          {$t("legend.refuge")}
        </div>
        {#if $viewFeatures.burial}
          <div class="row"><span class="mark"><i class="sq" style="background:{C.buried}"></i></span>{$t("legend.buried")}</div>
        {/if}
        <div class="row"><span class="mark"><i class="sq" style="background:{C.blockade}"></i></span>{$t("legend.debris")}</div>
        <div class="row"><span class="mark"><i class="sq frame" style="border-color:{C.clear}"></i></span>{$t("legend.clearArea")}</div>
      </div>
    </div>
  {/if}
</div>

<style>
  .panel {
    position: absolute;
    bottom: 10px;
    background: var(--panel-bg);
    border: 1px solid var(--panel-border);
    border-radius: 6px;
    padding: 4px 10px 6px;
    color: var(--text);
    line-height: 1.2;
    backdrop-filter: blur(6px);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
    z-index: 10;
  }

  /* 英語は等幅の字だと横に長くなり、右の帯に重なるので、凡例だけ幅の狭い字にする */
  .panel:lang(en) {
    font-family: system-ui, sans-serif;
  }

  .panel:lang(en) .cols {
    gap: 10px;
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    padding: 0;
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
  }

  .title {
    font-size: 12px;
    font-weight: 700;
    color: var(--accent);
  }

  .arrow {
    font-size: 12px;
  }

  .cols {
    display: flex;
    gap: 14px;
    margin-top: 2px;
  }

  .col {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .sub {
    font-size: 11px;
    font-weight: 700;
    color: var(--accent);
  }

  .row {
    display: flex;
    align-items: center;
    gap: 5px;
    min-height: 23px;
    font-size: 13px;
    white-space: nowrap;
  }

  /* 絵や色を置く場所。幅をそろえて、文字の頭をそろえる */
  .mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
    width: 24px;
    flex-shrink: 0;
  }

  .mark.wide {
    width: 46px;
    justify-content: flex-start;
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
    width: 19px;
    height: 19px;
    border: 3px solid;
    border-radius: 50%;
    box-sizing: border-box;
  }

  .dot.in {
    width: 7px;
    height: 7px;
    border: none;
  }

  .mark > img {
    width: 22px;
    height: 22px;
    object-fit: contain;
  }

  .box {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    background: #fff;
    border: 2px solid;
    border-radius: 5px;
    box-sizing: border-box;
  }

  .box.dashed {
    border-style: dashed;
  }

  .box img {
    width: 18px;
    height: 18px;
    object-fit: contain;
  }

  .sq {
    display: inline-block;
    width: 15px;
    height: 11px;
    border-radius: 2px;
    border: 1px solid rgba(var(--ink-rgb), 0.3);
  }

  .house {
    width: 21px;
    height: 21px;
  }

  .sq.frame {
    background: transparent;
    border: 2px solid;
  }
</style>
