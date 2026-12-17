import * as THREE from 'three';

// ============================================================================
// 0. YOUR PORTFOLIO CONTENT (EDIT / ADD PROJECTS & BLOG POSTS HERE!)
// ============================================================================
const PORTFOLIO_DATA = {
    about: {
        kicker: "1.  ABOUT ME",
        title: " Karthik Vallamsetty aka Kayes Solarix.",
        lead: "2nd-year Computer Science student passionate about building high-performance software systems, AI-driven tools.",
        paragraphs: [
            "Whether architecting low-latency backend engines in C++ and Python or scouting high-altitude mountain trails with a 24mm prime lens, I love systems where precision meets visual clarity.",
            "This 3D Observatory mirrors that duality: a glass metropolis of software engineering on the West horizon, and rugged alpine trails on the East horizon—connected by the roads below."
        ],
        skills: ["Python", "C++", "Java", "Three.js / WebGL", "Machine Learning", "Aerial & Landscape Photography"]
    },
    projects: [
        {
            id: "kmotion",
            title: "Melbourne in Motion",
            date: "2026",
            summary: "Digital twin, 3D map of Melbourne used to track live public transport.",
            tags: ["TypeScript", "Python", "CSS", "Astro"],
            fullDetails: [
                "A real-time simulation of Melbourne's PTV Network .",
                "Built this prototype in collaboration with a friend to ship a service where individuals can see delay in public transport in real-tim and plan alternative travel arrangements."
            ]
        },
        {
            id: "naahMotion",
            title: "Motion",
            date: "August 2026",
            summary: "A Notion AI agent which notifies Victorian citizens about the delays which affect them and add the best route straight to their calendar so that they're constantly aware of all the delays.",
            tags: ["Typescript", "Python", "CSS", "Astro"],
            fullDetails: [
                "Built a Notion worker that monitors delays and timetables from the public data platform and connected it to the backend, then made our local server publicly accessible as an API (Application Programming Interface) via ngrok. The final phase included integrating the API into a custom Notion worker. Therefore, individuals can be informed in advance regarding any delays and the greatest aspect is that all this information is located in Notion Calendar.",
                ""
            ]
        },
        {
            id: "observatory-webgl",
            title: "3D Rooftop Observatory Portfolio",
            date: " December 2026",
            summary: " The observation deck you saw in the landing page was an interactive 360° WebGL portfolio featuring custom Rayleigh atmospheric shaders, procedural PBR glass skyscrapers, and terrain-hugging roads.",
            tags: ["Three.js", "GLSL Shaders", "InstancedMesh", "PBR"],
            fullDetails: [
                "Built from scratch in vanilla Three.js with instanced rendering for hundreds of glass curtain-wall skyscrapers and volumetric 3D trees at 60 FPS.",
                "Includes a live PMREM sky reflection baker, continuous terrain heightmap, and interactive 3D vehicles acting as spatial navigation portals."
            ]
        }
    ],
    labNotes: {
        kicker: "Research and exploration ",
        title: "AI/Computer vision/Deep Learning/LLMs/RAG ",
        lead: "My journey of exploring new technologies and tools.",
        projects: [
            {
                id: "my_exploration",
                title: " Can I DIY it?",
                date: " November 2026",
                summary: " A web app built for individuals purchasing tools for homeware purposes. ",
                tags: ["Google (Gemini) AI studio"],
                fullDetails: [
                    "Built a mobile-friendly web app called 'Can I DIY it? designed for Australians standing in a hardware or auto store like Bunnings or Supercheap Auto or even repairing at home'.",
                    " ."
                ]
            },
            {
                id: "rayleigh-sky",
                title: " ",
                date: " ",
                summary: " .",
                tags: [" "],
                fullDetails: [
                    " "
                ]
            }
        ]
    },
    blog: [
        {
            id: "golden-hour-optics",
            title: " ",
            date: "  ",
            summary: " ",
            tags: [""],
            fullDetails: [
                " ",
                " "
            ]
        },
        {
            id: "building-3d-web",
            title: "Why Spatial Websites Feel More Memorable?",
            date: " December 2026 ",
            summary: "Lessons learned from turning a flat portfolio into a 360-degree interactive rooftop environment.",
            tags: ["WebGL", "Three.js", "Design"],
            fullDetails: [
                "Most developer portfolios are identical vertical scrolls. Giving visitors a physical vantage point—where turning West reveals a glass skyline and turning East reveals forested mountains—creates immediate spatial memory.",
                "Using InstancedMesh and procedural textures keeps load times near zero without sacrificing visual depth."
            ]
        }
    ]
};

// ============================================================================
// 1. SCENE, CAMERA & RENDERER
// ============================================================================
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1200);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// ============================================================================
// 2. ATMOSPHERIC SKY DOME + LIVE REFLECTIONS
// ============================================================================
const skyUniforms = {
    topColor: { value: new THREE.Color(0x0284c7) },
    midColor: { value: new THREE.Color(0x7dd3fc) },
    horizonColor: { value: new THREE.Color(0xfef3c7) },
    sunDirection: { value: new THREE.Vector3(1, 0.2, 0).normalize() },
    sunColor: { value: new THREE.Color(0xfffbeb) }
};

