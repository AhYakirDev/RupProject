

let COUNTRIES = [];
let homeViewer, explorerViewer;
let countryEntities = [];
let currentUser = null;
let authToken = null;

document.addEventListener('DOMContentLoaded', () => {
initStarfield();
initHomeGlobe();
fetchCountries();
setupSearch();
checkAuthStatus();
initAuthModule();
});

function initStarfield() {
const canvas = document.getElementById('starfield');
const ctx = canvas.getContext('2d');

function resize() {
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
}

resize();
window.addEventListener('resize', resize);

const stars = Array.from({ length: 200 }, () => ({
x: Math.random() * canvas.width,
y: Math.random() * canvas.height,
r: Math.random() * 1 + 0.5,
opacity: Math.random() * 0.5 + 0.5,
}));

function draw() {
ctx.fillStyle = 'rgba(5, 8, 16, 1)';
ctx.fillRect(0, 0, canvas.width, canvas.height);

stars.forEach(star => {
ctx.fillStyle = `rgba(232, 241, 247, ${star.opacity})`;
ctx.beginPath();
ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
ctx.fill();
});

requestAnimationFrame(draw);
}

draw();
}

function loadEarthDayTexture() {
return new Promise((resolve) => {
const loader = new THREE.TextureLoader();
const textureUrl = 'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg';

loader.load(
textureUrl,
(texture) => {resolve(texture);
},
undefined,
(error) => {
console.warn('NASA texture failed, trying alternative...');
loader.load(
'https://www.solarsystemscope.com/textures/download/8k_earth_daymap.jpg',
(texture) => {resolve(texture);
},
undefined,
() => {
console.error('All textures failed, using fallback');
resolve(createFallbackTexture());
}
);
}
);
});
}

function createFallbackTexture() {
const w = 4096, h = 2048;
const canvas = document.createElement('canvas');
canvas.width = w;
canvas.height = h;
const ctx = canvas.getContext('2d');

const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
oceanGrad.addColorStop(0, '#0a1f4a');
oceanGrad.addColorStop(0.5, '#1a3a6a');
oceanGrad.addColorStop(1, '#0a1f4a');
ctx.fillStyle = oceanGrad;
ctx.fillRect(0, 0, w, h);

ctx.fillStyle = '#2d5a3d';

ctx.fillRect(w * 0.08, h * 0.2, 250, 200);
ctx.fillRect(w * 0.18, h * 0.5, 150, 250);
ctx.fillRect(w * 0.46, h * 0.15, 120, 100);
ctx.fillRect(w * 0.48, h * 0.4, 180, 300);
ctx.fillRect(w * 0.55, h * 0.25, 140, 120);
ctx.fillRect(w * 0.6, h * 0.1, 350, 250);
ctx.fillRect(w * 0.70, h * 0.35, 160, 120);
ctx.fillRect(w * 0.78, h * 0.6, 130, 110);
ctx.fillRect(w * 0.18, h * 0.02, 80, 70);

ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
ctx.fillRect(0, 0, w, h * 0.12);
ctx.fillRect(0, h * 0.88, w, h * 0.12);

return new THREE.CanvasTexture(canvas);
}

function createNormalMap() {
const w = 2048, h = 1024;
const canvas = document.createElement('canvas');
canvas.width = w;
canvas.height = h;
const ctx = canvas.getContext('2d');

ctx.fillStyle = '#8080ff';
ctx.fillRect(0, 0, w, h);

ctx.globalAlpha = 0.3;
for (let i = 0; i < 8000; i++) {
const x = Math.random() * w;
const y = Math.random() * h;
const size = Math.random() * 20 + 5;
const gray = Math.floor(Math.random() * 100 + 80);
ctx.fillStyle = `rgb(${gray}, ${gray}, 255)`;
ctx.beginPath();
ctx.arc(x, y, size, 0, Math.PI * 2);
ctx.fill();
}
ctx.globalAlpha = 1;

return new THREE.CanvasTexture(canvas);
}

function createSpecularMap() {
const w = 2048, h = 1024;
const canvas = document.createElement('canvas');
canvas.width = w;
canvas.height = h;
const ctx = canvas.getContext('2d');

ctx.fillStyle = '#808080';
ctx.fillRect(0, 0, w, h);

ctx.globalAlpha = 0.6;
ctx.fillStyle = '#000000';

const continents = [
{ x: w * 0.12, y: h * 0.25, w: 150, h: 120 },
{ x: w * 0.22, y: h * 0.35, w: 60, h: 60 },
{ x: w * 0.22, y: h * 0.58, w: 120, h: 180 },
{ x: w * 0.48, y: h * 0.20, w: 80, h: 50 },
{ x: w * 0.50, y: h * 0.48, w: 140, h: 280 },
{ x: w * 0.70, y: h * 0.36, w: 140, h: 100 },
{ x: w * 0.78, y: h * 0.66, w: 110, h: 100 }
];

continents.forEach(c => {
ctx.fillRect(c.x, c.y, c.w, c.h);
});
ctx.globalAlpha = 1;

return new THREE.CanvasTexture(canvas);
}

function createCloudTexture() {
const w = 2048, h = 1024;
const canvas = document.createElement('canvas');
canvas.width = w;
canvas.height = h;
const ctx = canvas.getContext('2d');

ctx.clearRect(0, 0, w, h);
ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';

for (let i = 0; i < 200; i++) {
const x = Math.random() * w;
const y = Math.random() * h;
const r = Math.random() * 50 + 20;
ctx.beginPath();
ctx.arc(x, y, r, 0, Math.PI * 2);
ctx.fill();
}

ctx.globalAlpha = 0.4;
for (let i = 0; i < 150; i++) {
const x = Math.random() * w;
const y = Math.random() * h;
const r = Math.random() * 80 + 40;
ctx.beginPath();
ctx.arc(x, y, r, 0, Math.PI * 2);
ctx.fill();
}
ctx.globalAlpha = 1;

return new THREE.CanvasTexture(canvas);
}

