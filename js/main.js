/* ============================================ */
/* KOENIGSEGG AGERA RS — AURA Main Script       */
/* Three.js 3D Engine + Configurator + GSAP     */
/* Premium Interactive Landing Page              */
/* ============================================ */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

// ============================================
// 1. LENIS SMOOTH SCROLL
// ============================================
const lenis = new Lenis({
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
gsap.registerPlugin(ScrollTrigger);

// ============================================
// 2. CUSTOM CURSOR
// ============================================
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;

if (cursorDot && cursorRing) {
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursorDot.style.left = mouseX + 'px';
        cursorDot.style.top = mouseY + 'px';
    });

    function animateCursor() {
        ringX += (mouseX - ringX) * 0.15;
        ringY += (mouseY - ringY) * 0.15;
        cursorRing.style.left = ringX + 'px';
        cursorRing.style.top = ringY + 'px';
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover effect on interactive elements
    const hoverTargets = document.querySelectorAll('a, button, .config-option, .gallery-item, .perf-card');
    hoverTargets.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorDot.classList.add('hover');
            cursorRing.classList.add('hover');
        });
        el.addEventListener('mouseleave', () => {
            cursorDot.classList.remove('hover');
            cursorRing.classList.remove('hover');
        });
    });
}

// ============================================
// 3. PRELOADER
// ============================================
const preloader = document.getElementById('preloader');
const preloaderFill = document.getElementById('preloaderFill');
const preloaderText = document.getElementById('preloaderText');
let loadProgress = 0;

const PRELOADER_MESSAGES = [
    'Initializing Experience...',
    'Loading Assets...',
    'Preparing 3D Engine...',
    'Calibrating Renderer...',
    'Almost Ready...',
];

function updatePreloader(progress) {
    loadProgress = Math.max(loadProgress, progress);
    if (preloaderFill) preloaderFill.style.width = loadProgress + '%';

    // Update message based on progress
    if (preloaderText) {
        const idx = Math.min(Math.floor(progress / 25), PRELOADER_MESSAGES.length - 1);
        preloaderText.textContent = PRELOADER_MESSAGES[idx];
    }
}

function hidePreloader() {
    updatePreloader(100);
    setTimeout(() => {
        if (preloader) preloader.classList.add('hidden');
        startHeroAnimation();
    }, 600);
}

// Fallback: hide preloader after 5 seconds no matter what
setTimeout(hidePreloader, 5000);

// ============================================
// 4. NAVBAR
// ============================================
const navbar = document.getElementById('navbar');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        navLinks.classList.toggle('active');
    });
}

if (navLinks) {
    navLinks.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuBtn.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });
}

// Smooth anchor scrolling via Lenis
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) lenis.scrollTo(target, { offset: -80 });
    });
});

