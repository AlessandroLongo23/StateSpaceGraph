<script>
import { onMount, onDestroy } from 'svelte';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Graph } from './Graph.svelte.js';
import { State } from '$lib/components/state/State.svelte.js';

export let nodes = [];
export let edges = [];

export let nodeRadius = 5;
export let nodeColor = 0x0088ff;
export let edgeColor = 0x999999;
export let backgroundColor = 0x121212;

const highlightColor = 0xff3366;
export let autoAnimate = true;
export let showLabels = true;

// Internal state
let container;
let scene;
let camera;
let renderer;
let controls;
let graph;
let animationId;
let nodeMeshes = [];
let edgeLines = [];
let nodeLabels = [];
let cubeCamera;
let cubeRenderTarget;

onMount(() => {
  initGraph();
  initThree();
  if (autoAnimate) {
	animate();
  } else {
	// Run the layout algorithm once
	runLayout();
	updateGraphVisuals();
	render();
  }
});

onDestroy(() => {
  if (animationId) {
	cancelAnimationFrame(animationId);
  }
  
  if (renderer) {
	renderer.dispose();
  }
});

function initGraph() {
  graph = new Graph();
  
  // Create state objects for nodes if simple data was passed
  const stateNodes = nodes.map(node => {
	if (node instanceof State) return node;
	
	const state = new State();
	// Copy any properties from the input node
	if (node.id) state.id = node.id;
	if (node.label) state.label = node.label;
	if (node.data) state.data = node.data;
	return state;
  });
  
  // Add nodes to the graph
  stateNodes.forEach(node => graph.addNode(node));
  
  // Add edges to the graph
  edges.forEach(edge => {
    const source = stateNodes[edge.source] || edge.source;
    const target = stateNodes[edge.target] || edge.target;
    graph.addEdge(source, target);
  });
  
  // Initialize positions
  graph.initializeRandomPositions();
}

function initThree() {
  // Create scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(backgroundColor);
  
  // Add fog for depth perception
  scene.fog = new THREE.FogExp2(backgroundColor, 0.002);
  
  // Create camera
  const aspect = container.clientWidth / container.clientHeight;
  camera = new THREE.PerspectiveCamera(70, aspect, 1, 5000);
  camera.position.z = 600;
  camera.position.y = 200;
  camera.position.x = 200;
  
  // Create renderer
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);
  
  // Add orbit controls
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.25;
  controls.screenSpacePanning = true;
  controls.maxDistance = 2000;
  controls.autoRotate = false; // Set to true for automatic camera rotation
  controls.autoRotateSpeed = 0.5;
  controls.update();
  
  // Enhanced lighting setup
  // Ambient light for base illumination
  const ambientLight = new THREE.AmbientLight(0x404040, 1.2);
  scene.add(ambientLight);
  
  // Add multiple directional lights for better 3D perception
  const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight1.position.set(1, 1, 1);
  scene.add(directionalLight1);
  
  const directionalLight2 = new THREE.DirectionalLight(0x8080ff, 0.5); // Slightly blue light
  directionalLight2.position.set(-1, -1, -1);
  scene.add(directionalLight2);
  
  // Add a point light for better highlights
  const pointLight = new THREE.PointLight(0xffffff, 0.7);
  pointLight.position.set(0, 200, 200);
  scene.add(pointLight);
  
  // Add a subtle colored point light for visual interest
  const accentLight = new THREE.PointLight(0x00aaff, 0.5);
  accentLight.position.set(-200, -100, -200);
  scene.add(accentLight);
  
  // Create enhanced materials
  // Create environment map for reflections
  cubeRenderTarget = new THREE.WebGLCubeRenderTarget(256);
  cubeRenderTarget.texture.type = THREE.HalfFloatType;
  cubeCamera = new THREE.CubeCamera(1, 1000, cubeRenderTarget);
  scene.add(cubeCamera);
  
  // Create materials with improved visual quality
  const nodeMaterial = new THREE.MeshPhysicalMaterial({
    color: nodeColor,
    metalness: 0.7,
    roughness: 0.1,
    emissive: nodeColor,
    emissiveIntensity: 0.3,
    envMap: cubeRenderTarget.texture,
    envMapIntensity: 1,
    clearcoat: 0.5,
    clearcoatRoughness: 0.2,
    reflectivity: 1.0
  });
  
  // Edge material no longer needed as we're using MeshStandardMaterial for cylinders
  
  // Create more detailed node geometries
  const nodeGeometry = new THREE.SphereGeometry(nodeRadius, 48, 48);
  
  // Create meshes for nodes
  graph.nodes.forEach((node, i) => {
	const nodeMesh = new THREE.Mesh(nodeGeometry, nodeMaterial.clone());
	nodeMesh.userData = { nodeIndex: i, node };
	scene.add(nodeMesh);
	nodeMeshes.push(nodeMesh);
	
	// Add label if enabled
	if (showLabels && node.label) {
	  // Label will be added later when position is updated
	  nodeLabels[i] = node.label;
	}
  });
  
  // Create edges as cylinders
  graph.edges.forEach((edge, i) => {
    const edgeThickness = nodeRadius * 0.2; // Edge thickness relative to node size
    const cylinderGeometry = new THREE.CylinderGeometry(edgeThickness, edgeThickness, 1, 8);
    
    // Adjust the geometry so it extends from (0,0,0) to (0,1,0)
    cylinderGeometry.translate(0, 0, 0);
    
    // Create material for the edge cylinders
    const material = new THREE.MeshStandardMaterial({
      color: edgeColor,
      metalness: 0.3,
      roughness: 0.6,
      opacity: 0.7,
      transparent: true,
      emissive: edgeColor,
      emissiveIntensity: 0.2
    });
    
    const cylinder = new THREE.Mesh(cylinderGeometry, material);
    
    // We'll set the position and rotation in updateGraphVisuals
    scene.add(cylinder);
    edgeLines.push(cylinder);
  });
  
  // Handle window resize
  window.addEventListener('resize', onWindowResize);
}