function getCountryCoordinatesGlobal(countryName) {
const coords = {
'United States': { lat: 37.0902, lng: -95.7129 },
'Canada': { lat: 56.1304, lng: -106.3468 },
'Mexico': { lat: 23.6345, lng: -102.5528 },
'Brazil': { lat: -14.2350, lng: -51.9253 },
'Argentina': { lat: -38.4161, lng: -63.6167 },
'United Kingdom': { lat: 55.3781, lng: -3.4360 },
'France': { lat: 46.2276, lng: 2.2137 },
'Germany': { lat: 51.1657, lng: 10.4515 },
'Italy': { lat: 41.8719, lng: 12.5674 },
'Spain': { lat: 40.4637, lng: -3.7492 },
'Russia': { lat: 61.5240, lng: 105.3188 },
'China': { lat: 35.8617, lng: 104.1954 },
'India': { lat: 20.5937, lng: 78.9629 },
'Japan': { lat: 36.2048, lng: 138.2529 },
'Australia': { lat: -25.2744, lng: 133.7751 },
'South Africa': { lat: -30.5595, lng: 22.9375 },
'Egypt': { lat: 26.8206, lng: 30.8025 },
'Nigeria': { lat: 9.0820, lng: 8.6753 },
'South Korea': { lat: 35.9078, lng: 127.7669 },
'Thailand': { lat: 15.8700, lng: 100.9925 },
'Indonesia': { lat: -0.7893, lng: 113.9213 },
'Malaysia': { lat: 4.2105, lng: 101.6964 },
'Singapore': { lat: 1.3521, lng: 103.8198 },
'Vietnam': { lat: 14.0583, lng: 108.2772 },
'Philippines': { lat: 12.8797, lng: 121.7740 },
'New Zealand': { lat: -40.9006, lng: 174.8860 },
'Chile': { lat: -35.6751, lng: -71.5430 },
'Colombia': { lat: 4.5709, lng: -74.2973 },
'Peru': { lat: -9.1900, lng: -75.0152 },
'Venezuela': { lat: 6.4238, lng: -66.5897 },
'Turkey': { lat: 38.9637, lng: 35.2433 },
'Saudi Arabia': { lat: 23.8859, lng: 45.0792 },
'United Arab Emirates': { lat: 23.4241, lng: 53.8478 },
'Israel': { lat: 31.0461, lng: 34.8516 },
'Iran': { lat: 32.4279, lng: 53.6880 },
'Pakistan': { lat: 30.3753, lng: 69.3451 },
'Bangladesh': { lat: 23.6850, lng: 90.3563 },
'Greece': { lat: 39.0742, lng: 21.8243 },
'Poland': { lat: 51.9194, lng: 19.1451 },
'Netherlands': { lat: 52.1326, lng: 5.2913 },
'Belgium': { lat: 50.5039, lng: 4.4699 },
'Sweden': { lat: 60.1282, lng: 18.6435 },
'Norway': { lat: 60.4720, lng: 8.4689 },
'Finland': { lat: 61.9241, lng: 25.7482 },
'Denmark': { lat: 56.2639, lng: 9.5018 },
'Portugal': { lat: 39.3999, lng: -8.2245 },
'Austria': { lat: 47.5162, lng: 14.5501 },
'Switzerland': { lat: 46.8182, lng: 8.2275 },
'Czechia': { lat: 49.8175, lng: 15.4730 },
'Hungary': { lat: 47.1625, lng: 19.5033 },
'Romania': { lat: 45.9432, lng: 24.9668 },
'Ukraine': { lat: 48.3794, lng: 31.1656 },
'Kenya': { lat: -0.0236, lng: 37.9062 },
'Tanzania': { lat: -6.3690, lng: 34.8888 },
'Morocco': { lat: 31.7917, lng: -7.0926 },
'Algeria': { lat: 28.0339, lng: 1.6596 },
'Tunisia': { lat: 33.8869, lng: 9.5375 },
'Ghana': { lat: 7.3697, lng: -5.6789 },
'Ethiopia': { lat: 9.1450, lng: 40.4897 }
};
return coords[countryName] || null;
}