// ============================================
// 5. HERO ANIMATION
// ============================================
function startHeroAnimation() {
    const tl = gsap.timeline();

    tl.to('.hero-tag', { opacity: 1, duration: 0.8, ease: 'power3.out' })
        .to('.title-line[data-anim="1"]', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4')
        .to('.title-line[data-anim="2"]', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4')
        .to('.title-line[data-anim="3"]', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4')
        .to('.hero-subtitle', { opacity: 1, duration: 0.6, ease: 'power3.out' }, '-=0.3')
        .to('.hero-actions', { opacity: 1, duration: 0.6, ease: 'power3.out' }, '-=0.3');

    // Parallax on hero image
    gsap.to('.hero-bg-img', {
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
        },
        y: 120,
        scale: 1.2,
    });
}

// ============================================
// 6. STATS COUNTER ANIMATION
// ============================================
function animateCounter(element, target) {
    const duration = 2000;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(target * eased);
        element.textContent = current.toLocaleString();
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

ScrollTrigger.create({
    trigger: '#stats',
    start: 'top 85%',
    once: true,
    onEnter: () => {
        document.querySelectorAll('.stat-value').forEach(el => {
            const target = parseInt(el.dataset.target);
            if (!isNaN(target)) animateCounter(el, target);
        });
    }
});

// ============================================
// 7. SCROLL-TRIGGERED SECTION ANIMATIONS
// ============================================

// Story section
gsap.from('.story-images', {
    scrollTrigger: { trigger: '.story-grid', start: 'top 80%' },
    x: -60, opacity: 0, duration: 1, ease: 'power3.out'
});

gsap.from('.story-content', {
    scrollTrigger: { trigger: '.story-grid', start: 'top 80%' },
    x: 60, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.2
});

// Performance cards
gsap.from('.perf-card', {
    scrollTrigger: { trigger: '.perf-grid', start: 'top 80%' },
    y: 60, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out'
});

// Gallery items
gsap.from('.gallery-item', {
    scrollTrigger: { trigger: '.gallery-grid', start: 'top 80%' },
    y: 40, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out'
});

// Reserve section
gsap.from('.reserve-content', {
    scrollTrigger: { trigger: '.reserve-section', start: 'top 70%' },
    y: 60, opacity: 0, duration: 1.2, ease: 'power3.out'
});

gsap.from('.reserve-badge', {
    scrollTrigger: { trigger: '.reserve-badges', start: 'top 85%' },
    y: 30, opacity: 0, duration: 0.6, stagger: 0.15, ease: 'power3.out'
});

// Reserve background parallax
gsap.to('.reserve-bg-img', {
    scrollTrigger: {
        trigger: '.reserve-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
    },
    y: 80,
    scale: 1.1,
});

// Section headers
gsap.utils.toArray('.section-header, .config-header').forEach(header => {
    gsap.from(header.children, {
        scrollTrigger: { trigger: header, start: 'top 85%' },
        y: 30, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out'
    });
});

// ============================================
// 8. THREE.JS 3D CONFIGURATOR ENGINE
// ============================================

const CAMERA_VIEWS = {
    default: { pos: [100, 47, 100], target: [0, 30, 0] },
    front: { pos: [0, 100, 500], target: [0, 30, 0] },
    rear: { pos: [0, 120, -500], target: [0, 30, 0] },
    top: { pos: [0, 600, 0], target: [0, 0, 0] },
};

// Camera positions for each config category
const CATEGORY_VIEWS = {
    paint: { pos: [130, 35, 80], target: [0, 15, 0] },     // lower front-left 3/4 view
    wheels: { pos: [140, 25, 0], target: [0, 10, 0] },        // side-on, low, zoomed to see both wheels
    exhaust: { pos: [-30, 40, -130], target: [0, 15, 0] },    // nearly straight rear, slight slant
};

class AuraEngine {
    constructor() {
        this.viewport = document.getElementById('configViewport');
        this.canvas = document.getElementById('configuratorCanvas');
        this.loadingEl = document.getElementById('configLoading');

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.carObject = null;
        this.materials = {};
        this.wheelMeshes = [];
        this.bodyMeshes = [];
        this.floor = null;
        this.floorMaterial = null;
        this.sunsetTexture = null;
        this.sunsetFloorTexture = null;

        // Lights
        this.keyLight = null;
        this.fillLight = null;
        this.rimLight = null;
        this.topLight = null;
        this.sunRayLight = null;

        this.currentEnv = 'studio';
        this.autoRotate = true;
        this.init();
    }

    init() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x050505);
        this.scene.fog = new THREE.FogExp2(0x050505, 0.00015);

        // Camera
        const rect = this.viewport.getBoundingClientRect();
        this.camera = new THREE.PerspectiveCamera(40, rect.width / rect.height, 1, 8000);
        this.camera.position.set(...CAMERA_VIEWS.default.pos);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true,
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setSize(rect.width, rect.height);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.1;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Textures
        this.sunsetTexture = this.createSunsetGradient();
        this.sunsetFloorTexture = this.createSunsetFloorGradient();

        // Lighting
        this.setupLights();

        // Floor
        this.setupFloor();

        // Particles
        this.setupParticles();

        // Materials palette
        this.setupMaterials();

        // Load OBJ model
        this.loadModel();

        // Controls
        this.controls = new OrbitControls(this.camera, this.canvas);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 150;
        this.controls.maxDistance = 900;
        this.controls.maxPolarAngle = Math.PI / 2.1;
        this.controls.target.set(...CAMERA_VIEWS.default.target);
        this.controls.enablePan = false;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.5;

        // Stop auto-rotate on user interaction
        this.canvas.addEventListener('pointerdown', () => {
            this.controls.autoRotate = false;
        });

        // Resize
        window.addEventListener('resize', () => this.onResize());

        // Animate
        this.animate();
    }

    setupLights() {
        this.keyLight = new THREE.SpotLight(0xffffff, 400, 0, Math.PI / 3, 0.5, 1);
        this.keyLight.position.set(200, 300, 200);
        this.keyLight.castShadow = true;
        this.keyLight.shadow.mapSize.width = 2048;
        this.keyLight.shadow.mapSize.height = 2048;
        this.scene.add(this.keyLight);

        this.fillLight = new THREE.DirectionalLight(0xddeeff, 8);
        this.fillLight.position.set(-200, 150, -200);
        this.scene.add(this.fillLight);

        this.rimLight = new THREE.DirectionalLight(0xffffff, 10);
        this.rimLight.position.set(-200, 60, 250);
        this.scene.add(this.rimLight);

        this.topLight = new THREE.DirectionalLight(0xffffff, 6);
        this.topLight.position.set(0, 400, 0);
        this.scene.add(this.topLight);

        // Subtle ambient
        this.scene.add(new THREE.AmbientLight(0x222222, 1));

        // Golden hour ray light — warm spotlight that creates a subtle golden patch
        this.sunRayLight = new THREE.SpotLight(0xffaa44, 0, 500, Math.PI / 8, 0.7, 1.5);
        this.sunRayLight.position.set(-80, 120, 60);
        this.sunRayLight.target.position.set(10, 20, 0);
        this.scene.add(this.sunRayLight);
        this.scene.add(this.sunRayLight.target);
    }

    setupFloor() {
        const geo = new THREE.CircleGeometry(1200, 64);
        this.floorMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            roughness: 0.3,
            metalness: 0.5,
        });
        this.floor = new THREE.Mesh(geo, this.floorMaterial);
        this.floor.rotation.x = -Math.PI / 2;
        this.floor.position.y = -1;
        this.floor.receiveShadow = true;
        this.scene.add(this.floor);
    }

    setupParticles() {
        const geo = new THREE.BufferGeometry();
        const count = 1500;
        const posArr = new Float32Array(count * 3);
        for (let i = 0; i < count * 3; i++) {
            posArr[i] = (Math.random() - 0.5) * 30;
        }
        geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
        const mat = new THREE.PointsMaterial({
            size: 0.015,
            color: 0xD4A84B,
            transparent: true,
            opacity: 0.35,
        });
        this.particles = new THREE.Points(geo, mat);
        this.scene.add(this.particles);
    }

    setupMaterials() {
        this.materials = {
            // Paint — darker metallics that highlight body contours
            'midnight-purple': new THREE.MeshStandardMaterial({ color: 0x2a1040, metalness: 0.85, roughness: 0.25 }),
            'frozen-blue': new THREE.MeshStandardMaterial({ color: 0x1a3c5a, metalness: 0.7, roughness: 0.35 }),
            'obsidian-black': new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.85, roughness: 0.2 }),
            'gunmetal-grey': new THREE.MeshStandardMaterial({ color: 0x3a3a3a, metalness: 0.9, roughness: 0.2 }),
            'deep-teal': new THREE.MeshStandardMaterial({ color: 0x0a4040, metalness: 0.75, roughness: 0.3 }),
            'titanium-olive': new THREE.MeshStandardMaterial({ color: 0x2b2e21, metalness: 0.7, roughness: 0.5 }),

            // Wheels
            'silver-wheels': new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.9, roughness: 0.15 }),
            'gold-wheels': new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.85, roughness: 0.15 }),
            'carbon-wheels': new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.4, roughness: 0.8 }),
            'bronze-wheels': new THREE.MeshStandardMaterial({ color: 0xcd7f32, metalness: 0.8, roughness: 0.2 }),
            'magnesium-wheels': new THREE.MeshStandardMaterial({ color: 0x7a7a7a, metalness: 0.85, roughness: 0.18 }),
        };
    }

    loadModel() {
        const loader = new OBJLoader();
        updatePreloader(20);

        loader.load(
            'koenigsegg.obj',
            (object) => {
                updatePreloader(90);
                this.carObject = object;
                this.carObject.scale.set(3.84, 3.84, 3.84);
                this.carObject.position.set(0, -1.0, 0);

                this.carObject.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });

                // Separate body vs wheels by vertex count
                // The body mesh has the most vertices, wheels are smaller
                const meshes = [];
                this.carObject.traverse((child) => {
                    if (child.isMesh) meshes.push(child);
                });

                // Sort by vertex count descending
                meshes.sort((a, b) => {
                    const aCount = a.geometry.attributes.position ? a.geometry.attributes.position.count : 0;
                    const bCount = b.geometry.attributes.position ? b.geometry.attributes.position.count : 0;
                    return bCount - aCount;
                });

                // Largest mesh = body, rest = wheels
                if (meshes.length > 0) {
                    this.bodyMeshes = [meshes[0]];
                    this.wheelMeshes = meshes.slice(1);
                }

                // Apply initial materials
                this.bodyMeshes.forEach(m => {
                    m.material = this.materials['midnight-purple'];
                });
                this.wheelMeshes.forEach(m => {
                    m.material = this.materials['silver-wheels'];
                });

                this.scene.add(this.carObject);

                // Initial spin
                gsap.from(this.carObject.rotation, {
                    y: Math.PI * 2,
                    duration: 2.5,
                    ease: 'power2.out',
                });

                if (this.loadingEl) this.loadingEl.style.display = 'none';
                hidePreloader();
            },
            (xhr) => {
                if (xhr.total > 0) {
                    const pct = (xhr.loaded / xhr.total) * 70 + 20;
                    updatePreloader(pct);
                }
            },
            (error) => {
                console.error('Error loading OBJ:', error);
                if (this.loadingEl) this.loadingEl.innerHTML = '<span>Failed to load model</span>';
                hidePreloader();
            }
        );
    }

    createSunsetGradient() {
        const c = document.createElement('canvas');
        c.width = 2; c.height = 512;
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 0, 512);
        g.addColorStop(0, '#080412');
        g.addColorStop(0.4, '#1a0a1e');
        g.addColorStop(0.75, '#3a1420');
        g.addColorStop(1, '#cc3300');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 2, 512);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    createSunsetFloorGradient() {
        const c = document.createElement('canvas');
        c.width = 1024; c.height = 1024;
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(512, 512, 0, 512, 512, 512);
        g.addColorStop(0, '#8a7060');
        g.addColorStop(0.3, '#5a4535');
        g.addColorStop(0.7, '#3a2518');
        g.addColorStop(1, '#1a0a05');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 1024, 1024);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
    }

    setEnvironment(type) {
        this.currentEnv = type;

        // Smooth transition with GSAP
        if (type === 'sunset') {
            gsap.to(this.scene.background, {
                r: 0, g: 0, b: 0,
                duration: 0.5,
                onComplete: () => {
                    this.scene.background = this.sunsetTexture;
                }
            });
            this.scene.fog.color.setHex(0xff3300);
            this.scene.fog.density = 0.001;
            this.floorMaterial.map = this.sunsetFloorTexture;
            this.floorMaterial.color.setHex(0xffffff);
            this.floorMaterial.needsUpdate = true;

            gsap.to(this.keyLight, { intensity: 1200, duration: 1 });
            this.keyLight.position.set(100, 300, 100);
            gsap.to(this.fillLight, { intensity: 18, duration: 1 });
            this.fillLight.color.setHex(0xffffff);
            gsap.to(this.rimLight, { intensity: 22, duration: 1 });

            // Turn on golden ray patch
            gsap.to(this.sunRayLight, { intensity: 150, duration: 1.5, ease: 'power2.inOut' });
        } else {
            this.scene.background = new THREE.Color(0x050505);
            this.scene.fog.color.setHex(0x050505);
            this.scene.fog.density = 0.00015;
            this.floorMaterial.map = null;
            this.floorMaterial.color.setHex(0x1a1a1a);
            this.floorMaterial.needsUpdate = true;

            gsap.to(this.keyLight, { intensity: 400, duration: 1 });
            this.keyLight.position.set(200, 300, 200);
            gsap.to(this.fillLight, { intensity: 8, duration: 1 });
            this.fillLight.color.setHex(0xddeeff);
            gsap.to(this.rimLight, { intensity: 10, duration: 1 });

            // Turn off golden ray
            gsap.to(this.sunRayLight, { intensity: 0, duration: 1 });
        }
    }

    setPaint(paintKey) {
        if (!this.carObject || !this.materials[paintKey]) return;
        const mat = this.materials[paintKey];

        // Only change body meshes, not wheels — no rotation, stays still
        this.bodyMeshes.forEach(mesh => {
            mesh.material = mat;
            mesh.material.needsUpdate = true;
        });
    }

    setWheels(wheelKey) {
        const mat = this.materials[wheelKey + '-wheels'];
        if (!mat || this.wheelMeshes.length === 0) return;

        // Apply material to wheel meshes only
        this.wheelMeshes.forEach(mesh => {
            mesh.material = mat;
            mesh.material.needsUpdate = true;
        });
    }

    focusView(viewName) {
        const view = CAMERA_VIEWS[viewName] || CAMERA_VIEWS.default;

        // Temporarily stop auto-rotate during camera transition
        this.controls.autoRotate = false;

        gsap.to(this.camera.position, {
            x: view.pos[0], y: view.pos[1], z: view.pos[2],
            duration: 2.5, ease: 'power3.inOut'
        });
        gsap.to(this.controls.target, {
            x: view.target[0], y: view.target[1], z: view.target[2],
            duration: 2.5, ease: 'power3.inOut',
            onComplete: () => {
                // Resume auto-rotate if on default view
                if (viewName === 'default') {
                    this.controls.autoRotate = true;
                }
            }
        });
    }

    onResize() {
        if (!this.viewport || !this.camera || !this.renderer) return;
        const rect = this.viewport.getBoundingClientRect();
        this.camera.aspect = rect.width / rect.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(rect.width, rect.height);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        if (this.particles) this.particles.rotation.y += 0.0003;
        if (this.controls) this.controls.update();
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }
}

