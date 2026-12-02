<script lang="ts">
  import { t } from "$lib/i18n";
  import type { HumanEntity } from "$lib/rcrs/types";
  import { EntityURN } from "$lib/rcrs/urns";
  import {
    civilianStage,
    civilianStories,
    currentStep,
    entities,
  } from "$lib/stores/simulation";

  // 市民を段階ごとに数える（段階の判定は、地図・帯と同じ civilianStage）
  const counts = $derived.by(() => {
    let total = 0;
    let waiting = 0; // 搬送待ち
    let carried = 0; // 搬送された（避難所にいて、救急隊に運ばれたことがある）
    let selfEvac = 0; // 自力で避難した（避難所にいて、運ばれたことがない）
    let dead = 0; // 死
    for (const e of $entities.values()) {
      if (e.urn !== EntityURN.CIVILIAN) continue;
      total++;
      const stage = civilianStage(e as HumanEntity, $entities, $currentStep);
      if (stage === "waiting") {
        waiting++;
      } else if (stage === "dead") {
        dead++;
      } else if (stage === "refuge") {
        const carriedAt = $civilianStories.get(e.id)?.carried;
        if (carriedAt !== undefined && carriedAt <= $currentStep) carried++;
        else selfEvac++;
      }
    }
    return { total, waiting, carried, selfEvac, dead };
  });
</script>

{#if counts.total > 0}
  <div class="panel">
    <div class="head">
      <span class="title">{$t("result.title")}</span>
      <span class="total">{$t("result.total")} {counts.total}</span>
    </div>
    <div class="cells">
      <div class="cell">
        <span class="num">{counts.waiting}</span>
        <span class="label">{$t("result.waiting")}</span>
      </div>
      <div class="cell">
        <span class="num">{counts.carried}</span>
        <span class="label">{$t("result.carried")}</span>
      </div>
      <div class="cell">
        <span class="num">{counts.selfEvac}</span>
        <span class="label">{$t("result.selfEvac")}</span>
      </div>
      <div class="cell">
        <span class="num">{counts.dead}</span>
        <span class="label">{$t("result.dead")}</span>
      </div>
    </div>
  </div>
{/if}

<style>
  .panel {
    position: absolute;
    top: 12px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 6px 14px;
    background: var(--panel-bg);
    border: 1px solid var(--panel-border);
    border-radius: 6px;
    color: var(--text);
    backdrop-filter: blur(6px);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
    z-index: 10;
  }

  .head {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    font-size: 10px;
    line-height: 12px;
  }

  .title {
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--accent);
  }

  .total {
    opacity: 0.7;
  }

  .cells {
    display: flex;
    gap: 18px;
  }

  .cell {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .num {
    font-size: 18px;
    font-weight: 700;
    line-height: 22px;
  }

  .label {
    font-size: 10px;
    opacity: 0.8;
  }
</style>