const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
    varying vec3 vWorldPosition;
    void main() {
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPosition.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
  `,
    fragmentShader: `
    uniform vec3 topColor;
    uniform vec3 midColor;
    uniform vec3 horizonColor;
    uniform vec3 sunDirection;
    uniform vec3 sunColor;
    varying vec3 vWorldPosition;
    void main() {
      vec3 dir = normalize(vWorldPosition);
      float h = clamp(dir.y, 0.0, 1.0);
      vec3 col = mix(horizonColor, midColor, pow(h, 0.35));
      col = mix(col, topColor, pow(h, 0.85));
      if (dir.y < 0.0) {
        col = mix(horizonColor, horizonColor * 0.65, clamp(-dir.y * 4.0, 0.0, 1.0));
      }
      float sunAmt = max(dot(dir, sunDirection), 0.0);
      col += sunColor * pow(sunAmt, 16.0) * 0.38;
      col += sunColor * pow(sunAmt, 240.0) * 1.6;
      gl_FragColor = vec4(col, 1.0);
    }
  `
});

scene.add(new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 32), skyMat));

const pmremGenerator = new THREE.PMREMGenerator(renderer);
let envRenderTarget = null;
function updateSkyReflections() {
    const skyScene = new THREE.Scene();
    skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMat));
    if (envRenderTarget) envRenderTarget.dispose();
    envRenderTarget = pmremGenerator.fromScene(skyScene);
    scene.environment = envRenderTarget.texture;
}

// ============================================================================
// 3. LIGHTING & AM/PM CONTROLLER
// ============================================================================
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x3f4e3c, 1.25);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 2.7);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 450;
const d = 190;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0004;
scene.add(sunLight);

const railGlowMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
const streetLampMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
let isPM = new Date().getHours() >= 12;

// ============================================================================
// 4. PROCEDURAL PBR TEXTURES
// ============================================================================
function createTerrainTextures() {
    const size = 512;
    const diffCanvas = document.createElement('canvas');
    diffCanvas.width = size;
    diffCanvas.height = size;
    const dCtx = diffCanvas.getContext('2d');

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bCtx = bumpCanvas.getContext('2d');

    dCtx.fillStyle = '#3b522c';
    dCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    const greens = ['#2f4722', '#445e31', '#526e3a', '#364d27', '#5f7343'];
    for (let i = 0; i < 18000; i++) {
        const x = (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1 * size;
        const y = (((Math.sin(i * 78.233) * 29471.135) % 1) + 1) % 1 * size;
        dCtx.fillStyle = greens[i % greens.length];
        dCtx.fillRect(x, y, 2, 4);

        const b = 100 + (i % 60);
        bCtx.fillStyle = `rgb(${b},${b},${b})`;
        bCtx.fillRect(x, y, 2, 3);
    }

    const map = new THREE.CanvasTexture(diffCanvas);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    [map, bumpMap].forEach((t) => {
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(48, 48);
    });
    return { map, bumpMap };
}

function createCurtainWallTextures() {
    const w = 256, h = 512;
    const diffCanvas = document.createElement('canvas');
    diffCanvas.width = w;
    diffCanvas.height = h;
    const dCtx = diffCanvas.getContext('2d');

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = w;
    roughCanvas.height = h;
    const rCtx = roughCanvas.getContext('2d');

    const emCanvas = document.createElement('canvas');
    emCanvas.width = w;
    emCanvas.height = h;
    const eCtx = emCanvas.getContext('2d');

    dCtx.fillStyle = '#0f172a';
    dCtx.fillRect(0, 0, w, h);
    rCtx.fillStyle = '#606060';
    rCtx.fillRect(0, 0, w, h);
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, w, h);

    const cols = 10, rows = 28;
    const padX = 2.5, padY = 3.5;
    const cellW = w / cols, cellH = h / rows;

    for (let r = 0; r < rows; r++) {
        const isSpandrel = r % 14 === 13;
        for (let c = 0; c < cols; c++) {
            const x = c * cellW + padX;
            const y = r * cellH + padY;
            const winW = cellW - padX * 2;
            const winH = cellH - padY * 2;

            if (isSpandrel) {
                dCtx.fillStyle = '#1e293b';
                dCtx.fillRect(x, y, winW, winH);
                continue;
            }

            const tint = (r * 7 + c * 19) % 3;
            dCtx.fillStyle = tint === 0 ? '#7dd3fc' : tint === 1 ? '#93c5fd' : '#cbd5e1';
            dCtx.fillRect(x, y, winW, winH);

            rCtx.fillStyle = '#0c0c0c';
            rCtx.fillRect(x, y, winW, winH);

            if ((r * 13 + c * 29) % 8 === 0 || (r * 5 + c * 11) % 11 === 0) {
                eCtx.fillStyle = (r + c) % 2 === 0 ? '#fef08a' : '#fdba74';
                eCtx.fillRect(x + 1, y + 1, winW - 2, winH - 2);
            }
        }
    }

    const map = new THREE.CanvasTexture(diffCanvas);
    const roughnessMap = new THREE.CanvasTexture(roughCanvas);
    const emissiveMap = new THREE.CanvasTexture(emCanvas);
    [map, roughnessMap, emissiveMap].forEach((t) => {
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
    });
    return { map, roughnessMap, emissiveMap };
}

const glassTex = createCurtainWallTextures();
const architecturalGlassMat = new THREE.MeshPhysicalMaterial({
    map: glassTex.map,
    roughnessMap: glassTex.roughnessMap,
    emissiveMap: glassTex.emissiveMap,
    emissive: new THREE.Color(0xfbbf24),
    emissiveIntensity: 0.4,
    metalness: 0.88,
    roughness: 0.1,
    envMapIntensity: 1.5,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08
});

const steelFrameMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.75
});

function applyTimeOfDayLighting(pmMode) {
    const toggleBtn = document.getElementById('time-toggle');
    if (pmMode) {
        skyUniforms.topColor.value.setHex(0x1e3a5f);
        skyUniforms.midColor.value.setHex(0xd97706);
        skyUniforms.horizonColor.value.setHex(0xfde68a);
        skyUniforms.sunColor.value.setHex(0xfffbeb);
        sunLight.position.set(-165, 28, -25);
        skyUniforms.sunDirection.value.copy(sunLight.position).normalize();

        scene.fog = new THREE.FogExp2(0xd97706, 0.0014);
        hemiLight.color.setHex(0xfde68a);
        hemiLight.groundColor.setHex(0x292524);
        sunLight.color.setHex(0xfdba74);
        railGlowMat.color.setHex(0xf59e0b);
        streetLampMat.color.setHex(0xfef08a);
        architecturalGlassMat.emissiveIntensity = 0.85;
        toggleBtn.textContent = "PM : SUNSET MODE (Switch to AM)";
    } else {
        skyUniforms.topColor.value.setHex(0x0369a1);
        skyUniforms.midColor.value.setHex(0x7dd3fc);
        skyUniforms.horizonColor.value.setHex(0xfef3c7);
        skyUniforms.sunColor.value.setHex(0xfffbeb);
        sunLight.position.set(165, 34, -25);
        skyUniforms.sunDirection.value.copy(sunLight.position).normalize();

        scene.fog = new THREE.FogExp2(0xe0f2fe, 0.0012);
        hemiLight.color.setHex(0xf0f9ff);
        hemiLight.groundColor.setHex(0x3f4e3c);
        sunLight.color.setHex(0xfef08a);
        railGlowMat.color.setHex(0x38bdf8);
        streetLampMat.color.setHex(0x94a3b8);
        architecturalGlassMat.emissiveIntensity = 0.1;
        toggleBtn.textContent = "AM : SUNRISE MODE (Switch to PM)";
    }
    updateSkyReflections();
}

// ============================================================================
// 5. CONTINUOUS WORLD ELEVATION (WIDE VALLEY CORRIDOR X = -52 TO +48)
// ============================================================================
const VALLEY_Y = -22;

function getTerrainHeight(x, z) {
    if (x <= 46) return VALLEY_Y;

    // Continuous Eastern Mountain Range across the entire North-to-South horizon (X > 46)
    const eastFactor = THREE.MathUtils.smoothstep(x, 48, 145);
    const ridge1 = Math.sin(x * 0.018 + z * 0.014) * 15.0;
    const ridge2 = Math.cos(x * 0.038 - z * 0.032) * 7.0;
    const detail = Math.sin(x * 0.095 + z * 0.085) * 2.0;

    const mountainLift = (38 + ridge1 + ridge2 + detail) * eastFactor;
    return VALLEY_Y + Math.max(0, mountainLift);
}

// ============================================================================
// 6. ROOFTOP OBSERVATORY DECK, TOWER SHAFT & GLOWING GLASS RAILING
// ============================================================================
const deckRadius = 6.5;
const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(deckRadius, deckRadius + 0.4, 0.5, 64),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7, metalness: 0.2 })
);
deck.position.y = -0.25;
deck.receiveShadow = true;
scene.add(deck);

const observatoryTower = new THREE.Mesh(
    new THREE.CylinderGeometry(5.8, 6.2, Math.abs(VALLEY_Y) - 0.5, 32),
    architecturalGlassMat
);
observatoryTower.position.y = (VALLEY_Y - 0.5) / 2;
observatoryTower.castShadow = true;
observatoryTower.receiveShadow = true;
scene.add(observatoryTower);

const compassRing = new THREE.Mesh(
    new THREE.RingGeometry(4.4, 4.55, 64),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide })
);
compassRing.rotation.x = -Math.PI / 2;
compassRing.position.y = 0.02;
scene.add(compassRing);

const planterBed = new THREE.Mesh(
    new THREE.TorusGeometry(5.75, 0.26, 12, 64),
    new THREE.MeshStandardMaterial({ color: 0x2d4d21, roughness: 0.9 })
);
planterBed.rotation.x = Math.PI / 2;
planterBed.position.y = 0.08;
planterBed.receiveShadow = true;
scene.add(planterBed);

const railingGroup = new THREE.Group();
const railRadius = deckRadius - 0.25;
const railHeight = 1.15;

const glassPanel = new THREE.Mesh(
    new THREE.CylinderGeometry(railRadius, railRadius, railHeight, 64, 1, true),
    new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.16,
        roughness: 0.08,
        metalness: 0.1,
        side: THREE.DoubleSide,
        depthWrite: false
    })
);
glassPanel.position.y = railHeight / 2;
railingGroup.add(glassPanel);

const topHandrail = new THREE.Mesh(
    new THREE.TorusGeometry(railRadius, 0.045, 12, 96),
    railGlowMat
);
topHandrail.rotation.x = Math.PI / 2;
topHandrail.position.y = railHeight;
railingGroup.add(topHandrail);

const postMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.2 });
const postGeo = new THREE.CylinderGeometry(0.045, 0.045, railHeight, 12);
for (let i = 0; i < 12; i++) {
    const theta = (i / 12) * Math.PI * 2;
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(Math.cos(theta) * railRadius, railHeight / 2, Math.sin(theta) * railRadius);
    railingGroup.add(post);
}
scene.add(railingGroup);

// ============================================================================
// 7. CENTER 3D CAMERA GIMBAL
// ============================================================================
const gimbalYawGroup = new THREE.Group();
const gimbalPitchGroup = new THREE.Group();

const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.2, 20), postMat);
pedestal.position.y = 0.6;
pedestal.castShadow = true;
scene.add(pedestal);

const cameraBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.65, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.22 })
);
cameraBody.castShadow = true;
const cameraLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.3, 0.85, 24),
    new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.9, roughness: 0.15 })
);
cameraLens.rotation.x = Math.PI / 2;
cameraLens.position.z = -0.62;

gimbalPitchGroup.add(cameraBody, cameraLens);
gimbalPitchGroup.position.y = 1.35;
gimbalYawGroup.add(gimbalPitchGroup);
scene.add(gimbalYawGroup);

// ============================================================================
// 8. UNIFIED CONTINUOUS TERRAIN + CENTRAL RIVER
// ============================================================================
function buildUnifiedWorldTerrain() {
    const size = 1400;
    const segments = 280;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = [];
    const valleyGrass = new THREE.Color(0x4d6b3c);
    const forestSlope = new THREE.Color(0x3b522c);
    const alpineRock = new THREE.Color(0x64748b);
    const urbanGround = new THREE.Color(0x1e293b);

    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const y = getTerrainHeight(x, z);
        pos.setY(i, y);

        const col = new THREE.Color();
        if (x < -46) {
            col.copy(urbanGround);
        } else if (x < -12) {
            const blend = THREE.MathUtils.smoothstep(x, -46, -12);
            col.copy(urbanGround).lerp(valleyGrass, blend);
        } else if (y > VALLEY_Y + 26) {
            col.copy(forestSlope).lerp(alpineRock, THREE.MathUtils.clamp((y - (VALLEY_Y + 26)) / 14, 0, 0.85));
        } else {
            col.copy(valleyGrass).lerp(forestSlope, THREE.MathUtils.smoothstep(y, VALLEY_Y, VALLEY_Y + 18));
        }
        colors.push(col.r, col.g, col.b);
    }

    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const terrainTex = createTerrainTextures();
    const terrainMat = new THREE.MeshStandardMaterial({
        map: terrainTex.map,
        bumpMap: terrainTex.bumpMap,
        bumpScale: 0.35,
        vertexColors: true,
        roughness: 0.92,
        metalness: 0.02
    });

    const terrainMesh = new THREE.Mesh(geo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    // Blue-green gradient texture matching the reference theme
    const waterCanvas = document.createElement('canvas');
    waterCanvas.width = 512;
    waterCanvas.height = 512;
    const wCtx = waterCanvas.getContext('2d');

    const wGrad = wCtx.createLinearGradient(0, 0, 0, 512);
    wGrad.addColorStop(0.0, '#0095B6');  // Cyan-blue
    wGrad.addColorStop(0.5, '#008C8C');  // Deep teal
    wGrad.addColorStop(1.0, '#009B5E');  // Emerald green
    wCtx.fillStyle = wGrad;
    wCtx.fillRect(0, 0, 512, 512);

    const waterTex = new THREE.CanvasTexture(waterCanvas);
    waterTex.colorSpace = THREE.SRGBColorSpace;

    const river = new THREE.Mesh(
        new THREE.PlaneGeometry(22, 980),
        new THREE.MeshPhysicalMaterial({
            map: waterTex,
            color: 0xffffff,
            roughness: 0.18,
            metalness: 0.25,
            clearcoat: 0.85,
            clearcoatRoughness: 0.15,
            emissive: 0x004d4d,
            emissiveIntensity: 0.35
        })
    );
    river.rotation.x = -Math.PI / 2;
    river.position.set(-28, VALLEY_Y + 0.12, 0);
    scene.add(river);
}
buildUnifiedWorldTerrain();

// ============================================================================
// 9. TERRAIN-HUGGING ROADS + ELEVATION HELPER FOR CARS
// ============================================================================
function createRoadTexture(isHighway) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Asphalt base
    ctx.fillStyle = isHighway ? '#1e293b' : '#334155';
    ctx.fillRect(0, 0, 256, 512);

    // Outer curbs / shoulders
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, 10, 512);
    ctx.fillRect(246, 0, 10, 512);

    // Crisp white edge lines
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(14, 0, 5, 512);
    ctx.fillRect(237, 0, 5, 512);

    // Crisp yellow dashed center line
    ctx.fillStyle = '#facc15';
    for (let y = 24; y < 512; y += 88) {
        ctx.fillRect(125, y, 6, 48);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 32); // Slightly fewer repeats so dashes aren't squished
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); // Keeps lines sharp in the distance
    return tex;
}

const roadCurves = [];

function getRoadSurfaceY(x, z, bridgeOverRiver) {
    let y = getTerrainHeight(x, z) + 0.24;
    if (bridgeOverRiver && Math.abs(x + 28) < 16) {
        const bridgeArc = Math.cos(((x + 28) / 16) * (Math.PI / 2));
        y += bridgeArc * 1.6;
    }
    return y;
}

function buildTerrainHuggingRoad(waypoints2D, width, isHighway, bridgeOverRiver = false) {
    const curve2D = new THREE.CatmullRomCurve3(
        waypoints2D.map(([x, z]) => new THREE.Vector3(x, 0, z))
    );
    roadCurves.push(curve2D);

    const divisions = 260;
    const positions = [];
    const uvs = [];
    const indices = [];
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i <= divisions; i++) {
        const t = i / divisions;
        const p2 = curve2D.getPointAt(t);
        const tangent = curve2D.getTangentAt(t).normalize();
        const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

        const leftX = p2.x - right.x * (width / 2);
        const leftZ = p2.z - right.z * (width / 2);
        const rightX = p2.x + right.x * (width / 2);
        const rightZ = p2.z + right.z * (width / 2);

        // Use the highest terrain point across the road width so the slope never pokes through
        const centerY = getRoadSurfaceY(p2.x, p2.z, bridgeOverRiver);
        const leftY = getRoadSurfaceY(leftX, leftZ, bridgeOverRiver);
        const rightY = getRoadSurfaceY(rightX, rightZ, bridgeOverRiver);
        const roadY = Math.max(centerY, leftY, rightY);

        positions.push(leftX, roadY, leftZ);
        positions.push(rightX, roadY, rightZ);
        uvs.push(0, t);
        uvs.push(1, t);

        if (i < divisions) {
            const base = i * 2;
            indices.push(base, base + 1, base + 2);
            indices.push(base + 1, base + 3, base + 2);
        }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const roadMesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({
            map: createRoadTexture(isHighway),
            roughness: 0.85,
            metalness: 0.05
        })
    );
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);
    return curve2D;
}

const cityHighway = buildTerrainHuggingRoad(
    [
        [-6, 0],
        [-28, 6],
        [-65, 2],
        [-130, -8],
        [-205, 4],
        [-290, -2]
    ],
    9.2,
    true,
    true
);

const lampPostGeo = new THREE.CylinderGeometry(0.08, 0.1, 3.4, 6);
const bulbGeo = new THREE.SphereGeometry(0.24, 8, 8);
for (let i = 1; i <= 22; i++) {
    const pt = cityHighway.getPointAt(i / 23);
    const y = getRoadSurfaceY(pt.x, pt.z, true);

    for (const side of [-4.35, 4.35]) {
        const pole = new THREE.Mesh(lampPostGeo, steelFrameMat);
        pole.position.set(pt.x, y + 1.7, pt.z + side);
        const bulb = new THREE.Mesh(bulbGeo, streetLampMat);
        bulb.position.set(pt.x, y + 3.45, pt.z + side);
        scene.add(pole, bulb);
    }
}

const mountainRoad = buildTerrainHuggingRoad(
    [
        [6, 0],
        [42, -8],
        [82, 10],
        [125, -14],
        [172, 16],
        [225, -10],
        [285, 8],
        [350, -4],
        [430, 12],
        [520, -6]
    ],
    7.6,
    false,
    false
);

function addStuntRampSign() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(256, 160);
    ctx.rotate(-0.08); // Slight tilt to follow the slope of the hill

    // Subtle dark shadow for contrast against the green hill & sunset sky
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 6;

    // Stacked bold italic lettering in bright red-orange
    ctx.font = '900 italic 118px "Impact", "Arial Black", "Segoe UI", sans-serif';
    ctx.fillStyle = '#ef4444';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Crisp outline so it pops cleanly
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#7f1d1d';
    ctx.strokeText('STUNT', 0, -56);
    ctx.fillText('STUNT', 0, -56);

    ctx.strokeText('RAMP', 0, 62);
    ctx.fillText('RAMP', 0, 62);

    ctx.restore();

    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const signGeo = new THREE.PlaneGeometry(55, 28); // Big Hollywood-sign proportions
    const signMat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide,
        depthTest: false // Ensures it stays visible above the hill ridge
    });

    const hollywoodSign = new THREE.Mesh(signGeo, signMat);
    hollywoodSign.renderOrder = 999;

    const peak = mountainRoad.getPointAt(0.68);
    const peakY = getRoadSurfaceY(peak.x, peak.z, false);

    // Shift left into the open hillside and lift it high enough to stand on the ridge
    hollywoodSign.position.set(peak.x - 15, peakY + 34, peak.z - 68);

    // Angle it slightly toward the camera/road so it reads cleanly
    hollywoodSign.rotation.y = -Math.PI * 0.5;

    scene.add(hollywoodSign);
}

addStuntRampSign();



function isNearRoad(x, z, minClearance) {
    for (const curve of roadCurves) {
        for (let s = 0; s <= 45; s++) {
            const pt = curve.getPointAt(s / 45);
            const dx = x - pt.x;
            const dz = z - pt.z;
            if (dx * dx + dz * dz < minClearance * minClearance) return true;
        }
    }
    return false;
}

// ============================================================================
// 10. CONTINUOUS 180° GLASS METROPOLIS (FULL LEFT & RIGHT OF WESTERN HORIZON)
// ============================================================================
function buildContinuousGlassMetropolis() {
    const rectGeo = new THREE.BoxGeometry(1, 1, 1);
    rectGeo.translate(0, 0.5, 0);

    const cylGeo = new THREE.CylinderGeometry(0.55, 0.62, 1, 28);
    cylGeo.translate(0, 0.5, 0);

    const taperedGeo = new THREE.CylinderGeometry(0.32, 0.72, 1, 4);
    taperedGeo.rotateY(Math.PI / 4);
    taperedGeo.translate(0, 0.5, 0);

    const octGeo = new THREE.CylinderGeometry(0.58, 0.62, 1, 8);
    octGeo.translate(0, 0.5, 0);

    const rectTowers = new THREE.InstancedMesh(rectGeo, architecturalGlassMat, 140);
    const cylTowers = new THREE.InstancedMesh(cylGeo, architecturalGlassMat, 80);
    const taperedTowers = new THREE.InstancedMesh(taperedGeo, architecturalGlassMat, 65);
    const octTowers = new THREE.InstancedMesh(octGeo, architecturalGlassMat, 75);
    const roofCaps = new THREE.InstancedMesh(rectGeo, steelFrameMat, 280);

    [rectTowers, cylTowers, taperedTowers, octTowers].forEach((m) => {
        m.castShadow = true;
        m.receiveShadow = true;
    });

    const dummy = new THREE.Object3D();
    let rIdx = 0, cIdx = 0, tIdx = 0, oIdx = 0, capIdx = 0;
    const total = 360;

    for (let i = 0; i < total; i++) {
        const t = i / total;
        // Full Western semicircle (from North-West 0.53*PI all the way to South-West 1.47*PI)
        const angle = Math.PI * 0.53 + t * Math.PI * 0.94;
        const ringBand = i % 11;
        const radius = 68 + ringBand * 22 + Math.abs(Math.sin(i * 5.3)) * 12;

        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        // Preserve the wide central valley corridor (all buildings stay West of X = -54)
        if (x > -54 || isNearRoad(x, z, 9.5)) continue;

        const rotY = (i % 4) * (Math.PI / 2);
        const w = 5.5 + (i % 4) * 1.6;
        const d = 5.5 + ((i + 2) % 4) * 1.6;
        const h = Math.max(16, 22 + (i % 10) * 4.4);

        const archetype = i % 4;
        if (archetype === 0 && rIdx < 140) {
            dummy.position.set(x, VALLEY_Y, z);
            dummy.rotation.y = rotY;
            dummy.scale.set(w, h, d);
            dummy.updateMatrix();
            rectTowers.setMatrixAt(rIdx++, dummy.matrix);

            if (capIdx < 280) {
                dummy.position.set(x, VALLEY_Y + h, z);
                dummy.scale.set(w * 0.72, h * 0.2, d * 0.72);
                dummy.updateMatrix();
                roofCaps.setMatrixAt(capIdx++, dummy.matrix);
            }
        } else if (archetype === 1 && cIdx < 80) {
            dummy.position.set(x, VALLEY_Y, z);
            dummy.rotation.y = 0;
            dummy.scale.set(w * 1.15, h * 1.12, w * 1.15);
            dummy.updateMatrix();
            cylTowers.setMatrixAt(cIdx++, dummy.matrix);

            if (capIdx < 280) {
                dummy.position.set(x, VALLEY_Y + h * 1.12, z);
                dummy.scale.set(0.24, 7.0, 0.24);
                dummy.updateMatrix();
                roofCaps.setMatrixAt(capIdx++, dummy.matrix);
            }
        } else if (archetype === 2 && tIdx < 65) {
            dummy.position.set(x, VALLEY_Y, z);
            dummy.rotation.y = rotY;
            dummy.scale.set(w * 1.35, h * 1.25, d * 1.35);
            dummy.updateMatrix();
            taperedTowers.setMatrixAt(tIdx++, dummy.matrix);
        } else if (oIdx < 75) {
            dummy.position.set(x, VALLEY_Y, z);
            dummy.rotation.y = rotY;
            dummy.scale.set(w * 1.15, h * 1.05, d * 1.15);
            dummy.updateMatrix();
            octTowers.setMatrixAt(oIdx++, dummy.matrix);
        }
    }

    dummy.scale.set(0, 0, 0);
    dummy.updateMatrix();
    while (rIdx < 140) rectTowers.setMatrixAt(rIdx++, dummy.matrix);
    while (cIdx < 80) cylTowers.setMatrixAt(cIdx++, dummy.matrix);
    while (tIdx < 65) taperedTowers.setMatrixAt(tIdx++, dummy.matrix);
    while (oIdx < 75) octTowers.setMatrixAt(oIdx++, dummy.matrix);
    while (capIdx < 280) roofCaps.setMatrixAt(capIdx++, dummy.matrix);

    [rectTowers, cylTowers, taperedTowers, octTowers, roofCaps].forEach((m) => {
        m.instanceMatrix.needsUpdate = true;
        scene.add(m);
    });
}
buildContinuousGlassMetropolis();

// ============================================================================
// 11. CONTINUOUS 180° GREENERY & PREVIOUS 3D VOLUMETRIC TREES (EASTERN HORIZON)
// ============================================================================
function buildOrganicCanopyGeometry() {
    const baseGeo = new THREE.IcosahedronGeometry(1.3, 2);
    const pos = baseGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        const n = 1 + 0.22 * Math.sin(vx * 3.5 + vy * 2.7) * Math.cos(vz * 3.1);
        pos.setXYZ(i, vx * n * 1.18, vy * n * 0.86, vz * n * 1.18);
    }
    baseGeo.computeVertexNormals();
    return baseGeo;
}

function buildContinuous3DForest() {
    const treeSpots = [];

    // Continuous 180° Eastern greenery from North-East (-0.47*PI) all the way to South-East (+0.47*PI)
    for (let i = 0; i < 1450; i++) {
        const r = 56 + ((i * 97) % 280);
        const angle = -Math.PI * 0.47 + ((i * 0.6180339) % 1) * Math.PI * 0.94;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;

        // Preserve the wide central valley buffer (all trees stay East of X = +48)
        if (x < 48 || isNearRoad(x, z, 6.8)) continue;

        const y = getTerrainHeight(x, z);
        if (y > VALLEY_Y + 32) continue;

        treeSpots.push({ x, y, z });
    }

    const trunkGeo = new THREE.CylinderGeometry(0.16, 0.34, 3.2, 7);
    trunkGeo.translate(0, 1.6, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.95 });

    const canopyGeo = buildOrganicCanopyGeometry();
    const canopyMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.82,
        metalness: 0.02
    });

    const count = treeSpots.length;
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
    const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, count * 2);

    trunks.castShadow = true;
    canopies.castShadow = true;
    canopies.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const leafColor = new THREE.Color();
    const leafPalette = [0x1e4620, 0x2d5a27, 0x3a6b2c, 0x1b3b1e, 0x4a7c32];

    treeSpots.forEach((pt, idx) => {
        const s = 1.0 + (idx % 6) * 0.24;

        dummy.position.set(pt.x, pt.y - 0.2, pt.z);
        dummy.rotation.set(0, idx * 1.1, 0);
        dummy.scale.set(s, s * 1.15, s);
        dummy.updateMatrix();
        trunks.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(pt.x, pt.y + 2.9 * s, pt.z);
        dummy.rotation.set(0.1, idx * 2.1, -0.1);
        dummy.scale.set(s * 1.25, s * 0.95, s * 1.25);
        dummy.updateMatrix();
        canopies.setMatrixAt(idx * 2, dummy.matrix);

        dummy.position.set(pt.x + 0.35 * s, pt.y + 4.1 * s, pt.z - 0.2 * s);
        dummy.rotation.set(-0.15, idx * 0.9, 0.15);
        dummy.scale.set(s * 0.92, s * 0.85, s * 0.92);
        dummy.updateMatrix();
        canopies.setMatrixAt(idx * 2 + 1, dummy.matrix);

        leafColor.setHex(leafPalette[idx % leafPalette.length]);
        canopies.setColorAt(idx * 2, leafColor);
        leafColor.offsetHSL(0.01, 0.04, 0.04);
        canopies.setColorAt(idx * 2 + 1, leafColor);
    });

    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;

    scene.add(trunks, canopies);
}
buildContinuous3DForest();

// ============================================================================
// ============================================================================
// 12. LIVING MULTI-VEHICLE TRAFFIC + 4 INTERACTIVE PORTAL VEHICLES
// ============================================================================
const allTraffic = [];
const carHitMeshes = [];
const carLabelsContainer = document.getElementById('car-labels');
carLabelsContainer.innerHTML = ''; // Clear any leftover labels

function createVehicleMesh(type, bodyHex, sectionKey = null) {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshPhysicalMaterial({
        color: bodyHex,
        metalness: 0.72,
        roughness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        metalness: 0.9,
        roughness: 0.06
    });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
    const headMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

    const registerHit = (mesh) => {
        if (sectionKey) {
            mesh.userData.sectionKey = sectionKey;
            carHitMeshes.push(mesh);
        }
    };

    if (type === 'bus') {
        const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.3, 8.2), bodyMat);
        body.position.y = 1.65;
        body.castShadow = true;
        const windows = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.95, 7.2), glassMat);
        windows.position.set(0, 2.05, 0.1);
        group.add(body, windows);
        registerHit(body);

        const wGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 14);
        wGeo.rotateZ(Math.PI / 2);
        [[-1.2, 0.5, 2.6], [1.2, 0.5, 2.6], [-1.2, 0.5, -2.6], [1.2, 0.5, -2.6]].forEach(([x, y, z]) => {
            const w = new THREE.Mesh(wGeo, wheelMat);
            w.position.set(x, y, z);
            group.add(w);
        });
        [-0.9, 0.9].forEach((lx) => {
            const hl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.1), headMat);
            hl.position.set(lx, 0.85, 4.12);
            const tl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.2, 0.1), tailMat);
            tl.position.set(lx, 0.85, -4.12);
            group.add(hl, tl);
        });
    } else if (type === 'truck') {
        const trailer = new THREE.Mesh(
            new THREE.BoxGeometry(2.4, 2.6, 5.4),
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 })
        );
        trailer.position.set(0, 1.9, -1.0);
        trailer.castShadow = true;
        const cab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.85, 2.2), bodyMat);
        cab.position.set(0, 1.4, 2.8);
        cab.castShadow = true;
        const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.75, 0.2), glassMat);
        windshield.position.set(0, 1.8, 3.85);
        group.add(trailer, cab, windshield);
        registerHit(cab);
        registerHit(trailer);

        const wGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.38, 14);
        wGeo.rotateZ(Math.PI / 2);
        [[-1.15, 0.48, 2.8], [1.15, 0.48, 2.8], [-1.15, 0.48, -1.2], [1.15, 0.48, -1.2], [-1.15, 0.48, -2.5], [1.15, 0.48, -2.5]].forEach(([x, y, z]) => {
            const w = new THREE.Mesh(wGeo, wheelMat);
            w.position.set(x, y, z);
            group.add(w);
        });
        [-0.8, 0.8].forEach((lx) => {
            const hl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.1), headMat);
            hl.position.set(lx, 0.8, 3.92);
            const tl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.18, 0.1), tailMat);
            tl.position.set(lx, 0.85, -3.72);
            group.add(hl, tl);
        });
    } else if (type === 'motorbike') {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 1.85), bodyMat);
        frame.position.y = 0.65;
        const rider = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.24, 0.55, 4, 8),
            new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
        );
        rider.position.set(0, 1.25, -0.15);
        rider.rotation.x = 0.25;
        const helmet = new THREE.Mesh(
            new THREE.SphereGeometry(0.2, 10, 10),
            new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.25, metalness: 0.4 })
        );
        helmet.position.set(0, 1.75, 0.05);
        group.add(frame, rider, helmet);
        registerHit(frame);

        const wGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.16, 12);
        wGeo.rotateZ(Math.PI / 2);
        [[0, 0.34, 0.78], [0, 0.34, -0.78]].forEach(([x, y, z]) => {
            const w = new THREE.Mesh(wGeo, wheelMat);
            w.position.set(x, y, z);
            group.add(w);
        });
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.1), headMat);
        hl.position.set(0, 0.82, 0.96);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.1), tailMat);
        tl.position.set(0, 0.82, -0.96);
        group.add(hl, tl);
    } else {
        const isSuv = type === 'suv';
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, isSuv ? 0.92 : 0.75, 4.4), bodyMat);
        chassis.position.y = isSuv ? 0.78 : 0.65;
        chassis.castShadow = true;
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.78, isSuv ? 0.78 : 0.62, isSuv ? 2.9 : 2.25), glassMat);
        cabin.position.set(0, isSuv ? 1.56 : 1.3, isSuv ? -0.25 : -0.15);
        group.add(chassis, cabin);
        registerHit(chassis);
        registerHit(cabin);

        const wGeo = new THREE.CylinderGeometry(isSuv ? 0.48 : 0.42, isSuv ? 0.48 : 0.42, 0.35, 14);
        wGeo.rotateZ(Math.PI / 2);
        [[-1.05, 0.44, 1.35], [1.05, 0.44, 1.35], [-1.05, 0.44, -1.35], [1.05, 0.44, -1.35]].forEach(([x, y, z]) => {
            const w = new THREE.Mesh(wGeo, wheelMat);
            w.position.set(x, y, z);
            group.add(w);
        });
        [-0.72, 0.72].forEach((lx) => {
            const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.1), headMat);
            hl.position.set(lx, 0.72, 2.21);
            const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.1), tailMat);
            tl.position.set(lx, 0.72, -2.21);
            group.add(hl, tl);
        });
    }

    if (sectionKey) {
        const hitBox = new THREE.Mesh(
            new THREE.BoxGeometry(3.6, 2.9, 6.2),
            new THREE.MeshBasicMaterial({ visible: false })
        );
        hitBox.position.y = 1.3;
        hitBox.userData.sectionKey = sectionKey;
        group.add(hitBox);
        carHitMeshes.push(hitBox);
    }

    // Keep every vehicle hidden below the terrain until animate() places it on a road
    group.position.set(0, -150, 0);
    scene.add(group);
    return group;
}

const portalConfigs = [
    { sectionKey: "projects", badge: "1", label: "Projects", type: "car", color: 0x2563eb, curve: cityHighway, isCityRoad: true, t: 0.10, speed: 0.02, laneOffset: -2.1 },
    { sectionKey: "labNotes", badge: "2", label: "Learning and Exploration", type: "car", color: 0xdc2626, curve: cityHighway, isCityRoad: true, t: 0.34, speed: 0.018, laneOffset: 2.1 },
    { sectionKey: "about", badge: "3", label: "About Me", type: "suv", color: 0xf59e0b, curve: mountainRoad, isCityRoad: false, t: 0.12, speed: 0.016, laneOffset: -1.75 },
    { sectionKey: "blog", badge: "4", label: "Blog", type: "motorbike", color: 0x10b981, curve: mountainRoad, isCityRoad: false, t: 0.32, speed: 0.022, laneOffset: 1.75 }
];

portalConfigs.forEach((cfg) => {
    const mesh = createVehicleMesh(cfg.type, cfg.color, cfg.sectionKey);
    const tagEl = document.createElement('button');
    tagEl.className = 'car-tag';
    tagEl.innerHTML = `<span>[${cfg.badge}]</span>${cfg.label}`;
    tagEl.addEventListener('click', () => openSectionPage(cfg.sectionKey));
    tagEl.addEventListener('pointerenter', () => { tagEl.style.zIndex = '30'; });
    tagEl.addEventListener('pointerleave', () => { tagEl.style.zIndex = '8'; });
    carLabelsContainer.appendChild(tagEl);

    allTraffic.push({ ...cfg, mesh, tagEl, isPortal: true, dir: cfg.laneOffset < 0 ? 1 : -1 });
});

const ambientSpecs = [
    { type: 'bus', color: 0xfacc15, curve: cityHighway, isCityRoad: true, t: 0.22, speed: 0.012, laneOffset: -2.1, dir: 1 },
    { type: 'truck', color: 0x64748b, curve: cityHighway, isCityRoad: true, t: 0.50, speed: 0.013, laneOffset: 2.1, dir: -1 },
    { type: 'motorbike', color: 0x38bdf8, curve: cityHighway, isCityRoad: true, t: 0.44, speed: 0.028, laneOffset: -2.1, dir: 1 },
    { type: 'car', color: 0xe2e8f0, curve: cityHighway, isCityRoad: true, t: 0.62, speed: 0.021, laneOffset: 2.1, dir: -1 },
    { type: 'suv', color: 0x334155, curve: cityHighway, isCityRoad: true, t: 0.04, speed: 0.019, laneOffset: 2.1, dir: -1 },
    { type: 'bus', color: 0x059669, curve: mountainRoad, isCityRoad: false, t: 0.46, speed: 0.01, laneOffset: 1.75, dir: -1 },
    { type: 'truck', color: 0xd97706, curve: mountainRoad, isCityRoad: false, t: 0.22, speed: 0.011, laneOffset: -1.75, dir: 1 },
    { type: 'motorbike', color: 0xef4444, curve: mountainRoad, isCityRoad: false, t: 0.58, speed: 0.025, laneOffset: -1.75, dir: 1 },
    { type: 'car', color: 0x94a3b8, curve: mountainRoad, isCityRoad: false, t: 0.06, speed: 0.017, laneOffset: 1.75, dir: -1 }
];

ambientSpecs.forEach((cfg) => {
    const mesh = createVehicleMesh(cfg.type, cfg.color, null);
    allTraffic.push({ ...cfg, mesh, isPortal: false });
});
// ============================================================================
// 13. FULL-PAGE SAME-TAB OVERLAY SYSTEM (LIST VIEW -> DETAIL VIEW)
// ============================================================================
const pageOverlay = document.getElementById('page-overlay');
const pageContent = document.getElementById('page-content');
const overlayKicker = document.getElementById('overlay-kicker');

document.getElementById('return-observatory-btn').addEventListener('click', () => {
    pageOverlay.classList.add('hidden');
});

function openSectionPage(sectionKey) {
    pageOverlay.classList.remove('hidden');
    pageOverlay.scrollTop = 0;

    if (sectionKey === 'about') {
        const data = PORTFOLIO_DATA.about;
        overlayKicker.textContent = data.kicker;
        pageContent.innerHTML = `
      <h1 class="page-heading">${data.title}</h1>
      <p class="page-lead">${data.lead}</p>
      <div class="detail-article">
        ${data.paragraphs.map((p) => `<p>${p}</p>`).join('')}
        <div class="tag-row">
          ${data.skills.map((s) => `<span class="tech-tag">${s}</span>`).join('')}
        </div>
      </div>
    `;
    } else if (sectionKey === 'projects') {
        renderProjectList('03 // ENGINEERING PROJECTS', 'Software & Systems Projects', 'Click any project card below to load its full technical breakdown in this tab.', PORTFOLIO_DATA.projects, 'projects');
    } else if (sectionKey === 'labNotes') {
        const lab = PORTFOLIO_DATA.labNotes;
        renderProjectList(lab.kicker, lab.title, lab.lead, lab.projects, 'labNotes');
    } else if (sectionKey === 'blog') {
        renderBlogList();
    }
}

function renderProjectList(kicker, heading, lead, items, parentKey) {
    overlayKicker.textContent = kicker;
    pageContent.innerHTML = `
    <h1 class="page-heading">${heading}</h1>
    <p class="page-lead">${lead}</p>
    <div class="item-grid">
      ${items.map((proj, idx) => `
        <div class="item-card" data-idx="${idx}">
          <div class="item-meta">${proj.date}</div>
          <h3>${proj.title}</h3>
          <p>${proj.summary}</p>
          <div class="tag-row" style="margin-bottom: 0;">
            ${proj.tags.slice(0, 3).map((t) => `<span class="tech-tag">${t}</span>`).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;

    pageContent.querySelectorAll('.item-card').forEach((card) => {
        card.addEventListener('click', () => {
            const idx = Number(card.dataset.idx);
            renderProjectDetail(items[idx], parentKey);
        });
    });
}

function renderProjectDetail(proj, parentKey) {
    pageOverlay.scrollTop = 0;
    overlayKicker.textContent = proj.date;
    pageContent.innerHTML = `
    <button id="back-to-list-btn" class="back-btn" style="margin-bottom: 22px;">&larr; Back to All Projects</button>
    <div class="detail-article">
      <h2>${proj.title}</h2>
      <div class="tag-row">
        ${proj.tags.map((t) => `<span class="tech-tag">${t}</span>`).join('')}
      </div>
      ${proj.fullDetails.map((p) => `<p>${p}</p>`).join('')}
    </div>
  `;
    document.getElementById('back-to-list-btn').addEventListener('click', () => openSectionPage(parentKey));
}

function renderBlogList() {
    overlayKicker.textContent = '4. BLOG';
    pageContent.innerHTML = `
    <h1 class="page-heading">Essays & Trail Dispatches</h1>
    <p class="page-lead">Click any article below to read the full post right here in the same tab.</p>
    <div class="item-grid">
      ${PORTFOLIO_DATA.blog.map((post, idx) => `
        <div class="item-card" data-idx="${idx}">
          <div class="item-meta">${post.date}</div>
          <h3>${post.title}</h3>
          <p>${post.summary}</p>
        </div>
      `).join('')}
    </div>
  `;

    pageContent.querySelectorAll('.item-card').forEach((card) => {
        card.addEventListener('click', () => {
            const idx = Number(card.dataset.idx);
            renderBlogDetail(PORTFOLIO_DATA.blog[idx]);
        });
    });
}

function renderBlogDetail(post) {
    pageOverlay.scrollTop = 0;
    overlayKicker.textContent = post.date;
    pageContent.innerHTML = `
    <button id="back-to-blog-btn" class="back-btn" style="margin-bottom: 22px;">&larr; Back to All Posts</button>
    <div class="detail-article">
      <h2>${post.title}</h2>
      <div class="tag-row">
        ${post.tags.map((t) => `<span class="tech-tag">${t}</span>`).join('')}
      </div>
      ${post.fullDetails.map((p) => `<p>${p}</p>`).join('')}
    </div>
  `;
    document.getElementById('back-to-blog-btn').addEventListener('click', () => renderBlogList());
}

// ============================================================================
// 14. SOFT CLOUDS & QUICK NAVIGATION BAR
// ============================================================================
const clouds = [];
const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    transparent: true,
    opacity: 0.72
});

for (let i = 0; i < 20; i++) {
    const group = new THREE.Group();
    for (let p = 0; p < 6; p++) {
        const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4, 2), cloudMat);
        puff.position.set((p - 2.5) * 2.1, Math.sin(p * 1.3) * 0.5, p % 2 === 0 ? 0.8 : -0.8);
        puff.scale.set(1.35, 0.55 + Math.sin(p) * 0.15, 1.05);
        group.add(puff);
    }
    const angle = (i / 20) * Math.PI * 2;
    const radius = 155 + (i % 3) * 45;
    group.position.set(Math.cos(angle) * radius, 46 + (i % 4) * 6, Math.sin(angle) * radius);
    group.scale.setScalar(1.7 + (i % 3) * 0.5);
    scene.add(group);
    clouds.push({ group, angle, radius, speed: 0.004 + Math.random() * 0.006 });
}

applyTimeOfDayLighting(isPM);
document.getElementById('time-toggle').addEventListener('click', () => {
    isPM = !isPM;
    applyTimeOfDayLighting(isPM);
});


// ============================================================================
// 15. 360° CAMERA CONTROLS + CLICK DETECTION ON CARS
// ============================================================================

// Raycasting & click-vs-drag tracking for the 4 interactive vehicles
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

window.addEventListener('pointermove', (e) => {
    if (!pageOverlay.classList.contains('hidden')) return;
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(carHitMeshes, false);
    document.body.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
});

let targetYaw = 0;
let currentYaw = 0;
let targetPitch = -0.08;
let currentPitch = -0.08;
let isDragging = false;
let prevX = 0;
let prevY = 0;

window.addEventListener('pointerdown', (e) => {
    if (!pageOverlay.classList.contains('hidden')) return;
    if (e.target.closest('#nav-bar, button, .car-tag')) return;
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
    downPos = { x: e.clientX, y: e.clientY };
});

window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - prevX;
    const deltaY = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;

    targetYaw += deltaX * 0.004;
    targetPitch = THREE.MathUtils.clamp(targetPitch + deltaY * 0.003, -0.52, 0.65);
});

window.addEventListener('pointerup', (e) => {
    if (isDragging) {
        const moveDist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
        // If user clicked (didn't drag), check if they clicked on one of the 4 3D cars
        if (moveDist < 6) {
            pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
            pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
            raycaster.setFromCamera(pointerNDC, camera);
            const hits = raycaster.intersectObjects(carHitMeshes, false);
            if (hits.length > 0 && hits[0].object.userData.sectionKey) {
                openSectionPage(hits[0].object.userData.sectionKey);
            }
        }
    }
    isDragging = false;
});

window.addEventListener('wheel', (e) => {
    if (!pageOverlay.classList.contains('hidden')) return;
    targetYaw -= (e.deltaX || e.deltaY) * 0.0012;
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ============================================================================
// 16. 60-FPS ANIMATION LOOP (CARS + FLOATING LABELS + GIMBAL CAMERA)
// ============================================================================
const upVec = new THREE.Vector3(0, 1, 0);
const projVec = new THREE.Vector3();

function animate() {
    requestAnimationFrame(animate);

    currentYaw += (targetYaw - currentYaw) * 0.08;
    currentPitch += (targetPitch - currentPitch) * 0.08;

    gimbalYawGroup.rotation.y = currentYaw;
    gimbalPitchGroup.rotation.x = currentPitch;

    const camRadius = 4.6;
    const camHeight = Math.max(2.1, 2.8 - Math.sin(currentPitch) * 1.4);

    camera.position.set(
        Math.sin(-currentYaw) * camRadius,
        camHeight,
        Math.cos(-currentYaw) * camRadius
    );

    const lookDist = 30;
    const lookX = Math.sin(-currentYaw) * Math.cos(currentPitch) * lookDist;
    const lookY = 2.6 + Math.sin(currentPitch) * lookDist;
    const lookZ = -Math.cos(-currentYaw) * Math.cos(currentPitch) * lookDist;
    camera.lookAt(lookX, lookY, lookZ);

    const degrees = Math.round((((-currentYaw * 180) / Math.PI) % 360 + 360) % 360);
    document.getElementById('bearing').textContent = `${String(degrees).padStart(3, '0')}°`;

    // Animate ALL vehicles (cars, trucks, buses, motorbikes) along both roads
    const visibleLabels = [];
    allTraffic.forEach((v) => {
        // Prevent vehicles in the same road + lane from driving through each other
        let moveSpeed = v.speed;
        const safeGap = v.type === 'bus' || v.type === 'truck' ? 0.09 : 0.065;
        for (const other of allTraffic) {
            if (other === v || other.isCityRoad !== v.isCityRoad || other.dir !== v.dir) continue;
            if (Math.abs(other.laneOffset - v.laneOffset) > 0.3) continue;

            const distAhead = (other.t - v.t) * v.dir;
            if (distAhead > 0 && distAhead < safeGap) {
                moveSpeed = Math.min(moveSpeed, other.speed);
                // If too close (e.g. just wrapped around), hold position briefly
                if (distAhead < safeGap * 0.65) moveSpeed = 0;
            }
        }

        v.t += moveSpeed * v.dir * 0.016;

        // Wrap slightly earlier so vehicles never reach the drop-off/end of the mountain road
        const maxT = v.isCityRoad ? 0.68 : 0.60;
        if (v.t > maxT) v.t = 0.03;
        if (v.t < 0.03) v.t = maxT;

        const p2 = v.curve.getPointAt(v.t);
        const tangent = v.curve.getTangentAt(v.t).normalize();
        const right = new THREE.Vector3().crossVectors(tangent, upVec).normalize();

        const posX = p2.x + right.x * v.laneOffset;
        const posZ = p2.z + right.z * v.laneOffset;
        const halfW = v.isCityRoad ? 4.6 : 3.8;
        const posY = Math.max(
            getRoadSurfaceY(p2.x, p2.z, v.isCityRoad),
            getRoadSurfaceY(p2.x - right.x * halfW, p2.z - right.z * halfW, v.isCityRoad),
            getRoadSurfaceY(p2.x + right.x * halfW, p2.z + right.z * halfW, v.isCityRoad)
        ) + 0.02;

        const aheadT = THREE.MathUtils.clamp(v.t + 0.015 * v.dir, 0.01, 0.99);
        const aheadP2 = v.curve.getPointAt(aheadT);
        const aheadTangent = v.curve.getTangentAt(aheadT).normalize();
        const aheadRight = new THREE.Vector3().crossVectors(aheadTangent, upVec).normalize();
        const aheadX = aheadP2.x + aheadRight.x * v.laneOffset;
        const aheadZ = aheadP2.z + aheadRight.z * v.laneOffset;
        const aheadY = Math.max(
            getRoadSurfaceY(aheadP2.x, aheadP2.z, v.isCityRoad),
            getRoadSurfaceY(aheadP2.x - aheadRight.x * halfW, aheadP2.z - aheadRight.z * halfW, v.isCityRoad),
            getRoadSurfaceY(aheadP2.x + aheadRight.x * halfW, aheadP2.z + aheadRight.z * halfW, v.isCityRoad)
        ) + 0.15;

        v.mesh.position.set(posX, posY, posZ);
        v.mesh.lookAt(aheadX, aheadY, aheadZ);

        if (v.isPortal) {
            projVec.set(posX, posY + 2.8, posZ);
            projVec.project(camera);

            const isVisible = projVec.z < 1 && projVec.x >= -1.05 && projVec.x <= 1.05 && projVec.y >= -1.05 && projVec.y <= 1.05;
            if (isVisible && pageOverlay.classList.contains('hidden')) {
                const screenX = (projVec.x * 0.5 + 0.5) * window.innerWidth;
                const screenY = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
                visibleLabels.push({ el: v.tagEl, x: screenX, y: screenY, z: projVec.z });
            } else {
                v.tagEl.style.display = 'none';
            }
        }
    });

    // Anti-overlap solver: sort closest-first and push colliding labels cleanly upward
    visibleLabels.sort((a, b) => a.z - b.z);
    const placed = [];
    visibleLabels.forEach((lbl) => {
        let adjustedY = lbl.y;
        for (const p of placed) {
            if (Math.abs(lbl.x - p.x) < 165 && Math.abs(adjustedY - p.y) < 42) {
                adjustedY = p.y - 44;
            }
        }
        placed.push({ x: lbl.x, y: adjustedY });
        lbl.el.style.display = 'block';
        lbl.el.style.left = `${lbl.x}px`;
        lbl.el.style.top = `${adjustedY}px`;
    });

    clouds.forEach((cloud) => {
        cloud.angle += cloud.speed * 0.016;
        cloud.group.position.x = Math.cos(cloud.angle) * cloud.radius;
        cloud.group.position.z = Math.sin(cloud.angle) * cloud.radius;
        cloud.group.lookAt(0, cloud.group.position.y, 0);
    });

    renderer.render(scene, camera);
}

animate();