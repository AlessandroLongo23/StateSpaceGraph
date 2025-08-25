<script>
    let { graphRef } = $props();
    
    let isAnimating = $state(true);
    
    function toggleAnimation() {
        isAnimating = !isAnimating;
        if (isAnimating) {
            graphRef.startAnimation();
        } else {
            graphRef.stopAnimation(true);
        }
    }
            
    function resetLayout() {
        if (graphRef && graphRef.resetLayout) {
            graphRef.resetLayout();
        }
    }
</script>

<div class="controls-panel">
    <div class="controls-bar">
        <button class="control-btn primary" onclick={toggleAnimation}>
            {isAnimating ? '⏸️ Pause' : '▶️ Play'}
        </button>
        <button class="control-btn" onclick={resetLayout}>↺ Reset</button>
    </div>
</div>

<style>
    .controls-panel {
        width: 100%;
        border-radius: 8px;
        overflow: hidden;
    }
    
    .controls-bar {
        display: flex;
        gap: 10px;
    }
    
    .control-btn {
        background: rgba(30, 30, 40, 0.8);
        color: var(--text);
        border: 1px solid rgba(255, 255, 255, 0.1);
        padding: 8px 16px;
        border-radius: 4px;
        font-size: 0.9rem;
        cursor: pointer;
        transition: all 0.2s ease;
    }
    
    .control-btn:hover {
        background: rgba(40, 40, 50, 0.9);
        border-color: rgba(255, 255, 255, 0.2);
    }
    
    .control-btn.primary {
        background: linear-gradient(135deg, var(--primary), var(--secondary));
        border: none;
    }
    
    .control-btn.primary:hover {
        transform: translateY(-1px);
        box-shadow: 0 3px 10px rgba(0, 119, 255, 0.3);
    }
    
    .settings-panel {
        margin-top: 15px;
        background: rgba(30, 30, 40, 0.7);
        backdrop-filter: blur(10px);
        padding: 15px;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .settings-panel h3 {
        margin: 0 0 15px 0;
        font-size: 1.1rem;
        font-weight: 500;
        color: var(--text);
    }
    
    .settings-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 15px;
    }
    
    .setting {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }
    
    label {
        font-size: 0.85rem;
        color: var(--text-muted);
    }
    
    .slider-container {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    input[type="range"] {
        flex: 1;
        -webkit-appearance: none;
        appearance: none;
        height: 5px;
        border-radius: 5px;
        background: rgba(255, 255, 255, 0.1);
        outline: none;
    }
    
    input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 15px;
        height: 15px;
        border-radius: 50%;
        background: var(--primary);
        cursor: pointer;
    }
    
    input[type="range"]::-moz-range-thumb {
        width: 15px;
        height: 15px;
        border-radius: 50%;
        background: var(--primary);
        cursor: pointer;
        border: none;
    }
    
    .slider-container span {
        min-width: 40px;
        font-size: 0.9rem;
        color: var(--text);
    }
    
    .apply-btn {
        margin-top: 15px;
        background: var(--primary);
        width: fit-content;
    }
    
    @media (max-width: 768px) {
        .controls-bar {
            flex-wrap: wrap;
        }
    }
</style>
