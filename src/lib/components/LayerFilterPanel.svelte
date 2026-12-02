<script lang="ts">
    import {hiddenLayers, type LayerCategory} from "$lib/stores/simulation/state";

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
    .item-btn:hover {
        background: rgba(var(--accent-rgb), 0.22);
    }
    .item-btn.hidden {
        opacity: 0.3;
        background: transparent;
    }
</style>