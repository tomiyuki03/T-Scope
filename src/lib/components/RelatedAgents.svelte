<script lang="ts">
  import { t } from "$lib/i18n";
  import { EntityURN } from "$lib/rcrs/urns";
  import {
    activityEpisodes,
    currentStep,
    entities,
    seekToStep,
    selectedEntity,
    selectedId,
    type ActivityEpisode,
  } from "$lib/stores/simulation";

  // 選んでいるものと「同じ対象」を扱う、別の隊の活動を集める
  const related = $derived.by(() => {
    const e = $selectedEntity;
    if (!e) return null;
    const step = $currentStep;

    // 対象：市民を選んでいれば、その市民。隊なら、いまの活動（作業中を優先）の対象
    let target: number | undefined;
    if (e.urn === EntityURN.CIVILIAN) {
      target = e.id;
    } else {
      const mine = $activityEpisodes.filter(
        (ep) => ep.agentId === e.id && step >= ep.approachStart && step <= ep.end,
      );
      target = (mine.find((ep) => step >= ep.taskStart) ?? mine[0])?.targetId;
    }
    if (target === undefined) return null;

    const others = $activityEpisodes
      .filter((ep) => ep.targetId === target && ep.agentId !== e.id)
      .sort((a, b) => a.taskStart - b.taskStart);
    if (others.length === 0 && target === e.id) return null; // 市民を選んでいて、関わった隊がいない
    return { target, showTarget: target !== e.id, others };
  });

  function urnName(id: number): string {
    switch ($entities.get(id)?.urn) {
      case EntityURN.CIVILIAN: return $t("entity.civilian");
      case EntityURN.FIRE_BRIGADE: return $t("entity.fireBrigade");
      case EntityURN.AMBULANCE_TEAM: return $t("entity.ambulanceTeam");
      case EntityURN.POLICE_FORCE: return $t("entity.policeForce");
      default: return "";
    }
  }

  function verb(ep: ActivityEpisode): string {
    return ep.kind === "rescue" ? $t("flow.rescue") : $t("flow.carried");
  }

  // 押した隊を選び、その隊が作業を始めるステップへ飛ぶ
  function goAgent(ep: ActivityEpisode) {
    selectedId.set(ep.agentId);
    seekToStep(ep.taskStart);
  }
</script>

{#if related}
  <div class="related">
    <span class="head">{$t("related.title")}</span>
    {#if related.showTarget}
      <button class="chip" onclick={() => selectedId.set(related.target)}>
        {$t("related.target")}{$t("related.colon")}{urnName(related.target)} #{related.target}
      </button>
    {/if}
    {#each related.others as ep (ep.agentId + ":" + ep.taskStart)}
      <button
        class="chip"
        class:now={$currentStep >= ep.approachStart && $currentStep <= ep.end}
        onclick={() => goAgent(ep)}
      >
        {urnName(ep.agentId)} #{ep.agentId}　{verb(ep)} {ep.taskStart}{$t("related.tilde")}{ep.end}
      </button>
    {/each}
  </div>
{/if}

<style>
  .related {
    position: absolute;
    left: calc((100% - 268px) / 2);
    bottom: 134px;
    transform: translateX(-50%);
    z-index: 10;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 6px;
    max-width: calc(100% - 300px);
    padding: 6px 10px;
    background: var(--panel-bg);
    border: 1px solid var(--panel-border);
    border-radius: 10px;
    color: var(--text);
    font-size: 12px;
    backdrop-filter: blur(6px);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
  }

  .head {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--accent);
  }

  .chip {
    padding: 3px 9px;
    background: rgba(var(--accent-rgb), 0.12);
    border: 1px solid rgba(var(--accent-rgb), 0.3);
    border-radius: 999px;
    color: var(--text);
    font-size: 12px;
    white-space: nowrap;
    cursor: pointer;
  }

  .chip:hover {
    background: rgba(var(--accent-rgb), 0.22);
  }

  .chip.now {
    border-color: rgb(255, 140, 0);
    border-width: 2px;
  }
</style>