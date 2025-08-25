<script>
    import GraphVisualization from "$lib/components/graph/GraphVisualization.svelte";
    import GraphControls from "$lib/components/graph/GraphControls.svelte";
    import { onMount } from "svelte";

    let nodes = [];
    let edges = [];

    let visualRef;

    let autoAnimate = true;

    onMount(() => {
        // Create 20 nodes
        nodes = Array.from({ length: 20 }, (_, i) => ({
            id: `node-${i}`,
            label: `Node ${i}`,
            data: { importance: Math.random() * 3 + 1 } // For sizing nodes differently
        }));

        // Create some edges (not fully connected)
        // Main circle
        for (let i = 0; i < 10; i++) {
            edges.push({ source: i, target: (i + 1) % 10 });
        }

        // Some cross connections for the main circle
        edges.push({ source: 0, target: 5 });
        edges.push({ source: 1, target: 6 });
        edges.push({ source: 2, target: 7 });
        edges.push({ source: 3, target: 8 });
        edges.push({ source: 4, target: 9 });

        // Connect the remaining nodes in a secondary structure
        for (let i = 10; i < 19; i++) {
            edges.push({ source: i, target: i + 1 });
        }

        // Connect the two structures
        edges.push({ source: 0, target: 10 });
        edges.push({ source: 5, target: 15 });

        // nodes = Array.from({ length: 12 }, (_, i) => ({
        //     id: `node-${i}`,
        //     label: `Node ${i}`,
        //     data: { importance: 1 }
        // }));

        // create a tetrahedron structure
        // edges = [
        //     { source: 0, target: 1 },
        //     { source: 0, target: 2 },
        //     { source: 0, target: 3 },
        //     { source: 1, target: 2 },
        //     { source: 1, target: 3 },
        //     { source: 2, target: 3 }
        // ]


        // // create an icosahedron structure
        // edges = [];
        // for (let i = 1; i <= 5; i++) edges.push({ source: 0, target: i });
        // for (let i = 1; i <= 5; i++) edges.push({ source: i, target: (i % 5) + 1 });
        // for (let i = 1; i <= 5; i++) {
        //     edges.push({ source: i, target: i + 5 });
        //     edges.push({ source: i, target: (i % 5) + 6 });
        // }
        // for (let i = 6; i <= 10; i++) {
        //     edges.push({ source: i, target: ((i - 6 + 1) % 5) + 6 });
        // }
        // for (let i = 6; i <= 10; i++) edges.push({ source: 11, target: i });
    })
</script>

<div class="container">
    <header>
        <h1>Force-Directed Graph Visualization</h1>
    </header>

    <div class="visualization-wrapper">
        <div class="visualization-container">
            <GraphVisualization 
                bind:this={visualRef}
                {nodes} 
                {edges} 
                {autoAnimate}
                nodeColor={0x3388ff}
                backgroundColor={0x111111}
                showLabels={false}
            />
        </div>

        <div class="sidebar">
            <GraphControls 
                graphRef={visualRef}
                {nodes}
                {edges}
                {autoAnimate}
            />

            <div class="info-panel">
                <h2>About This Visualization</h2>
                <p>
                    This visualization demonstrates a force-directed graph layout algorithm. 
                    Each node acts as a particle that repels other nodes, while edges function 
                    as elastic bands connecting the nodes. The system finds an equilibrium state 
                    with minimal energy.
                </p>
                <h3>How it Works</h3>
                <ul>
                    <li><strong>Repulsion:</strong> Nodes repel each other like charged particles</li>
                    <li><strong>Attraction:</strong> Connected nodes are pulled together by spring-like forces</li>
                    <li><strong>Damping:</strong> Energy is gradually removed from the system for stability</li>
                    <li><strong>Equilibrium:</strong> The system evolves until forces balance out</li>
                </ul>
                <p>
                    Try adjusting the settings in the control panel to see how different parameters affect the layout.
                </p>
            </div>
        </div>
    </div>
</div>

<style>
    .container {
        display: flex;
        flex-direction: column;
        width: 100%;
        max-width: 1400px;
        margin: 0 auto;
        font-family: 'Inter', 'Segoe UI', Roboto, sans-serif;
        color: var(--text);
    }

    header {
        margin-bottom: 20px;
        text-align: center;
    }

    h1 {
        font-size: 2rem;
        margin: 0;
        font-weight: 600;
        background: linear-gradient(135deg, var(--primary), var(--secondary));
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        display: inline-block;
    }

    h2 {
        font-size: 1.5rem;
        margin: 0 0 15px 0;
        font-weight: 500;
    }
    
    h3 {
        font-size: 1.1rem;
        margin: 20px 0 10px 0;
        font-weight: 500;
        color: var(--primary);
    }

    .visualization-wrapper {
        display: flex;
        gap: 20px;
        width: 100%;
        flex-wrap: wrap;
    }

    .visualization-container {
        flex: 1 1 800px;
        height: 700px;
        min-height: 400px;
        border-radius: 10px;
        overflow: hidden;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
    }
    
    .sidebar {
        flex: 0 1 350px;
        display: flex;
        flex-direction: column;
        gap: 20px;
    }

    .info-panel {
        background: rgba(30, 30, 40, 0.7);
        backdrop-filter: blur(10px);
        padding: 20px;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.05);
    }

    p {
        line-height: 1.6;
        color: var(--text-muted);
        margin: 0 0 15px 0;
    }
    
    ul {
        margin: 10px 0;
        padding-left: 20px;
    }
    
    li {
        margin-bottom: 8px;
        color: var(--text-muted);
    }
    
    strong {
        color: var(--text);
    }

    @media (max-width: 1200px) {
        .visualization-container {
            flex: 1 1 100%;
            height: 500px;
        }
        
        .sidebar {
            flex: 1 1 100%;
        }
    }

    @media (max-width: 768px) {
        .visualization-container {
            height: 400px;
        }
    }
</style>