// ============================================
// 9. CONFIGURATOR STATE & PRICING
// ============================================

const BASE_PRICE = 2100000;

const OPTION_NAMES = {
    paint: {
        'midnight-purple': 'Midnight Purple',
        'frozen-blue': 'Frozen Blue',
        'obsidian-black': 'Obsidian Black',
        'gunmetal-grey': 'Gunmetal Grey',
        'deep-teal': 'Deep Teal',
        'titanium-olive': 'Titanium Olive',
    },
    wheels: {
        'silver': 'Silver Forged',
        'gold': 'Gold Forged',
        'carbon': 'Carbon Fiber',
        'bronze': 'Bronze Satin',
        'magnesium': 'Magnesium Forged',
    },
    exhaust: {
        'standard': 'Standard Steel',
        'titanium': 'Titanium Sport',
        'inconel': 'Inconel Race',
    },
    scene: {
        'studio': 'Studio Dark',
        'sunset': 'Golden Hour',
    }
};

let currentConfig = {
    paint: { value: 'midnight-purple', price: 0 },
    wheels: { value: 'silver', price: 0 },
    exhaust: { value: 'standard', price: 0 },
    scene: { value: 'studio', price: 0 },
};

function formatPrice(num) {
    return '$' + num.toLocaleString();
}