async function buildEarthScene(container, { interactive }) {
const width = container.clientWidth;
const height = container.clientHeight;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
camera.position.z = 3;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(width, height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
container.appendChild(renderer.domElement);

// === COUNTRY MARKERS ON GLOBE ===
const countryMarkers = [];
const markerGroup = new THREE.Group();
scene.add(markerGroup);

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
raycaster.params.Points.threshold = 0.1;

// Hover detection for markers (will be set in updateCountryMarkers)
let onMouseMove = null;

// === EARTH SPHERE (High Resolution) ===
const earthGeometry = new THREE.SphereGeometry(1, 256, 192);

const dayTexture = await loadEarthDayTexture();
const normalMap = createNormalMap();
const specularMap = createSpecularMap();

const earthMaterial = new THREE.MeshPhongMaterial({
map: dayTexture,
normalMap: normalMap,
normalScale: new THREE.Vector2(0.8, 0.8),
specularMap: specularMap,
specular: new THREE.Color(0x444444),
shininess: 25,
emissive: new THREE.Color(0x111111)
});

const globe = new THREE.Mesh(earthGeometry, earthMaterial);
scene.add(globe);

// === CLOUD LAYER ===
const cloudGeometry = new THREE.SphereGeometry(1.018, 128, 96);
const cloudTexture = createCloudTexture();
const cloudMaterial = new THREE.MeshLambertMaterial({
map: cloudTexture,
transparent: true,
opacity: 0.3,
depthWrite: false
});
const clouds = new THREE.Mesh(cloudGeometry, cloudMaterial);
scene.add(clouds);

// === ATMOSPHERE GLOW ===
const atmosphereGeometry = new THREE.SphereGeometry(1.08, 128, 96);
const atmosphereMaterial = new THREE.ShaderMaterial({
vertexShader: `
varying vec3 vNormal;
void main() {
vNormal = normalize(normalMatrix * normal);
gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,
fragmentShader: `
varying vec3 vNormal;
void main() {
float intensity = pow(0.7 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
gl_FragColor = vec4(0.3, 0.7, 1.0, 0.3) * intensity;
}
`,
blending: THREE.AdditiveBlending,
side: THREE.BackSide,
transparent: true,
depthWrite: false
});
const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
scene.add(atmosphere);

// === LIGHTING ===
// Sun (directional light)
const sun = new THREE.DirectionalLight(0xffffff, 1.8);
sun.position.set(10, 5, 8);
scene.add(sun);

const ambient = new THREE.AmbientLight(0x6b8db3, 0.5);
scene.add(ambient);

// Rim light (subtle blue glow from space)
const rimLight = new THREE.PointLight(0x00d9ff, 0.3);
rimLight.position.set(-10, -5, -8);
scene.add(rimLight);

// === STARFIELD IN SCENE ===
const starGeometry = new THREE.BufferGeometry();
const starCount = 2000;
const starPositions = new Float32Array(starCount * 3);

for (let i = 0; i < starCount; i++) {
const radius = 50 + Math.random() * 100;
const theta = Math.random() * Math.PI * 2;
const phi = Math.acos(Math.random() * 2 - 1);

starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
starPositions[i * 3 + 2] = radius * Math.cos(phi);
}

starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const starMaterial = new THREE.PointsMaterial({
color: 0xffffff,
size: 0.2,
sizeAttenuation: true,
opacity: 0.8,
transparent: true
});
const stars = new THREE.Points(starGeometry, starMaterial);
scene.add(stars);

// === ORBIT CONTROLS (if interactive) ===
let controls = null;
if (interactive) {
controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.rotateSpeed = 5;
controls.enablePan = false;
controls.minDistance = 1.5;
controls.maxDistance = 6;
controls.autoRotate = true;
controls.autoRotateSpeed = 10;
controls.enableZoom = true;
}

// === RESIZE HANDLER ===
function handleResize() {
const w = container.clientWidth;
const h = container.clientHeight;
camera.aspect = w / h;
camera.updateProjectionMatrix();
renderer.setSize(w, h);
}
window.addEventListener('resize', handleResize);

// === UPDATE COUNTRY MARKERS ===
function updateCountryMarkers() {
countryMarkers.forEach(m => markerGroup.remove(m));
countryMarkers.length = 0;

if (!COUNTRIES || COUNTRIES.length === 0) return;

COUNTRIES.forEach(country => {
let lat = parseFloat(country.latitude);
let lng = parseFloat(country.longitude);

if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
return;
}

const knownCoords = getCountryCoordinates(country.name);
if (knownCoords) {
lat = knownCoords.lat;
lng = knownCoords.lng;
}

const latRad = lat * Math.PI / 180;
const lngRad = lng * Math.PI / 180;

// Convert lat/lng to 3D position on sphere (correct projection)
const x = Math.cos(latRad) * Math.sin(lngRad);
const y = Math.sin(latRad);
const z = Math.cos(latRad) * Math.cos(lngRad);

const markerContainer = new THREE.Group();

const dotGeometry = new THREE.SphereGeometry(0.025, 16, 16);
const dotMaterial = new THREE.MeshBasicMaterial({
color: 0x00d9ff
});
const dot = new THREE.Mesh(dotGeometry, dotMaterial);
markerContainer.add(dot);

const auraGeometry = new THREE.SphereGeometry(0.04, 16, 16);
const auraMaterial = new THREE.MeshBasicMaterial({
color: 0x00d9ff,
transparent: true,
opacity: 0.3,
depthWrite: false
});
const aura = new THREE.Mesh(auraGeometry, auraMaterial);
markerContainer.add(aura);

markerContainer.position.set(x, y, z);
markerContainer.userData = {
countryId: country.id,
countryName: country.name,
aura: aura,
originalOpacity: 0.3,
isHovered: false
};
markerGroup.add(markerContainer);
countryMarkers.push(markerContainer);
});

if (onMouseMove) {
renderer.domElement.removeEventListener('mousemove', onMouseMove);
}

onMouseMove = (event) => {
const rect = renderer.domElement.getBoundingClientRect();
mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

raycaster.setFromCamera(mouse, camera);

countryMarkers.forEach(marker => {
if (marker.userData) {
const aura = marker.userData.aura;
if (aura) {
aura.material.opacity = marker.userData.originalOpacity;
aura.scale.set(1, 1, 1);
}
marker.userData.isHovered = false;
}
});

const intersects = raycaster.intersectObjects(countryMarkers, true);
if (intersects.length > 0) {
const marker = intersects[0].object.parent;
if (marker && marker.userData) {
const aura = marker.userData.aura;
if (aura) {
aura.material.opacity = 0.8;
aura.scale.set(1.5, 1.5, 1.5);
}
marker.userData.isHovered = true;
renderer.domElement.style.cursor = 'pointer';
}
} else {
renderer.domElement.style.cursor = 'auto';
}
};

renderer.domElement.addEventListener('mousemove', onMouseMove);
}

// === COUNTRY COORDINATE DATABASE ===
function getCountryCoordinates(countryName) {
return getCountryCoordinatesGlobal(countryName);
}

return { scene, camera, renderer, globe, clouds, controls, markerGroup, countryMarkers, updateCountryMarkers, onMouseMove, raycaster };
}

function initHomeGlobe() {
const container = document.getElementById('homeGlobeContainer');
if (!container) return;

buildEarthScene(container, { interactive: false }).then(({ scene, camera, renderer, globe, clouds }) => {
clouds.visible = false;

const markersInScene = scene.children.filter(child => child.userData?.isMarker);
markersInScene.forEach(marker => scene.remove(marker));

homeViewer = { scene, camera, renderer, globe };

let animId = null;

function animate() {
animId = requestAnimationFrame(animate);
globe.rotation.y += 0.0005;
renderer.render(scene, camera);
}
animate();

window.addEventListener('beforeunload', () => {
if (animId) cancelAnimationFrame(animId);
renderer.dispose();
});
});
}

function initExplorerGlobe() {
const container = document.getElementById('explorerGlobeContainer');
if (!container || explorerViewer) return;

buildEarthScene(container, { interactive: true }).then(({ scene, camera, renderer, globe, clouds, controls, markerGroup, countryMarkers, updateCountryMarkers }) => {
explorerViewer = { scene, camera, renderer, globe, controls, canvas: renderer.domElement };

const checkInterval = setInterval(() => {
if (COUNTRIES.length > 0) {
updateCountryMarkers();
clearInterval(checkInterval);
}
}, 100);

// === RAYCASTING FOR COUNTRY CLICKS ===
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let downPos = null;

renderer.domElement.addEventListener('pointerdown', (e) => {
downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (event) => {
if (downPos && Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y) > 5) {
downPos = null;
return;
}
downPos = null;

const rect = renderer.domElement.getBoundingClientRect();
mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

raycaster.setFromCamera(mouse, camera);

const markerIntersects = raycaster.intersectObjects(countryMarkers, true);
if (markerIntersects.length > 0) {
const clickedMarker = markerIntersects[0].object.parent;
if (clickedMarker && clickedMarker.userData && clickedMarker.userData.countryId) {
openModal(clickedMarker.userData.countryId);
return;
}
}

const globeIntersects = raycaster.intersectObject(globe);
if (globeIntersects.length > 0) {
const point = globeIntersects[0].point.clone();
globe.worldToLocal(point);
point.normalize();

const lat = Math.asin(Math.max(-1, Math.min(1, point.y))) * 180 / Math.PI;
const lng = Math.atan2(point.x, point.z) * 180 / Math.PI;

const closest = COUNTRIES.reduce((prev, curr) => {
const prevDist = Math.hypot(prev.latitude - lat, prev.longitude - lng);
const currDist = Math.hypot(curr.latitude - lat, curr.longitude - lng);
return currDist < prevDist ? curr : prev;
});

if (closest) openModal(closest.id);
}
});

// === AUTO-ROTATE CONTROL ===
controls.addEventListener('start', () => {
controls.autoRotate = false;
});
controls.addEventListener('end', () => {
clearTimeout(controls._resumeTimer);
controls._resumeTimer = setTimeout(() => {
controls.autoRotate = true;
}, 3000);
});

// === ANIMATION LOOP ===
let animId = null;

function animate() {
animId = requestAnimationFrame(animate);
clouds.rotation.y += 0.0004;
markerGroup.rotation.y += 0.0;
if (controls) controls.update();
renderer.render(scene, camera);
}
animate();

window.addEventListener('beforeunload', () => {
if (animId) cancelAnimationFrame(animId);
clearInterval(checkInterval);
renderer.dispose();
});
});
}

function fetchCountries() {
fetch(`${API_BASE_URL}/Countries`)
.then(res => {
if (!res.ok) throw new Error(`HTTP ${res.status}`);
return res.json();
})
.then(data => {
if (!Array.isArray(data)) throw new Error('Invalid response');

COUNTRIES = data.map(c => ({
id: c.id,
name: c.name || 'Unknown',
capital: c.capital || 'N/A',
region: c.region || 'Unknown',
population: c.population || 0,
language: c.language || 'N/A',
currency: c.currency || 'N/A',
area: c.area || 0,
latitude: c.latitude || 0,
longitude: c.longitude || 0,
flag: getCountryFlag(c.name)
}));
if (typeof onCountriesLoaded === 'function') onCountriesLoaded(COUNTRIES);
})
.catch(err => {
console.error(`[API] Error: ${err.message}`);
const grid = document.getElementById('countriesGrid');
if (grid) grid.innerHTML = `<div class="loading">טוען נתונים...</div>`;
});
}

// Hebrew country name mappings
const HEBREW_COUNTRY_NAMES = {
	'Afghanistan': 'אפגניסטן', 'Albania': 'אלבניה', 'Algeria': 'אלג\'יריה', 'Andorra': 'אנדורה',
	'Angola': 'אנגולה', 'Argentina': 'ארגנטינה', 'Armenia': 'ארמניה', 'Australia': 'אוסטרליה',
	'Austria': 'אוסטריה', 'Azerbaijan': 'אזרבייג\'ן', 'Bahamas': 'בהאמה', 'Bahrain': 'בחריין',
	'Bangladesh': 'בנגלדש', 'Barbados': 'ברבדוס', 'Belarus': 'בלורוסיה', 'Belgium': 'בלגיה',
	'Belize': 'בליז', 'Benin': 'בנין', 'Bhutan': 'בהוטן', 'Bolivia': 'בוליביה',
	'Bosnia and Herzegovina': 'בוסניה והרצגובינה', 'Botswana': 'בוצוואנה', 'Brazil': 'ברזיל',
	'Brunei': 'ברוניי', 'Bulgaria': 'בולגריה', 'Burkina Faso': 'בורקינה פאסו', 'Burundi': 'בורונדי',
	'Cambodia': 'קמבודיה', 'Cameroon': 'קמרון', 'Canada': 'קנדה', 'Cape Verde': 'כף ורדה',
	'Central African Republic': 'הרפובליקה המרכז-אפריקאית', 'Chad': 'צ\'אד', 'Chile': 'צ\'ילה', 'China': 'סין',
	'Colombia': 'קולומביה', 'Comoros': 'קומורוס', 'Congo': 'קונגו', 'Costa Rica': 'קוסטה ריקה',
	'Croatia': 'קרואטיה', 'Cuba': 'קובה', 'Cyprus': 'קפריסין', 'Czech Republic': 'צ\'כיה',
	'Czechia': 'צ\'כיה', 'Denmark': 'דנמרק', 'Djibouti': 'ג\'יבוטי', 'Dominica': 'דומיניקה',
	'Dominican Republic': 'הרפובליקה הדומיניקנית', 'Ecuador': 'אקוודור', 'Egypt': 'מצרים', 'El Salvador': 'אל סלוודור',
	'Equatorial Guinea': 'גיניאה המשוונית', 'Eritrea': 'אריתריאה', 'Estonia': 'אסטוניה', 'Ethiopia': 'אתיופיה',
	'Fiji': 'פיג\'י', 'Finland': 'פינלנד', 'France': 'צרפת', 'Gabon': 'גאבון',
	'Gambia': 'גמביה', 'Georgia': 'גיאורגיה', 'Germany': 'גרמניה', 'Ghana': 'גנה',
	'Greece': 'יוון', 'Grenada': 'גרנדה', 'Guatemala': 'גוואטמלה', 'Guinea': 'גיניאה',
	'Guinea-Bissau': 'גיניאה ביסאו', 'Guyana': 'גיאנה', 'Haiti': 'האיטי', 'Honduras': 'הונדורס',
	'Hungary': 'הונגריה', 'Iceland': 'איסלנד', 'India': 'הודו', 'Indonesia': 'אינדונזיה',
	'Iran': 'איראן', 'Iraq': 'עיראק', 'Ireland': 'אירלנד', 'Israel': 'ישראל',
	'Italy': 'איטליה', 'Jamaica': 'ג\'מייקה', 'Japan': 'יפן', 'Jordan': 'ירדן',
	'Kazakhstan': 'קזחסטן', 'Kenya': 'קניה', 'Kiribati': 'קיריבטי', 'Kuwait': 'כווית',
	'Kyrgyzstan': 'קירגיסטן', 'Laos': 'לאוס', 'Latvia': 'לטביה', 'Lebanon': 'לבנון',
	'Lesotho': 'לסוטו', 'Liberia': 'ליבריה', 'Libya': 'ליביה', 'Liechtenstein': 'ליכטנשטיין',
	'Lithuania': 'ליטואניה', 'Luxembourg': 'לוקסמבורג', 'Madagascar': 'מדגסקר', 'Malawi': 'מלאווי',
	'Malaysia': 'מלזיה', 'Maldives': 'מלדיביים', 'Mali': 'מאלי', 'Malta': 'מלטה',
	'Marshall Islands': 'איים מרשל', 'Mauritania': 'מאוריטניה', 'Mauritius': 'מאוריציוס', 'Mexico': 'מקסיקו',
	'Micronesia': 'מיקרונזיה', 'Moldova': 'מולדובה', 'Monaco': 'מונקו', 'Mongolia': 'מונגוליה',
	'Montenegro': 'מונטנגרו', 'Morocco': 'מרוקו', 'Mozambique': 'מוזמביק', 'Myanmar': 'מיאנמר',
	'Namibia': 'נמיביה', 'Nauru': 'נאורו', 'Nepal': 'נפאל', 'Netherlands': 'הולנד',
	'New Zealand': 'ניו זילנד', 'Nicaragua': 'ניקרגואה', 'Niger': 'ניז\'ר', 'Nigeria': 'ניגריה',
	'North Korea': 'קוריאה הצפונית', 'North Macedonia': 'מקדוניה הצפונית', 'Norway': 'נורוגיה', 'Oman': 'עומאן',
	'Pakistan': 'פקיסטן', 'Palau': 'פלאו', 'Palestine': 'פלסטין', 'Panama': 'פנמה',
	'Papua New Guinea': 'פפואה גיניאה החדשה', 'Paraguay': 'פרגוואי', 'Peru': 'פרו', 'Philippines': 'הפיליפינים',
	'Poland': 'פולין', 'Portugal': 'פורטוגל', 'Qatar': 'קטאר', 'Romania': 'רומניה',
	'Russia': 'רוסיה', 'Rwanda': 'רואנדה', 'Saint Kitts and Nevis': 'סנט קיטס וניביס', 'Saint Lucia': 'סנט לוציה',
	'Saint Vincent and the Grenadines': 'סנט וינסנט וגרנדינים', 'Samoa': 'סמואה', 'San Marino': 'סן מרינו',
	'Sao Tome and Principe': 'סאו טומה ופרינסיפה', 'Saudi Arabia': 'סעודיה', 'Senegal': 'סנגל',
	'Serbia': 'סרביה', 'Seychelles': 'סיישל', 'Sierra Leone': 'סיירה לאון', 'Singapore': 'סינגפור',
	'Slovakia': 'סלובקיה', 'Slovenia': 'סלובניה', 'Solomon Islands': 'איים שלמה', 'Somalia': 'סומליה',
	'South Africa': 'דרום אפריקה', 'South Korea': 'קוריאה הדרומית', 'South Sudan': 'דרום סודן', 'Spain': 'ספרד',
	'Sri Lanka': 'סרי לנקה', 'Sudan': 'סודן', 'Suriname': 'סורינם', 'Sweden': 'שוודיה',
	'Switzerland': 'שוויץ', 'Syria': 'סוריה', 'Taiwan': 'טייוואן', 'Tajikistan': 'טג\'יקיסטן',
	'Tanzania': 'טנזניה', 'Thailand': 'תאילנד', 'Timor-Leste': 'תימור המזרחית', 'Togo': 'טוגו',
	'Tonga': 'טונגה', 'Trinidad and Tobago': 'טרינידד וטובגו', 'Tunisia': 'תוניסיה', 'Turkey': 'טורקיה',
	'Turkmenistan': 'טורקמניסטן', 'Tuvalu': 'טובלו', 'Uganda': 'אוגנדה', 'Ukraine': 'אוקראינה',
	'United Arab Emirates': 'אמירויות הערב המאוחדות', 'United Kingdom': 'בריטניה', 'United States': 'ארצות הברית',
	'Uruguay': 'אורוגוואי', 'Uzbekistan': 'אוזבקיסטן', 'Vanuatu': 'ונואטו', 'Vatican City': 'הוותיקן',
	'Venezuela': 'ונצואלה', 'Vietnam': 'וייטנם', 'Yemen': 'תימן', 'Zambia': 'זמביה',
	'Zimbabwe': 'זימבבואה'
};

function getHebrewCountryName(englishName) {
	return HEBREW_COUNTRY_NAMES[englishName] || englishName;
}

function getCountryFlag(name) {
	const flags = {
		'Afghanistan': '🇦🇫', 'Albania': '🇦🇱', 'Algeria': '🇩🇿', 'Andorra': '🇦🇩',
		'Angola': '🇦🇴', 'Argentina': '🇦🇷', 'Armenia': '🇦🇲', 'Australia': '🇦🇺',
		'Austria': '🇦🇹', 'Azerbaijan': '🇦🇿', 'Bahamas': '🇧🇸', 'Bahrain': '🇧🇭',
		'Bangladesh': '🇧🇩', 'Barbados': '🇧🇧', 'Belarus': '🇧🇾', 'Belgium': '🇧🇪',
		'Belize': '🇧🇿', 'Benin': '🇧🇯', 'Bhutan': '🇧🇹', 'Bolivia': '🇧🇴',
		'Bosnia and Herzegovina': '🇧🇦', 'Botswana': '🇧🇼', 'Brazil': '🇧🇷',
		'Brunei': '🇧🇳', 'Bulgaria': '🇧🇬', 'Burkina Faso': '🇧🇫', 'Burundi': '🇧🇮',
		'Cambodia': '🇰🇭', 'Cameroon': '🇨🇲', 'Canada': '🇨🇦', 'Cape Verde': '🇨🇻',
		'Central African Republic': '🇨🇫', 'Chad': '🇹🇩', 'Chile': '🇨🇱', 'China': '🇨🇳',
		'Colombia': '🇨🇴', 'Comoros': '🇰🇲', 'Congo': '🇨🇬', 'Costa Rica': '🇨🇷',
		'Croatia': '🇭🇷', 'Cuba': '🇨🇺', 'Cyprus': '🇨🇾', 'Czech Republic': '🇨🇿',
		'Czechia': '🇨🇿', 'Denmark': '🇩🇰', 'Djibouti': '🇩🇯', 'Dominica': '🇩🇲',
		'Dominican Republic': '🇩🇴', 'Ecuador': '🇪🇨', 'Egypt': '🇪🇬', 'El Salvador': '🇸🇻',
		'Equatorial Guinea': '🇬🇶', 'Eritrea': '🇪🇷', 'Estonia': '🇪🇪', 'Ethiopia': '🇪🇹',
		'Fiji': '🇫🇯', 'Finland': '🇫🇮', 'France': '🇫🇷', 'Gabon': '🇬🇦',
		'Gambia': '🇬🇲', 'Georgia': '🇬🇪', 'Germany': '🇩🇪', 'Ghana': '🇬🇭',
		'Greece': '🇬🇷', 'Grenada': '🇬🇩', 'Guatemala': '🇬🇹', 'Guinea': '🇬🇳',
		'Guinea-Bissau': '🇬🇼', 'Guyana': '🇬🇾', 'Haiti': '🇭🇹', 'Honduras': '🇭🇳',
		'Hungary': '🇭🇺', 'Iceland': '🇮🇸', 'India': '🇮🇳', 'Indonesia': '🇮🇩',
		'Iran': '🇮🇷', 'Iraq': '🇮🇶', 'Ireland': '🇮🇪', 'Israel': '🇮🇱',
		'Italy': '🇮🇹', 'Jamaica': '🇯🇲', 'Japan': '🇯🇵', 'Jordan': '🇯🇴',
		'Kazakhstan': '🇰🇿', 'Kenya': '🇰🇪', 'Kiribati': '🇰🇮', 'Kuwait': '🇰🇼',
		'Kyrgyzstan': '🇰🇬', 'Laos': '🇱🇦', 'Latvia': '🇱🇻', 'Lebanon': '🇱🇧',
		'Lesotho': '🇱🇸', 'Liberia': '🇱🇷', 'Libya': '🇱🇾', 'Liechtenstein': '🇱🇮',
		'Lithuania': '🇱🇹', 'Luxembourg': '🇱🇺', 'Madagascar': '🇲🇬', 'Malawi': '🇲🇼',
		'Malaysia': '🇲🇾', 'Maldives': '🇲🇻', 'Mali': '🇲🇱', 'Malta': '🇲🇹',
		'Marshall Islands': '🇲🇭', 'Mauritania': '🇲🇷', 'Mauritius': '🇲🇺', 'Mexico': '🇲🇽',
		'Micronesia': '🇫🇲', 'Moldova': '🇲🇩', 'Monaco': '🇲🇨', 'Mongolia': '🇲🇳',
		'Montenegro': '🇲🇪', 'Morocco': '🇲🇦', 'Mozambique': '🇲🇿', 'Myanmar': '🇲🇲',
		'Namibia': '🇳🇦', 'Nauru': '🇳🇷', 'Nepal': '🇳🇵', 'Netherlands': '🇳🇱',
		'New Zealand': '🇳🇿', 'Nicaragua': '🇳🇮', 'Niger': '🇳🇪', 'Nigeria': '🇳🇬',
		'North Korea': '🇰🇵', 'North Macedonia': '🇲🇰', 'Norway': '🇳🇴', 'Oman': '🇴🇲',
		'Pakistan': '🇵🇰', 'Palau': '🇵🇼', 'Palestine': '🇵🇸', 'Panama': '🇵🇦',
		'Papua New Guinea': '🇵🇬', 'Paraguay': '🇵🇾', 'Peru': '🇵🇪', 'Philippines': '🇵🇭',
		'Poland': '🇵🇱', 'Portugal': '🇵🇹', 'Qatar': '🇶🇦', 'Romania': '🇷🇴',
		'Russia': '🇷🇺', 'Rwanda': '🇷🇼', 'Saint Kitts and Nevis': '🇰🇳', 'Saint Lucia': '🇱🇨',
		'Saint Vincent and the Grenadines': '🇻🇨', 'Samoa': '🇼🇸', 'San Marino': '🇸🇲',
		'Sao Tome and Principe': '🇸🇹', 'Saudi Arabia': '🇸🇦', 'Senegal': '🇸🇳',
		'Serbia': '🇷🇸', 'Seychelles': '🇸🇨', 'Sierra Leone': '🇸🇱', 'Singapore': '🇸🇬',
		'Slovakia': '🇸🇰', 'Slovenia': '🇸🇮', 'Solomon Islands': '🇸🇧', 'Somalia': '🇸🇴',
		'South Africa': '🇿🇦', 'South Korea': '🇰🇷', 'South Sudan': '🇸🇸', 'Spain': '🇪🇸',
		'Sri Lanka': '🇱🇰', 'Sudan': '🇸🇩', 'Suriname': '🇸🇷', 'Sweden': '🇸🇪',
		'Switzerland': '🇨🇭', 'Syria': '🇸🇾', 'Taiwan': '🇹🇼', 'Tajikistan': '🇹🇯',
		'Tanzania': '🇹🇿', 'Thailand': '🇹🇭', 'Timor-Leste': '🇹🇱', 'Togo': '🇹🇬',
		'Tonga': '🇹🇴', 'Trinidad and Tobago': '🇹🇹', 'Tunisia': '🇹🇳', 'Turkey': '🇹🇷',
		'Turkmenistan': '🇹🇲', 'Tuvalu': '🇹🇻', 'Uganda': '🇺🇬', 'Ukraine': '🇺🇦',
		'United Arab Emirates': '🇦🇪', 'United Kingdom': '🇬🇧', 'United States': '🇺🇸',
		'Uruguay': '🇺🇾', 'Uzbekistan': '🇺🇿', 'Vanuatu': '🇻🇺', 'Vatican City': '🇻🇦',
		'Venezuela': '🇻🇪', 'Vietnam': '🇻🇳', 'Yemen': '🇾🇪', 'Zambia': '🇿🇲',
		'Zimbabwe': '🇿🇼'
	};
	return flags[name] || '🌍';
}

function formatNumber(num) {
if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
return num.toString();
}

function openModal(countryId) {
const country = COUNTRIES.find(c => c.id === countryId);
if (!country) return;

const modal = document.getElementById('countryModal');
const body = document.getElementById('modalBody');

const actionButtons = !currentUser ? '' : `
<div class="modal-actions">
<button class="btn btn-primary btn-small" onclick="markCountryVisited(${country.id})">✓ ביקרתי</button>
<button class="btn btn-secondary btn-small" onclick="markCountryWantToVisit(${country.id})">♥ רוצה לבקר</button>
</div>
`;

body.innerHTML = `
<div class="modal-header">
<span class="modal-flag">${country.flag}</span>
<h2 class="modal-title">${getHebrewCountryName(country.name)}</h2>
<p class="modal-region">${country.region}</p>
</div>

<div class="modal-stats">
<div class="modal-stat">
<div class="modal-stat-label">בירה</div>
<div class="modal-stat-value">${country.capital}</div>
</div>
<div class="modal-stat">
<div class="modal-stat-label">אוכלוסייה</div>
<div class="modal-stat-value">${formatNumber(country.population)}</div>
</div>
<div class="modal-stat">
<div class="modal-stat-label">שטח</div>
<div class="modal-stat-value">${formatNumber(country.area)} km²</div>
</div>
<div class="modal-stat">
<div class="modal-stat-label">שפה</div>
<div class="modal-stat-value">${country.language}</div>
</div>
<div class="modal-stat">
<div class="modal-stat-label">מטבע</div>
<div class="modal-stat-value">${country.currency}</div>
</div>
<div class="modal-stat">
<div class="modal-stat-label">אזור</div>
<div class="modal-stat-value">${country.region}</div>
</div>
</div>
${actionButtons}
`;

modal.classList.add('active');
}

function closeModal() {
document.getElementById('countryModal').classList.remove('active');
}

async function markCountryVisited(countryId) {
if (!currentUser) return alert('אנא התחברו קודם');
await API.addCountryToList(currentUser.id, countryId, 'visited');
alert('✓ נוסף לביקורים שלך');
closeModal();
}

async function markCountryWantToVisit(countryId) {
if (!currentUser) return alert('אנא התחברו קודם');
await API.addCountryToList(currentUser.id, countryId, 'wantToVisit');
alert('♥ נוסף לרשימת רצויים');
closeModal();
}

async function loadCountryInfo(country) {
const advisorContent = document.getElementById('aiAdvisorContent');
if (!advisorContent) return;

if (!GROQ_API_KEY || GROQ_API_KEY === 'YOUR_GROQ_API_KEY_HERE') {
advisorContent.innerHTML = `
<h3>📍 ${getHebrewCountryName(country.name)}</h3>
<p><strong>בירה:</strong> ${country.capital}</p>
<p><strong>אזור:</strong> ${country.region}</p>
<p><strong>אוכלוסייה:</strong> ${formatNumber(country.population)}</p>
<p><strong>שפה:</strong> ${country.language}</p>
<p><strong>מטבע:</strong> ${country.currency}</p>
<p style="margin-top: 1rem; font-size: 0.9rem; color: var(--text-dim);">💡 <em>AI Travel Tips דורש GROQ API key בconfig.js</em></p>
`;
return;
}

advisorContent.innerHTML = '<p class="placeholder">⏳ טוען מידע...</p>';

try {
const advisor = new GroqTravelAdvisor(GROQ_API_KEY);
const narrative = await advisor.generateCountryNarrative(country);
const tips = await advisor.generateTravelTips(country.name);

advisorContent.innerHTML = `
<div style="margin-bottom: 2rem;">
<h3 style="color: var(--primary); margin-bottom: 1rem;">📍 אודות ${getHebrewCountryName(country.name)}</h3>
<p style="line-height: 1.8; color: var(--text-light);">${narrative}</p>
</div>

<div style="border-top: 1px solid var(--border); padding-top: 1.5rem;">
<h3 style="color: var(--accent); margin-bottom: 1rem;">✈️ טיפים לטיול חכם</h3>
<div style="white-space: pre-wrap; font-size: 0.95rem; line-height: 1.8; color: var(--text-light);">${tips}</div>
</div>
`;
} catch (err) {
console.error('AI Advisor error:', err);
advisorContent.innerHTML = `<p class="placeholder">❌ שגיאה בטעינת מידע. בדוק את ה-API key.</p>`;
}
}

document.getElementById('countryModal').addEventListener('click', (e) => {
if (e.target.id === 'countryModal') closeModal();
});

/* switchTab is now in pages.js - removed duplicate here */

function setupSearch() {
// Search is now handled in pages.js with the new tree view
const searchInput = document.getElementById('searchInput');
const regionFilter = document.getElementById('regionFilter');

if (!searchInput || !regionFilter) {
// New filter system is in use, skip setup
return;
}

function filterCountries() {
const query = searchInput.value.toLowerCase();
const region = regionFilter.value;

const filtered = COUNTRIES.filter(c => {
const matchesSearch = c.name.toLowerCase().includes(query) || c.capital.toLowerCase().includes(query);
const matchesRegion = !region || c.region === region;
return matchesSearch && matchesRegion;
});

renderCountries(filtered);
}

searchInput.addEventListener('input', filterCountries);
regionFilter.addEventListener('change', filterCountries);
}

function showAuthModal() {
document.getElementById('authModal').classList.add('active');
switchAuthMode('login');
}

function closeAuthModal() {
const modal = document.getElementById('authModal');
modal.classList.remove('active');

document.getElementById('loginEmail').value = '';
document.getElementById('loginPassword').value = '';
document.getElementById('registerName').value = '';
document.getElementById('registerEmail').value = '';
document.getElementById('registerPassword').value = '';
document.getElementById('registerConfirm').value = '';
}

function switchAuthMode(mode) {
const userForm = document.getElementById('userAuthForm');
const registerForm = document.getElementById('registerForm');

if (mode === 'login') {
userForm.style.display = 'flex';
registerForm.style.display = 'none';
} else {
userForm.style.display = 'none';
registerForm.style.display = 'flex';
}
}

function switchAuthTab(tab) {
const userForm = document.getElementById('userAuthForm');
const adminForm = document.getElementById('adminAuthForm');
const userBtn = document.querySelectorAll('.auth-tab-btn')[0];
const adminBtn = document.querySelectorAll('.auth-tab-btn')[1];

if (tab === 'user') {
userForm.style.display = 'flex';
adminForm.style.display = 'none';
userBtn.classList.add('active');
adminBtn.classList.remove('active');
} else {
userForm.style.display = 'none';
adminForm.style.display = 'flex';
userBtn.classList.remove('active');
adminBtn.classList.add('active');
}
}

async function handleLogin() {
const email = document.getElementById('loginEmail').value;
const password = document.getElementById('loginPassword').value;

if (!email || !password) {
alert('אנא מלא את כל השדות');
return;
}

try {
const response = await fetch(`${API_BASE_URL}/Auth/Login`, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ email, password })
});

const data = await response.json();
if (!response.ok) {
alert(data.message || `ההתחברות נכשלה (${response.status})`);
return;
}

authToken = data.token;
currentUser = data.user;

localStorage.setItem('authToken', authToken);
localStorage.setItem('currentUser', JSON.stringify(currentUser));
if (currentUser.role === 'Admin') {
showAdminWelcome();
}

updateAuthUI();
closeAuthModal();
} catch (err) {
console.error('Login error:', err);
alert('שגיאת חיבור: ' + err.message);
}
}

async function handleRegister() {
const username = document.getElementById('registerName').value;
const email = document.getElementById('registerEmail').value;
const password = document.getElementById('registerPassword').value;
const confirm = document.getElementById('registerConfirm').value;

if (!username || !email || !password || !confirm) {
alert('אנא מלא את כל השדות');
return;
}

if (password !== confirm) {
alert('הסיסמאות אינן תואמות');
return;
}

try {
const response = await fetch(`${API_BASE_URL}/Auth/Register`, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ username, email, password })
});

if (!response.ok) {
const error = await response.json();
alert(error.message || 'ההרשמה נכשלה');
return;
}

const data = await response.json();
authToken = data.token;
currentUser = data.user;

localStorage.setItem('authToken', authToken);
localStorage.setItem('currentUser', JSON.stringify(currentUser));

updateAuthUI();
closeAuthModal();
} catch (err) {
console.error('Register error:', err);
alert('שגיאת חיבור. אנא נסה שוב.');
}
}

async function handleAdminLogin() {
const email = document.getElementById('adminEmail').value;
const password = document.getElementById('adminPassword').value;

if (!email || !password) {
alert('אנא מלא את פרטי המנהל');
return;
}

try {
const response = await fetch(`${API_BASE_URL}/Auth/Login`, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ email, password })
});

const data = await response.json();
if (!response.ok) {
alert(data.message || `ההתחברות נכשלה (${response.status})`);
return;
}

authToken = data.token;
currentUser = data.user;

if (currentUser.role !== 'Admin') {
alert('לחשבון זה אין הרשאות מנהל');
return;
}

localStorage.setItem('authToken', authToken);
localStorage.setItem('currentUser', JSON.stringify(currentUser));
showAdminWelcome();
updateAuthUI();
closeAuthModal();
} catch (err) {
console.error('Admin login error:', err);
alert('שגיאת חיבור: ' + err.message);
}
}

function logout() {
currentUser = null;
authToken = null;
localStorage.removeItem('currentUser');
localStorage.removeItem('authToken');
updateAuthUI();
}

function handleLogout() {
if (confirm('האם אתה בטוח שברצונך להתנתק?')) {
logout();
switchTab('home');
alert('התנתקת בהצלחה');
}
}

function checkAuthStatus() {
const storedToken = localStorage.getItem('authToken');
const stored = localStorage.getItem('currentUser');

if (storedToken && stored) {
authToken = storedToken;
currentUser = JSON.parse(stored);
}
updateAuthUI();
}

function updateAuthUI() {
const authBtn = document.getElementById('authBtn');
const logoutBtn = document.getElementById('logoutBtn');
const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');
const adminTab = document.querySelector('[data-tab="admin"]');

if (currentUser) {
authBtn.textContent = currentUser.name;
authBtn.onclick = () => switchTab('profile');
logoutBtn.style.display = 'block';
profileName.textContent = currentUser.name;
profileEmail.textContent = currentUser.email;

if (currentUser.role === 'Admin' && adminTab) {
adminTab.style.display = 'inline-block';
} else if (adminTab) {
adminTab.style.display = 'none';
}
} else {
authBtn.textContent = 'התחברות';
authBtn.onclick = showAuthModal;
logoutBtn.style.display = 'none';
profileName.textContent = 'משתמש אורח';
profileEmail.textContent = 'לא מחובר';

if (adminTab) {
adminTab.style.display = 'none';
}
}
}

function handleUpdateProfile() {
const newUsername = prompt('שם משתמש חדש:', currentUser.name);
if (!newUsername) return;

const newEmail = prompt('דוא"ל חדש:', currentUser.email);
if (!newEmail) return;

alert('עדכון פרופיל - אין אינטגרציה עם API בשלב הבא');
}

function showAdminWelcome() {
const modal = document.getElementById('adminWelcomeModal');
const userName = document.getElementById('welcomeUserName');

userName.textContent = `Welcome Admin, ${currentUser.name}!`;
modal.classList.add('show');
}

let worldFlipGameState = {
currentRound: 0,
totalRounds: 5,
userScore: 0,
aiScore: 0,
selectedCountry: null,
aiChoice: null,
gameActive: false,
};

/* World Flip handlers moved to world-flip-handlers.js - removed duplicate here */

function showWorldFlipGameModal() {
const modal = document.getElementById('worldFlipGameModal');
modal.style.display = 'flex';
modal.classList.add('show');
}

function closeWorldFlipGameModal() {
const modal = document.getElementById('worldFlipGameModal');
modal.classList.remove('show');
setTimeout(() => {
modal.style.display = 'none';
}, 300);
}

let waGameState = {
currentCountryIndex: 0,
currentQuestionIndex: 0,
userScore: 0,
aiScore: 0,
visitedCountries: [],
};

function initWorldAdventureGame() {
waGameState = {
currentCountryIndex: 0,
currentQuestionIndex: 0,
userScore: 0,
aiScore: 0,
visitedCountries: [],
};
renderWorldAdventureScreen();
}

function renderWorldAdventureScreen() {
const container = document.getElementById('worldflipGame');
const countryKey = WORLD_ADVENTURE_ORDER[waGameState.currentCountryIndex];
const countryData = WORLD_ADVENTURE_COUNTRIES[countryKey];

if (!countryData) {
container.innerHTML = `
<div class="wa-end-screen">
<h1>עולם ההרפתקאות הסתיים!</h1>
<div class="wa-final-stats">
<div>אתה: ${waGameState.userScore} נקודות</div>
<div>בוט: ${waGameState.aiScore} נקודות</div>
</div>
<h2>${waGameState.userScore > waGameState.aiScore ? 'אתה זכית!' : 'הבוט זכה!'}</h2>
<button class="btn btn-primary" onclick="initWorldAdventureGame()">שחק שוב</button>
<button class="btn btn-secondary" onclick="closeWorldFlipGameModal()">יציאה</button>
</div>
`;
return;
}

const question = countryData.pois[waGameState.currentQuestionIndex].question;

container.innerHTML = `
<div class="wa-game-screen">
<div class="wa-header">
<span class="wa-country">${countryData.flag} ${countryData.name}</span>
<span class="wa-round">שאלה ${waGameState.currentQuestionIndex + 1}/5</span>
</div>

<div class="wa-question">
<h2>${question.text}</h2>
</div>

<div class="wa-choices">
${question.choices.map((choice, idx) => `
<button class="wa-choice-btn" onclick="waAnswerQuestion(${idx})">
${choice}
</button>
`).join('')}
</div>

<div class="wa-scores">
<span>אתה: ${waGameState.userScore} | בוט: ${waGameState.aiScore}</span>
</div>
</div>
`;
}

function waAnswerQuestion(chosenIdx) {
const countryKey = WORLD_ADVENTURE_ORDER[waGameState.currentCountryIndex];
const countryData = WORLD_ADVENTURE_COUNTRIES[countryKey];
const question = countryData.pois[waGameState.currentQuestionIndex].question;

const userCorrect = chosenIdx === question.correctIndex ? 1 : 0;
const aiErrors = Math.random() < 0.2 ? 0 : Math.random() < 0.75 ? 1 : 3;
const aiCorrect = aiErrors === 0 ? 1 : 0;

waGameState.userScore += userCorrect;
waGameState.aiScore += aiCorrect;

const container = document.getElementById('worldflipGame');
const resultText = userCorrect ? 'נכון!' : `טעות! התשובה הנכונה היא: ${question.choices[question.correctIndex]}`;
container.innerHTML = `
<div class="wa-result-screen">
<h2>${resultText}</h2>
<p>אתה: +${userCorrect} | בוט: +${aiCorrect}</p>
<button class="btn btn-primary" onclick="waNextQuestion()">הבא</button>
</div>
`;
}

function waNextQuestion() {
waGameState.currentQuestionIndex++;
const countryData = WORLD_ADVENTURE_COUNTRIES[WORLD_ADVENTURE_ORDER[waGameState.currentCountryIndex]];

if (waGameState.currentQuestionIndex >= 5) {
waGameState.currentCountryIndex++;
waGameState.currentQuestionIndex = 0;
}

renderWorldAdventureScreen();
}

function closeAdminWelcome() {
const modal = document.getElementById('adminWelcomeModal');
modal.classList.remove('show');
}

/* Admin panel moved to pages.js (loadAdminPage) - removed duplicate here */

document.getElementById('countryModal')?.addEventListener('click', (e) => {
if (e.target.id === 'countryModal') closeModal();
});

document.getElementById('authModal')?.addEventListener('click', (e) => {
if (e.target.id === 'authModal') closeAuthModal();
});





