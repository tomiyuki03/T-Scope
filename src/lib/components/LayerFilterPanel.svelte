<script lang="ts">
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

    const categories: {key: LayerCategory, label: string}[] = [
        {key: "civilian", label: "市民"},
        {key: "ambulance", label: "救急隊"},
        {key: "fire", label: "消防隊"},
        {key: "police", label: "土木隊"},
        {key: "building", label: "建物"},
        {key: "blockade", label: "瓦礫"},
        {key: "refuge", label: "避難所"},
        {key: "path", label: "移動経路"},
        {key: "rescueTargets", label: "救助対象"},
    ];

    // 後から足した表示（オフにすると、元の SimScope の画面になる）
    const features: {key: ViewFeature, label: string}[] = [
        {key: "burial", label: "埋没度の表示"},
        {key: "bubble", label: "吹き出し"},
        {key: "waiting", label: "搬送待ちの印"},
        {key: "carryLine", label: "搬送先の線"},
        {key: "result", label: "救助の成果"},
        {key: "flowBar", label: "流れの帯"},
        {key: "related", label: "同じ対象の隊"},
        {key: "legend", label: "凡例"},
        {key: "intro", label: "説明"},
        {key: "refugeMark", label: "避難所の目印"},
    ];

    // 元からあるパネル（一般の人には要らないものを隠せる）
    const panels: {key: PanelKey, label: string}[] = [
        {key: "civilianStatus", label: "市民ステータス"},
        {key: "channel", label: "通信チャネル"},
        {key: "idleAgents", label: "待機中の隊"},
    ];

    function toggle(key: LayerCategory) {
        hiddenLayers.update((s) => {
            const next = new Set(s);
            next.has(key) ? next.delete(key) : next.add(key);
            return next;
        });
    }

</script>

<div class="panel">
    <div class="title">表示情報</div>
    <div class="item-list">
        {#each categories as cat}
           {@const hidden = $hiddenLayers.has(cat.key)}
           <button class="item-btn" class:hidden onclick={() => toggle(cat.key)}>
           {cat.label}
           </button>
        {/each}
    </div>

    <div class="divider"></div>
    <div class="title">一般向けの表示</div>
    <div class="pair">
        <button class="item-btn small" onclick={() => setAllViewFeatures(true)}>すべてオン</button>
        <button class="item-btn small" onclick={() => setAllViewFeatures(false)}>すべてオフ</button>
    </div>
    <div class="item-list">
        {#each features as f}
           <button
               class="item-btn"
               class:hidden={!$viewFeatures[f.key]}
               onclick={() => toggleViewFeature(f.key)}
           >
           {f.label}
           </button>
        {/each}
    </div>

    <div class="divider"></div>
    <div class="title">パネル</div>
    <div class="item-list">
        {#each panels as p}
           <button
               class="item-btn"
               class:hidden={!$visiblePanels[p.key]}
               onclick={() => togglePanel(p.key)}
           >
           {p.label}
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