function updatePriceCard() {
    const optionsContainer = document.getElementById('priceOptions');
    const totalEl = document.getElementById('priceTotal');
    let optionsTotal = 0;
    let html = '';

    for (const [cat, data] of Object.entries(currentConfig)) {
        if (cat === 'scene') continue; // No price for scenes
        if (data.price > 0) {
            html += `<div class="price-option-item">
                <span>${OPTION_NAMES[cat][data.value]}</span>
                <span class="poi-price">+${formatPrice(data.price)}</span>
            </div>`;
            optionsTotal += data.price;
        }
    }

    if (html === '') {
        html = '<div class="price-option-item"><span style="color: var(--text-tertiary)">No additional options</span><span></span></div>';
    }

    optionsContainer.innerHTML = html;

    const newTotal = BASE_PRICE + optionsTotal;
    const totalText = formatPrice(newTotal);

    // Animate the total change
    gsap.to(totalEl, {
        duration: 0.05,
        onComplete: () => {
            totalEl.textContent = totalText;
        }
    });

    // Update summary
    document.getElementById('summaryPaint').textContent = OPTION_NAMES.paint[currentConfig.paint.value];
    document.getElementById('summaryWheels').textContent = OPTION_NAMES.wheels[currentConfig.wheels.value];
    document.getElementById('summaryExhaust').textContent = OPTION_NAMES.exhaust[currentConfig.exhaust.value];
    document.getElementById('summaryScene').textContent = OPTION_NAMES.scene[currentConfig.scene.value];
}

