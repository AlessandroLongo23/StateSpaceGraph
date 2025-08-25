<script>
    import { Level } from "$lib/components/level/Level.svelte.js";
    import { Piece } from "$lib/components/piece/Piece.svelte.js";

    import Level_ from "$lib/components/level/Level_.svelte";
    import Piece_ from "$lib/components/piece/Piece_.svelte";

    import { onMount } from "svelte";

    let level = $state(null);

    onMount(() => {
        level = new Level(6, 8);
        level.addPiece(new Piece("grey", [0, 0], [1, 2]));
        level.addPiece(new Piece("red", [1, 0], [2, 2]));
        level.addPiece(new Piece("grey", [3, 0], [1, 2]));
        level.addPiece(new Piece("grey", [0, 2], [1, 2]));
        level.addPiece(new Piece("grey", [3, 2], [1, 2]));
        level.addPiece(new Piece("grey", [1, 2], [2, 1]));
        level.addPiece(new Piece("grey", [1, 3], [1, 1]));
        level.addPiece(new Piece("grey", [2, 3], [1, 1]));
        level.addPiece(new Piece("grey", [0, 4], [1, 1]));
        level.addPiece(new Piece("grey", [3, 4], [1, 1]));
    });
</script>

<Level_ level={level} />