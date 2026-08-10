let advancedGlobeInstance = null;
let currentHoveredCountry = null;
let hoverLabel = null;
let countryPolygons = {};
let geojsonCountries = {};

function initAdvancedGlobeGL() {
    const container = document.getElementById('advancedGlobeContainer');
    if (!container) {
        console.error('❌ Container not found');
        return;
    }

    container.innerHTML = '';

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (width === 0 || height === 0) {
        console.warn('⚠️ Container has no dimensions, retrying...');
        setTimeout(initAdvancedGlobeGL, 200);
        return;
    }

    try {
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x050810);

        const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 2000);
        camera.position.z = 3.5;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setSize(width, height);
        renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(renderer.domElement);

        const geometry = new THREE.SphereGeometry(2, 256, 256);
        const material = new THREE.MeshPhongMaterial({
            color: 0x001a4d,
            shininess: 120,
            emissive: 0x000a2e
        });

        const sphere = new THREE.Mesh(geometry, material);
        scene.add(sphere);

        const atmosphereGeometry = new THREE.SphereGeometry(2.15, 128, 128);
        const atmosphereMaterial = new THREE.MeshBasicMaterial({
            color: 0x1a7fa0,
            transparent: true,
            opacity: 0.25,
            side: THREE.BackSide
        });
        const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
        scene.add(atmosphere);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
        directionalLight.position.set(5, 3, 5);
        scene.add(directionalLight);

        const ambientLight = new THREE.AmbientLight(0x888888, 0.9);
        scene.add(ambientLight);

        const starsGeometry = new THREE.BufferGeometry();
        const starsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.08,
            transparent: true,
            opacity: 0.9
        });

        const starsVertices = [];
        for (let i = 0; i < 3000; i++) {
            const x = (Math.random() - 0.5) * 400;
            const y = (Math.random() - 0.5) * 400;
            const z = (Math.random() - 0.5) * 400;
            starsVertices.push(x, y, z);
        }

        starsGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(starsVertices), 3));
        const stars = new THREE.Points(starsGeometry, starsMaterial);
        scene.add(stars);

        const controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.autoRotate = false;
        controls.enableZoom = true;
        controls.enablePan = false;
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.minDistance = 2.5;
        controls.maxDistance = 8;

        camera.position.z = 4;

        // Groups
        const borderGroup = new THREE.Group();
        const labelsGroup = new THREE.Group();
        scene.add(borderGroup);
        scene.add(labelsGroup);

        // Store instance
        advancedGlobeInstance = {
            scene,
            camera,
            renderer,
            controls,
            borderGroup,
            labelsGroup,
            sphere,
            container,
            raycaster: new THREE.Raycaster(),
            mouse: new THREE.Vector3()
        };

        console.log('🌍 Loading GeoJSON with all countries...');
        loadAllCountriesBorders(borderGroup, labelsGroup);

        if (allCountries.length === 0) {
            API.getAllCountries().then(countries => {
                allCountries = countries;
                console.log(`✅ Loaded ${countries.length} countries from Backend for info`);
            }).catch(err => {
                console.warn('⚠️ Could not load Backend countries:', err);
            });
        }

        let animId;
        function animate() {
            animId = requestAnimationFrame(animate);
            controls.update();

            labelsGroup.children.forEach(label => {
                label.quaternion.copy(camera.quaternion);
            });

            renderer.render(scene, camera);
        }
        animate();

        renderer.domElement.addEventListener('mousemove', (event) => {
            onMouseMove(event, renderer, camera);
        });

        renderer.domElement.addEventListener('click', (event) => {
            onMouseClick(event, renderer, camera);
        });

        const handleResize = () => {
            const newWidth = container.clientWidth;
            const newHeight = container.clientHeight;
            if (newWidth > 0 && newHeight > 0) {
                camera.aspect = newWidth / newHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(newWidth, newHeight);
            }
        };
        window.addEventListener('resize', handleResize);

        console.log('✅ Advanced globe initialized successfully!');
    } catch (err) {
        console.error('❌ Error creating advanced globe:', err);
        container.innerHTML = `<div style="color: #ff6b6b; padding: 2rem; text-align: center;">
            <p>⚠️ שגיאה בטעינת הגלובוס</p>
            <p>${err.message}</p>
        </div>`;
    }
}

function latLngTo3D(lat, lng, radius = 2) {
    const latRad = lat * Math.PI / 180;
    const lngRad = lng * Math.PI / 180;

    const x = radius * Math.cos(latRad) * Math.sin(lngRad);
    const y = radius * Math.sin(latRad);
    const z = radius * Math.cos(latRad) * Math.cos(lngRad);

    return new THREE.Vector3(x, y, z);
}