// ============================================
// 10. INIT CONFIGURATOR UI
// ============================================

let engine = null;

// Initialize engine when configurator section enters viewport
const configObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !engine) {
            engine = new AuraEngine();
            configObserver.disconnect();
        }
    });
}, { rootMargin: '200px' });

const configSection = document.getElementById('configurator');
if (configSection) configObserver.observe(configSection);

// Config option click handlers
document.querySelectorAll('.config-option').forEach(btn => {
    btn.addEventListener('click', () => {
        const type = btn.dataset.type;
        const value = btn.dataset.value;
        const price = parseInt(btn.dataset.price) || 0;

        // Update active class with animation
        const siblings = btn.closest('.config-options').querySelectorAll('.config-option');
        siblings.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Quick scale punch on click
        gsap.fromTo(btn, { scale: 0.95 }, { scale: 1, duration: 0.3, ease: 'back.out(1.7)' });

        // Update config state
        currentConfig[type] = { value, price };

        // Apply 3D changes
        if (engine) {
            if (type === 'paint') engine.setPaint(value);
            if (type === 'wheels') engine.setWheels(value);
            if (type === 'scene') engine.setEnvironment(value);
        }

        // Update price
        updatePriceCard();

        // Animate price flash
        const totalEl = document.getElementById('priceTotal');
        gsap.fromTo(totalEl, { scale: 1.15, color: '#E8C36A' }, { scale: 1, color: '#D4A84B', duration: 0.4, ease: 'power2.out' });
    });
});

