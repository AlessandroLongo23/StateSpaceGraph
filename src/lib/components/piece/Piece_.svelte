<script>
    let { piece } = $props();

    console.log(piece);
</script>

<div class="piece absolute border border-black" style="background-color: {piece.color}; left: {piece.position[0] * 100}px; top: {piece.position[1] * 100}px; width: {piece.size[0] * 100}px; height: {piece.size[1] * 100}px;">
</div>