const colorPalette = [
    '#ff3333', '#ff6633', '#ff9933', '#ffcc33', '#ffff33',
    '#ccff33', '#99ff33', '#66ff33', '#33ff33', '#33ff66',
    '#33ff99', '#33ffcc', '#33ffff', '#33ccff', '#3399ff',
    '#3366ff', '#3333ff', '#6633ff', '#9933ff', '#cc33ff',
    '#ff33ff', '#ff33cc', '#ff3399', '#ff3366', '#ff6666',
    '#ff9966', '#ffcc66', '#ffff66', '#ccffcc', '#99ffcc',
    '#66ffcc', '#33ffff', '#33cccc', '#3399cc', '#3366cc',
    '#3333cc', '#6633cc', '#9933cc', '#cc33cc', '#ff33ff',
];

function getColorForCountry(countryName, index) {
    if (GLOBE_COUNTRIES[countryName]) {
        return GLOBE_COUNTRIES[countryName].color;
    }
    return colorPalette[index % colorPalette.length];
}

function loadAllCountriesBorders(borderGroup, labelsGroup) {
    fetch('https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson')
        .then(res => res.json())
        .then(geojson => {
            console.log(`📍 Processing ${geojson.features.length} GeoJSON features...`);

            let colorIndex = 0;
            let borderCount = 0;

            geojson.features.forEach(feature => {
                let countryName = feature.properties.ADMIN || feature.properties.name;
                const geometry = feature.geometry;

                if (!countryName || !geometry) return;

                const centroid = getFeatureCentroid(feature);
                const color = getColorForCountry(countryName, colorIndex);

                if (!geojsonCountries[countryName]) {
                    geojsonCountries[countryName] = {
                        name: countryName,
                        lat: centroid.lat,
                        lng: centroid.lng,
                        color: color
                    };
                }

                if (geometry.type === 'Polygon') {
                    processPolygon(geometry.coordinates[0], countryName, color, borderGroup);
                    borderCount++;
                } else if (geometry.type === 'MultiPolygon') {
                    geometry.coordinates.forEach(polygon => {
                        processPolygon(polygon[0], countryName, color, borderGroup);
                        borderCount++;
                    });
                }

                if (!labelsGroup.children.find(l => l.userData.countryName === countryName)) {
                    const pos = latLngTo3D(centroid.lat, centroid.lng, 2.15);
                    addCountryLabel(countryName, pos, labelsGroup);
                }

                colorIndex++;
            });

            console.log(`✅ Loaded ${geojson.features.length} countries, ${borderCount} border polygons, ${labelsGroup.children.length} labels`);
        })
        .catch(err => {
            console.error('❌ Could not load GeoJSON borders:', err);
        });
}

function getFeatureCentroid(feature) {
    if (feature.geometry.type === 'Polygon') {
        const coords = feature.geometry.coordinates[0];
        let sumLat = 0, sumLng = 0;
        coords.forEach(coord => {
            sumLng += coord[0];
            sumLat += coord[1];
        });
        return {
            lat: sumLat / coords.length,
            lng: sumLng / coords.length
        };
    } else if (feature.geometry.type === 'MultiPolygon') {
        const coords = feature.geometry.coordinates[0][0];
        let sumLat = 0, sumLng = 0;
        coords.forEach(coord => {
            sumLng += coord[0];
            sumLat += coord[1];
        });
        return {
            lat: sumLat / coords.length,
            lng: sumLng / coords.length
        };
    }
    return { lat: 0, lng: 0 };
}

function processPolygon(ring, countryName, color, borderGroup) {
    const positions = [];
    const indices = [];

    for (let i = 0; i < ring.length; i++) {
        const p = latLngTo3D(ring[i][1], ring[i][0], 2.01);
        positions.push(p.x, p.y, p.z);
    }

    if (ring.length >= 3) {
        for (let i = 1; i < ring.length - 1; i++) {
            indices.push(0, i, i + 1);
        }
    }

    const fillGeometry = new THREE.BufferGeometry();
    fillGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
    fillGeometry.setIndex(new THREE.BufferAttribute(new Uint16Array(indices), 1));

    const fillMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.4,
        side: THREE.DoubleSide,
        wireframe: false
    });

    const fillMesh = new THREE.Mesh(fillGeometry, fillMaterial);
    fillMesh.userData.countryName = countryName;
    fillMesh.userData.color = color;
    borderGroup.add(fillMesh);

    if (!countryPolygons[countryName]) {
        countryPolygons[countryName] = [];
    }
    countryPolygons[countryName].push(fillMesh);

    const linePositions = [];
    for (let i = 0; i < ring.length - 1; i++) {
        const p1 = latLngTo3D(ring[i][1], ring[i][0], 2.011);
        const p2 = latLngTo3D(ring[i + 1][1], ring[i + 1][0], 2.011);

        linePositions.push(p1.x, p1.y, p1.z);
        linePositions.push(p2.x, p2.y, p2.z);
    }

    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position',
        new THREE.BufferAttribute(new Float32Array(linePositions), 3)
    );

    const lineMaterial = new THREE.LineBasicMaterial({
        color: color,
        linewidth: 2,
        fog: false,
        transparent: true,
        opacity: 0.8
    });

    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    lines.userData.countryName = countryName;
    borderGroup.add(lines);
}

