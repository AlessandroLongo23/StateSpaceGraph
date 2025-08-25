import { Vector } from '$lib/utils/Vector.svelte.js';

export class Graph {
    constructor() {
        this.nodes = [];
        this.edges = [];
    }

    addNode(node) {
        this.nodes.push(node);
    }

    addEdge(node1, node2) {
        this.edges.push([node1, node2]);
    }
    
    removeNode(node) {
        this.nodes = this.nodes.filter(n => n !== node);
    }

    removeEdge(node1, node2) {
        this.edges = this.edges.filter(e => e[0] !== node1 || e[1] !== node2);
    }
    
    getNeighbors(node) {
        return this.edges.filter(e => e[0] === node || e[1] === node).map(e => e[0] === node ? e[1] : e[0]);
    }

    update() {
        for (const node of this.nodes)
            node.force = new Vector();

        this.applyAttraction();
        this.applyRepulsion();
        this.applyCentralGravity();
        this.updatePositions();
    }
    
    applyCentralGravity() {
        for (const node of this.nodes) {
            const force = Vector.scale(node.position, -0.0001);
            node.force.add(force);
        }
    }
    
    applyRepulsion() {
        for (let i = 0; i < this.nodes.length; i++) {
            const node = this.nodes[i];
            for (let j = i + 1; j < this.nodes.length; j++) {
                const other = this.nodes[j];
                const distance = node.position.dist(other.position) + 0.1;
                const force = Vector.sub(node.position, other.position).norm().mul(1000 / (distance * distance));
                node.force.add(force);
                other.force.sub(force);
            }
        }
    }
    
    applyAttraction() {
        for (const node of this.nodes) {
            for (const neighbor of this.getNeighbors(node)) {
                const distance = node.position.dist(neighbor.position) + 5000;
                const force = Vector.sub(neighbor.position, node.position).norm().mul(5000 / distance);
                node.force.add(force);
            }
        }
    }
    
    updatePositions() {
        for (const node of this.nodes) {
            node.velocity.add(node.force.clone());
            node.velocity.mul(0.9);
            node.position.add(node.velocity);
        }

        let averagePosition = new Vector();
        for (const node of this.nodes) {
            averagePosition.add(node.position);
        }
        averagePosition.div(this.nodes.length);

        for (const node of this.nodes) {
            node.position.sub(averagePosition);
        }
    }
    
    initializeRandomPositions(width = 100, height = 100, depth = 100) {
        for (const node of this.nodes) {
            node.position = new Vector(
                Math.random() * width - width / 2,
                Math.random() * height - height / 2,
                Math.random() * depth - depth / 2
            );
            node.velocity = new Vector();
            node.force = new Vector();
        }
    }
}