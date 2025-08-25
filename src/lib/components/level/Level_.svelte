<script>
    import Piece_ from "$lib/components/piece/Piece_.svelte";

    let { level } = $props();
</script>

<div class="level">
    {#each level?.pieces ?? [] as piece}
        <Piece_ {piece} />
    {/each}
</div>