function addCountryLabel(countryName, position, labelsGroup) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#00ff9d';
    ctx.lineWidth = 3;
    ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);

    ctx.fillStyle = '#00ff9d';
    ctx.font = 'bold 36px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const textSize = ctx.measureText(countryName).width;
    if (textSize > canvas.width - 20) {
        ctx.font = 'bold 24px Arial';
    }

    ctx.fillText(countryName, canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide
    });

    const geometry = new THREE.PlaneGeometry(1, 0.5);
    const label = new THREE.Mesh(geometry, material);
    label.position.copy(position);
    label.scale.set(0.015, 0.015, 0.015);
    label.userData.countryName = countryName;

    labelsGroup.add(label);
}

function onMouseMove(event, renderer, camera) {
    if (!advancedGlobeInstance) return;

    const rect = renderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);

    let hoveredCountryName = null;

    for (const [countryName, meshes] of Object.entries(countryPolygons)) {
        const intersects = raycaster.intersectObjects(meshes);

        if (intersects.length > 0) {
            hoveredCountryName = countryName;
            break;
        }
    }

    if (hoveredCountryName) {
        if (hoveredCountryName !== currentHoveredCountry) {
            if (currentHoveredCountry && countryPolygons[currentHoveredCountry]) {
                countryPolygons[currentHoveredCountry].forEach(mesh => {
                    mesh.material.opacity = 0.4;
                });
            }

            currentHoveredCountry = hoveredCountryName;

            if (countryPolygons[currentHoveredCountry]) {
                countryPolygons[currentHoveredCountry].forEach(mesh => {
                    mesh.material.opacity = 0.8;
                });
            }

            renderer.domElement.style.cursor = 'pointer';
            showCountryLabel(currentHoveredCountry, event.clientX, event.clientY);
        }
    } else {
        if (currentHoveredCountry) {
            if (countryPolygons[currentHoveredCountry]) {
                countryPolygons[currentHoveredCountry].forEach(mesh => {
                    mesh.material.opacity = 0.4;
                });
            }

            currentHoveredCountry = null;
        }

        renderer.domElement.style.cursor = 'grab';
        hideCountryLabel();
    }
}

function onMouseClick(event, renderer, camera) {
    if (!currentHoveredCountry) {
        return;
    }

    console.log(`🔍 Clicked: ${currentHoveredCountry}`);

    // Find country in allCountries array from Backend
    let country = allCountries.find(c => c.name === currentHoveredCountry);

    if (!country) {
        country = allCountries.find(c => c.name.toLowerCase() === currentHoveredCountry.toLowerCase());
    }

    if (!country) {
        // Try substring match
        country = allCountries.find(c =>
            c.name.toLowerCase().includes(currentHoveredCountry.toLowerCase()) ||
            currentHoveredCountry.toLowerCase().includes(c.name.toLowerCase())
        );
    }

    if (country) {
        console.log(`✅ Found: ${country.name}`);
        openModal(country.id);
        loadCountryInfo(country);
    } else {
        console.log(`ℹ️ ${currentHoveredCountry} not in Backend - no modal`);
    }
}

function showCountryLabel(countryName, x, y) {
    if (!hoverLabel) {
        hoverLabel = document.createElement('div');
        hoverLabel.style.position = 'fixed';
        hoverLabel.style.background = 'rgba(0, 0, 0, 0.95)';
        hoverLabel.style.color = '#00ff9d';
        hoverLabel.style.padding = '12px 18px';
        hoverLabel.style.borderRadius = '8px';
        hoverLabel.style.border = '2px solid #00ff9d';
        hoverLabel.style.fontSize = '16px';
        hoverLabel.style.fontWeight = 'bold';
        hoverLabel.style.pointerEvents = 'none';
        hoverLabel.style.zIndex = '10000';
        hoverLabel.style.boxShadow = '0 4px 16px rgba(0, 255, 157, 0.3)';
        hoverLabel.style.whiteSpace = 'nowrap';
        document.body.appendChild(hoverLabel);
    }

    hoverLabel.textContent = countryName;
    hoverLabel.style.left = (x + 15) + 'px';
    hoverLabel.style.top = (y + 15) + 'px';
    hoverLabel.style.display = 'block';
}

function hideCountryLabel() {
    if (hoverLabel) {
        hoverLabel.style.display = 'none';
    }
}