// View buttons
document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const view = btn.dataset.view;

        // Update active state
        document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        if (engine) engine.focusView(view);
    });
});

// ============================================
// 10.2 QUOTE POPUP MODAL
// ============================================
const quoteOverlay = document.getElementById('quoteOverlay');
const quoteClose = document.getElementById('quoteClose');
const quoteDetails = document.getElementById('quoteDetails');
const quoteTotalPrice = document.getElementById('quoteTotalPrice');
const quoteReserveBtn = document.getElementById('quoteReserveBtn');

function openQuotePopup() {
    // Build details HTML
    let html = '';
    let optionsTotal = 0;

    // Base price row
    html += `<div class="quote-detail-row" style="animation-delay: 0s">
        <span class="qd-label">Base Vehicle</span>
        <div><span class="qd-value">Agera RS</span><span class="qd-price">${formatPrice(BASE_PRICE)}</span></div>
    </div>`;

    // Paint
    const paintName = OPTION_NAMES.paint[currentConfig.paint.value];
    const paintPrice = currentConfig.paint.price;
    html += `<div class="quote-detail-row" style="animation-delay: 0.05s">
        <span class="qd-label">Exterior Paint</span>
        <div><span class="qd-value">${paintName}</span><span class="qd-price">${paintPrice > 0 ? '+' + formatPrice(paintPrice) : 'Included'}</span></div>
    </div>`;
    optionsTotal += paintPrice;

    // Wheels
    const wheelsName = OPTION_NAMES.wheels[currentConfig.wheels.value];
    const wheelsPrice = currentConfig.wheels.price;
    html += `<div class="quote-detail-row" style="animation-delay: 0.1s">
        <span class="qd-label">Wheel Finish</span>
        <div><span class="qd-value">${wheelsName}</span><span class="qd-price">${wheelsPrice > 0 ? '+' + formatPrice(wheelsPrice) : 'Included'}</span></div>
    </div>`;
    optionsTotal += wheelsPrice;

    // Exhaust
    const exhaustName = OPTION_NAMES.exhaust[currentConfig.exhaust.value];
    const exhaustPrice = currentConfig.exhaust.price;
    html += `<div class="quote-detail-row" style="animation-delay: 0.15s">
        <span class="qd-label">Exhaust System</span>
        <div><span class="qd-value">${exhaustName}</span><span class="qd-price">${exhaustPrice > 0 ? '+' + formatPrice(exhaustPrice) : 'Included'}</span></div>
    </div>`;
    optionsTotal += exhaustPrice;

    // Environment
    const sceneName = OPTION_NAMES.scene[currentConfig.scene.value];
    html += `<div class="quote-detail-row" style="animation-delay: 0.2s">
        <span class="qd-label">Showroom</span>
        <div><span class="qd-value">${sceneName}</span><span class="qd-price">—</span></div>
    </div>`;

    quoteDetails.innerHTML = html;
    quoteTotalPrice.textContent = formatPrice(BASE_PRICE + optionsTotal);

    // Reset reserve button
    quoteReserveBtn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span>Reserve Now</span>';
    quoteReserveBtn.classList.remove('reserved');

    // Show popup
    quoteOverlay.classList.add('active');
}

