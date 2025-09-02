import * as THREE from 'three';
import * as d3 from 'd3';

// ===== Molecular 3D Viewer (Three.js) =====
const canvasContainer = document.getElementById('molecule-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf5f7fa);

const camera = new THREE.PerspectiveCamera(
  35,
  canvasContainer.clientWidth / canvasContainer.clientHeight,
  0.1,
  1000
);
camera.position.z = 6;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(canvasContainer.clientWidth, canvasContainer.clientHeight);
canvasContainer.appendChild(renderer.domElement);

// Simple molecule: nucleus + electrons as spheres
const nucleus = new THREE.Mesh(
  new THREE.SphereGeometry(1, 32, 32),
  new THREE.MeshStandardMaterial({ color: 0x0070f3 })
);
scene.add(nucleus);

const electronMaterial = new THREE.MeshStandardMaterial({ color: 0x00c9a7 });
const electronPositions = [
  [2, 0, 0],
  [-2, 0, 0],
  [0, 2, 0],
  [0, -2, 0],
  [0, 0, 2],
  [0, 0, -2]
];
electronPositions.forEach(([x, y, z]) => {
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), electronMaterial);
  e.position.set(x, y, z);
  scene.add(e);
});

const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 5, 5);
scene.add(light);

function onResize() {
  const { clientWidth, clientHeight } = canvasContainer;
  camera.aspect = clientWidth / clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(clientWidth, clientHeight);
}
window.addEventListener('resize', onResize);

function animate() {
  requestAnimationFrame(animate);
  scene.rotation.y += 0.005;
  renderer.render(scene, camera);
}
animate();

// ===== Research Pipeline (D3.js) =====
const steps = [
  { stage: 'Hipótesis', progress: 100 },
  { stage: 'Diseño Molecular', progress: 80 },
  { stage: 'Validación in silico', progress: 60 },
  { stage: 'Validación in vitro', progress: 40 },
  { stage: 'Ensayos preclínicos', progress: 20 },
  { stage: 'Ensayos clínicos', progress: 5 }
];

const svg = d3.select('#pipeline-chart');
const { width } = svg.node().getBoundingClientRect();
const height = 120;

svg.attr('viewBox', `0 0 ${width} ${height}`);

const x = d3
  .scalePoint()
  .domain(steps.map(d => d.stage))
  .range([40, width - 40])
  .padding(0.5);

const y = d3.scaleLinear().domain([0, 100]).range([height - 30, 10]);

// Axes
svg
  .append('g')
  .attr('transform', `translate(0,${height - 30})`)
  .call(d3.axisBottom(x).tickSizeOuter(0))
  .selectAll('text')
  .attr('transform', 'rotate(-30)')
  .style('text-anchor', 'end')
  .style('font-size', '10px');

svg
  .append('g')
  .attr('transform', `translate(40,0)`)
  .call(d3.axisLeft(y).ticks(4).tickFormat(d => d + '%'));

// Line
const line = d3
  .line()
  .x(d => x(d.stage))
  .y(d => y(d.progress))
  .curve(d3.curveMonotoneX);

svg
  .append('path')
  .datum(steps)
  .attr('fill', 'none')
  .attr('stroke', '#0070f3')
  .attr('stroke-width', 2)
  .attr('d', line);

// Dots
svg
  .selectAll('.dot')
  .data(steps)
  .join('circle')
  .attr('class', 'dot')
  .attr('cx', d => x(d.stage))
  .attr('cy', d => y(d.progress))
  .attr('r', 5)
  .attr('fill', '#00c9a7')
  .append('title')
  .text(d => `${d.stage}: ${d.progress}%`);

// Footer year auto-update
document.getElementById('year').textContent = new Date().getFullYear();
