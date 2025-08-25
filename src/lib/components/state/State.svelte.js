import { Vector } from '$lib/utils/Vector.svelte.js';

export class State {
    constructor(level, parent = null) {
        this.level = level;
        this.parent = parent;
        
        this.position = new Vector();
        this.velocity = new Vector();
        this.force = new Vector();
        this.mass = 1;
    }

    applyForce(force) {
        this.force.add(force.clone());
    }
}