function closeQuotePopup() {
    quoteOverlay.classList.remove('active');
}

// Open on "Request a Quote" click
document.getElementById('requestQuoteBtn')?.addEventListener('click', openQuotePopup);

// Close handlers
quoteClose?.addEventListener('click', closeQuotePopup);
quoteOverlay?.addEventListener('click', (e) => {
    if (e.target === quoteOverlay) closeQuotePopup();
});

// Reserve Now button
quoteReserveBtn?.addEventListener('click', () => {
    quoteReserveBtn.innerHTML = '<span>✓ Reservation Confirmed!</span>';
    quoteReserveBtn.classList.add('reserved');
    gsap.fromTo(quoteReserveBtn, { scale: 0.95 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && quoteOverlay.classList.contains('active')) {
        closeQuotePopup();
    }
});

// Initialize price card
updatePriceCard();

// ============================================
// 10.5 ACCORDION TOGGLE
// ============================================
document.querySelectorAll('[data-accordion]').forEach(title => {
    title.addEventListener('click', () => {
        const group = title.closest('.config-accordion');
        const isOpen = group.classList.contains('open');

        // Close all accordion groups
        document.querySelectorAll('.config-accordion').forEach(g => g.classList.remove('open'));

        // If it wasn't open, open it and animate camera
        if (!isOpen) {
            group.classList.add('open');

            // Detect which category was opened and move camera
            if (engine) {
                const optionsEl = group.querySelector('.config-options');
                let category = null;
                if (optionsEl.classList.contains('paint-options')) category = 'paint';
                else if (optionsEl.classList.contains('wheel-options')) category = 'wheels';
                else if (optionsEl.classList.contains('exhaust-options')) category = 'exhaust';

                if (category && CATEGORY_VIEWS[category]) {
                    const view = CATEGORY_VIEWS[category];
                    engine.controls.autoRotate = false;
                    gsap.to(engine.camera.position, {
                        x: view.pos[0], y: view.pos[1], z: view.pos[2],
                        duration: 1.8, ease: 'power3.inOut'
                    });
                    gsap.to(engine.controls.target, {
                        x: view.target[0], y: view.target[1], z: view.target[2],
                        duration: 1.8, ease: 'power3.inOut'
                    });
                }
            }
        }
    });
});

// ============================================
// 11. QUIRKY MICRO-INTERACTIONS
// ============================================

// Parallax tilt on perf cards
document.querySelectorAll('.perf-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-6px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
    });
});

// Gallery item magnetic effect
document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('mousemove', (e) => {
        const rect = item.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const img = item.querySelector('img');
        if (img) {
            img.style.transformOrigin = `${x * 100}% ${y * 100}%`;
        }
    });
});

// Spec items staggered animation
gsap.from('.spec-item', {
    scrollTrigger: { trigger: '.story-specs', start: 'top 90%' },
    y: 20, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'power3.out'
});

// Footer links stagger
gsap.from('.footer-links a', {
    scrollTrigger: { trigger: '.footer-grid', start: 'top 90%' },
    y: 10, opacity: 0, duration: 0.3, stagger: 0.05, ease: 'power3.out'
});
