<script lang="ts">
    import { t } from "$lib/i18n";
    import {
        hiddenLayers,
        setAllViewFeatures,
        togglePanel,
        toggleViewFeature,
        visiblePanels,
        viewFeatures,
        type LayerCategory,
        type PanelKey,
        type ViewFeature,
    } from "$lib/stores/simulation/state";

    // ボタンの名前は i18n.ts にある（layer.○○、view.○○、panels.○○）
    const categories: LayerCategory[] = [
        "civilian", "ambulance", "fire", "police", "building", "blockade", "refuge", "path", "rescueTargets",
    ];

    // 後から足した表示（オフにすると、元の SimScope の画面になる）
    const features: ViewFeature[] = [
        "burial", "bubble", "waiting", "carryLine", "result", "flowBar", "related", "legend", "intro", "refugeMark",
    ];

    // 元からあるパネル（一般の人には要らないものを隠せる）
    const panels: PanelKey[] = ["civilianStatus", "channel", "idleAgents"];

    function toggle(key: LayerCategory) {
        hiddenLayers.update((s) => {
            const next = new Set(s);
            next.has(key) ? next.delete(key) : next.add(key);
            return next;
        });
    }
</script>

<div class="panel">
    <div class="title">{$t("layer.title")}</div>
    <div class="item-list">
        {#each categories as key}
           <button class="item-btn" class:hidden={$hiddenLayers.has(key)} onclick={() => toggle(key)}>
           {$t(`layer.${key}`)}
           </button>
        {/each}
    </div>

    <div class="divider"></div>
    <div class="title">{$t("view.title")}</div>
    <div class="pair">
        <button class="item-btn small" onclick={() => setAllViewFeatures(true)}>{$t("view.allOn")}</button>
        <button class="item-btn small" onclick={() => setAllViewFeatures(false)}>{$t("view.allOff")}</button>
    </div>
    <div class="item-list">
        {#each features as key}
           <button class="item-btn" class:hidden={!$viewFeatures[key]} onclick={() => toggleViewFeature(key)}>
           {$t(`view.${key}`)}
           </button>
        {/each}
    </div>

    <div class="divider"></div>
    <div class="title">{$t("panels.title")}</div>
    <div class="item-list">
        {#each panels as key}
           <button class="item-btn" class:hidden={!$visiblePanels[key]} onclick={() => togglePanel(key)}>
           {$t(`panels.${key}`)}
           </button>
        {/each}
    </div>
</div>

<style>
    .panel {
        background: var(--panel-bg);
        border: 1px solid var(--panel-border);
        border-radius: 6px;
        padding: 5px 10px 6px;
        line-height: 1.2;
        backdrop-filter: blur(6px);
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
    }
    .title {
        font-size: 10px;
        line-height: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--accent);
        margin-bottom: 4px;
    }
    .item-list {
        display: flex;
        flex-direction: column;
        gap: 3px;
    }
    .divider {
        height: 1px;
        margin: 8px 0 6px;
        background: var(--panel-border);
    }
    .pair {
        display: flex;
        gap: 3px;
        margin-bottom: 3px;
    }
    .item-btn {
        display: flex;
        align-items: center;
        min-height: 26px;
        background: rgba(var(--accent-rgb), 0.12);
        border: 1px solid rgba(var(--accent-rgb),0.3);
        border-radius: 4px;
        padding: 4px 9px;
        color: var(--text);
        font-size: 12px;
        cursor: pointer;
        text-align: left;
        transition:
        opacity 0.15s,
        background 0.15s;
    }
    .item-btn.small {
        flex: 1;
        justify-content: center;
        padding: 3px 4px;
        font-size: 11px;
    }
    .item-btn:hover {
        background: rgba(var(--accent-rgb), 0.22);
    }
    .item-btn.hidden {
        opacity: 0.3;
        background: transparent;
    }
</style>