function updateGraphVisuals() {
    const lerpFactor = 0.1; // Determines how quickly the visuals catch up to the physics
    
    // Store interpolated positions to use for both nodes and edges
    const interpolatedPositions = new Map();

    // Update node positions with interpolation for smooth movement
    graph.nodes.forEach((node, i) => {
        const nodeMesh = nodeMeshes[i];
        
        // Interpolate position for smoother animation
        nodeMesh.position.lerp(node.position, lerpFactor);
        
        // Store interpolated position for use with edges
        interpolatedPositions.set(node, nodeMesh.position.clone());
        
        // Dynamic emissive intensity based on velocity
        const speed = node.velocity.mag();
        const emissiveIntensity = Math.min(speed / 10, 1.0); // Clamp intensity
        nodeMesh.material.emissiveIntensity = 0.2 + emissiveIntensity * 0.8;
    });
  
    // Update edge positions and rotations using the interpolated node positions
    graph.edges.forEach((edge, i) => {
        const cylinder = edgeLines[i];
        const source = edge[0];
        const target = edge[1];
        
        // Use interpolated positions from the nodes
        const startPoint = interpolatedPositions.get(source);
        const endPoint = interpolatedPositions.get(target);
        
        // Position the cylinder midway between the two points
        cylinder.position.copy(startPoint).add(endPoint).multiplyScalar(0.5);
        
        // Calculate cylinder height (distance between points)
        const direction = new THREE.Vector3().subVectors(endPoint, startPoint);
        const length = direction.length();
        cylinder.scale.y = length;
        
        // Orient the cylinder to point from start to end
        if (length > 0) {
            // Default cylinder orientation is along the y-axis
            const rotationAxis = new THREE.Vector3(0, 1, 0).cross(direction.clone().normalize());
            const angle = Math.acos(new THREE.Vector3(0, 1, 0).dot(direction.normalize()));
            
            if (rotationAxis.length() > 0.001) {
                cylinder.quaternion.setFromAxisAngle(rotationAxis.normalize(), angle);
            }
        }
        
        // Also update edge opacity and emissive based on node velocities
        const avgSpeed = (edge[0].velocity.mag() + edge[1].velocity.mag()) / 2;
        cylinder.material.opacity = Math.min(0.2 + avgSpeed / 10, 0.9);
        cylinder.material.emissiveIntensity = Math.min(0.1 + avgSpeed / 15, 0.7);
    });
}

// Convergence tracking variables
let isStable = false;
let iterationsWithoutChange = 0;
const stableThreshold = 10; // Number of iterations with minimal change to consider stable

function runLayout() {
  // Run one iteration of the layout algorithm
  const energy = graph.update();
  
  // Check for convergence
  if (energy < 0.01) {
    iterationsWithoutChange++;
    if (iterationsWithoutChange > stableThreshold) {
      isStable = true;
    }
  } else {
    iterationsWithoutChange = 0;
    isStable = false;
  }
  
  return energy;
}

function animate() {
  animationId = requestAnimationFrame(animate);
  
  runLayout();
  updateGraphVisuals();
  
  controls.update();
  render();
}

function render() {
  // Update environment map for reflective materials
  if (cubeCamera) {
    // Hide the objects that should not be reflected
    const nodesVisibility = nodeMeshes.map(mesh => {
      const wasVisible = mesh.visible;
      mesh.visible = false;
      return wasVisible;
    });
    
    const edgesVisibility = edgeLines.map(line => {
      const wasVisible = line.visible;
      line.visible = false;
      return wasVisible;
    });
    
    // Update the cube camera
    cubeCamera.update(renderer, scene);
    
    // Restore visibility
    nodeMeshes.forEach((mesh, i) => {
      mesh.visible = nodesVisibility[i];
    });
    
    edgeLines.forEach((line, i) => {
      line.visible = edgesVisibility[i];
    });
  }

  // Render the scene
  renderer.render(scene, camera);
}

function onWindowResize() {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
  render();
}

// Public methods exposed to parent components
export function startAnimation() {
  if (!animationId && autoAnimate === false) {
	autoAnimate = true;
	animate();
  }
}

export function stopAnimation() {
  if (animationId) {
	cancelAnimationFrame(animationId);
	animationId = null;
	autoAnimate = false;
  }
}

export function resetLayout() {
  graph.initializeRandomPositions();
  updateGraphVisuals();
  render();
}
</script>

<div bind:this={container} class="graph-container"></div>

<style>
  .graph-container {
	width: 100%;
	height: 100%;
	min-height: 400px;
	overflow: hidden;
	border-radius: 12px;
	background-color: #121212;
	box-shadow: 0 15px 40px rgba(0, 0, 0, 0.5), 0 5px 10px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.05);
	position: relative;
    transition: all 0.3s ease;
  }
  
  .graph-container:hover {
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), 0 10px 15px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.07);
  }
</style>
