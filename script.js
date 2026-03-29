// CUSTOM CURSOR LOGIC
const cursor = document.querySelector('.custom-cursor');
const follower = document.querySelector('.custom-cursor-follower');
const interactables = document.querySelectorAll('.btn, .card, .headline, .logo, .social-icon');
const textSpans = document.querySelectorAll('.headline .slide-up');

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let followerX = window.innerWidth / 2;
let followerY = window.innerHeight / 2;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Parallax background grid update
    const percentX = mouseX / window.innerWidth;
    const percentY = mouseY / window.innerHeight;
    document.documentElement.style.setProperty('--bg-pos-x', `${percentX * 40}px`);
    document.documentElement.style.setProperty('--bg-pos-y', `${percentY * 40}px`);
});

// Smooth follower animation
function animateCursor() {
    followerX += (mouseX - followerX) * 0.15;
    followerY += (mouseY - followerY) * 0.15;
    
    follower.style.transform = `translate3d(${followerX}px, ${followerY}px, 0) translate(-50%, -50%)`;
    
    requestAnimationFrame(animateCursor);
}
animateCursor();

// Hover interactions
interactables.forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursor.classList.add('hover');
        follower.classList.add('hover');
    });
    el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hover');
        follower.classList.remove('hover');
    });
});


// TEXT FRAGMENTATION EFFECT
// Splits text into letter spans to enable CSS/JS particle animations
textSpans.forEach(span => {
    const text = span.textContent;
    span.textContent = '';
    
    for(let i=0; i<text.length; i++) {
        const letter = document.createElement('span');
        letter.textContent = text[i] === ' ' ? '\u00A0' : text[i];
        letter.style.display = 'inline-block';
        letter.style.transition = 'transform 0.4s ease, opacity 0.4s ease, color 0.4s ease';
        // Store original position context for physics
        letter.setAttribute('data-orig-x', '0');
        letter.setAttribute('data-orig-y', '0');
        span.appendChild(letter);
    }
});

const headlineContainer = document.querySelector('.headline');
if (headlineContainer) {
    headlineContainer.addEventListener('mousemove', (e) => {
    const letters = headlineContainer.querySelectorAll('span span');
    const bounds = headlineContainer.getBoundingClientRect();
    
    // Normalize mouse relative to the headline bounding box
    const mx = e.clientX;
    const my = e.clientY;
    
    letters.forEach(letter => {
        const letterBounds = letter.getBoundingClientRect();
        const lx = letterBounds.left + letterBounds.width / 2;
        const ly = letterBounds.top + letterBounds.height / 2;
        
        const dx = mx - lx;
        const dy = my - ly;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        const maxDist = 80; // How close mouse needs to be to affect letter
        
        if (dist < maxDist) {
            // Push letter away slightly but maintain recognizable shape
            const force = (maxDist - dist) / maxDist;
            const pushX = -(dx / dist) * force * 15; // Max 15px displacement
            const pushY = -(dy / dist) * force * 15;
            const rot = (Math.random() - 0.5) * force * 20; // Slight rotation
            
            letter.style.transform = `translate(${pushX}px, ${pushY}px) rotate(${rot}deg) scale(${1 + force*0.2})`;
            letter.style.opacity = `${1 - force * 0.3}`; // Slightly fade when scattered
            
            if(letter.parentNode.classList.contains('accent-text')) {
                letter.style.color = 'var(--accent-secondary)'; // Flash cyan when hit
            } else {
                letter.style.color = 'var(--accent-primary)'; 
            }
        } else {
            // Reset if mouse is far
            letter.style.transform = `translate(0px, 0px) rotate(0deg) scale(1)`;
            letter.style.opacity = '1';
            letter.style.color = ''; 
        }
    });
});

    headlineContainer.addEventListener('mouseleave', () => {
        const letters = headlineContainer.querySelectorAll('span span');
        letters.forEach(letter => {
            letter.style.transform = `translate(0px, 0px) rotate(0deg) scale(1)`;
            letter.style.opacity = '1';
            letter.style.color = '';
        });
    });
}

// THREE.JS 3D INTERACTIVE PARTICLES
const container = document.getElementById('canvas-container');
if (container) {
    const scene = new THREE.Scene();

// Push camera slightly closer
const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
camera.position.z = 150; // Readjusted camera

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// We will store original positions to snap back to them
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 500; // 20% density for a very clean background

const posArray = new Float32Array(particlesCount * 3);
const origPosArray = new Float32Array(particlesCount * 3);
const colorArray = new Float32Array(particlesCount * 3);
const sizeArray = new Float32Array(particlesCount);
const velocityArray = new Float32Array(particlesCount * 3);

// White/grey palette: Only shades of white for neutral, clean background
const colorPalette = [
    new THREE.Color('#ffffff'), // Pure white
    new THREE.Color('#d9d9d9'), // Light grey
    new THREE.Color('#f0f0f0')  // Off-white
];

for (let i = 0; i < particlesCount; i++) {
    const i3 = i * 3;
    
    // Density gradient: heavily skewed towards the right (1), zero on left (0)
    // Math.sqrt() maps uniform random specifically to a linear density gradient (f(x) = 2x)
    const densityMappedX = Math.sqrt(Math.random()); 
    const widthRange = 360; // Wider than screen to ensure edges are covered
    const heightRange = 220; 
    
    // Shift x so lowest density is on the far left, max is on the right
    const x = (densityMappedX * widthRange) - (widthRange * 0.45);
    const y = (Math.random() - 0.5) * heightRange;
    const z = (Math.random() - 0.5) * 60 - 20;
    
    posArray[i3] = x;
    posArray[i3+1] = y;
    posArray[i3+2] = z;

    origPosArray[i3] = x;
    origPosArray[i3+1] = y;
    origPosArray[i3+2] = z;

    velocityArray[i3] = 0;
    velocityArray[i3+1] = 0;
    velocityArray[i3+2] = 0;
    
    const selectedColor = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    colorArray[i3] = selectedColor.r;
    colorArray[i3+1] = selectedColor.g;
    colorArray[i3+2] = selectedColor.b;
    
    sizeArray[i] = Math.random() * 2.5 + 1.0; // Slightly thicker points for light bg
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
particlesGeometry.setAttribute('size', new THREE.BufferAttribute(sizeArray, 1));

const particlesMaterial = new THREE.PointsMaterial({
    size: 2.0,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.NormalBlending, // Normal blending works better for bright bgs
    depthWrite: false
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// --- NEW INTERACTIVE MORPHING 3D OBJECT (VERSION 2) ---
// Create an imposing liquid metal sphere
const baseRadius = 47.25; // Decreased by 10% from 52.5
const detail = 17; // Increased detail (subdivision 17 = ~5780 faces, double the previous 2880) for ultra-smooth morphing
const objectGeometry = new THREE.IcosahedronGeometry(baseRadius, detail);

// Save original vertices for reference during distortion
const baseVertices = [];
const positionAttr = objectGeometry.attributes.position;
for(let i=0; i<positionAttr.count; i++) {
    baseVertices.push(
        new THREE.Vector3(
            positionAttr.getX(i),
            positionAttr.getY(i),
            positionAttr.getZ(i)
        )
    );
}

// Pitch-black liquid metal / obsidian finish
// We use MeshStandardMaterial for pitch black + high metalness, but environment map is key
const pmremGenerator = new THREE.PMREMGenerator(renderer);
pmremGenerator.compileEquirectangularShader();

// Create a simple dynamic environment map using the scene lights
const renderTarget = new THREE.WebGLCubeRenderTarget(256, {
    format: THREE.RGBAFormat,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter
});
const cubeCamera = new THREE.CubeCamera(1, 1000, renderTarget);
scene.add(cubeCamera);

const objectMaterial = new THREE.MeshPhysicalMaterial({
    color: '#000000', // Pure pitch black
    metalness: 1.0,   // Fully metallic to force it to reflect the environment
    roughness: 0.15,  // Very glossy, slick surface
    clearcoat: 1.0,   // High premium gloss layer 
    clearcoatRoughness: 0.05,
    envMap: renderTarget.texture, // Use dynamic environment map for intense highlights/shadows
    envMapIntensity: 2.0, // Boost reflection contrast heavily
    transparent: true,
    opacity: 0.0 // Start invisible; intro animation fades it in
});

const morphObject = new THREE.Mesh(objectGeometry, objectMaterial);
const introRestX = 75; // Final resting X position
morphObject.position.set(introRestX + 120, 0, 0); // Start far right, off-screen
morphObject.scale.set(0, 0, 0); // Start at zero scale
scene.add(morphObject);

// --- INTRO ANIMATION STATE ---
const introDuration = 1.8; // Total intro duration in seconds
// Elastic ease-out: overshoots slightly then settles
function elasticEaseOut(t) {
    if (t === 0) return 0;
    if (t === 1) return 1;
    const p = 0.4;
    const s = p / 4;
    return Math.pow(2, -10 * t) * Math.sin((t - s) * (2 * Math.PI) / p) + 1;
}
// Simple ease-out quad for position / opacity
function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
}

// Lighting setup to make the dark glossy material pop and show its 3D volume
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(0xffffff, 1.5);
mainLight.position.set(100, 100, 50);
scene.add(mainLight);

const rimLightPrimary = new THREE.DirectionalLight('#ffffff', 2.5); // Pure white
rimLightPrimary.position.set(-50, -20, -50);
scene.add(rimLightPrimary);

const rimLightSecondary = new THREE.DirectionalLight('#ffffff', 2.0); // Pure white
rimLightSecondary.position.set(50, 50, -50);
scene.add(rimLightSecondary);


// Logic to intuitively repel particles from mouse pointer via Raycaster
// We need to map container mouse position to 3D space
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// Add a flat plane to track exact mouse world position
const planeGeo = new THREE.PlaneGeometry(1000, 1000);
const planeMat = new THREE.MeshBasicMaterial({ visible: false });
const interactionPlane = new THREE.Mesh(planeGeo, planeMat);
scene.add(interactionPlane);

let mouseWorldPos = new THREE.Vector3(0, 0, 0);

// NEW: Intuitive interaction state
let targetBulgePos = new THREE.Vector3(0,0,0);
let currentBulgePos = new THREE.Vector3(0,0,0);
let bulgeIntensity = 0;
let currentBulgeIntensity = 0;
let clickRipple = 0;

// Add click listener for ripple effect
document.addEventListener('mousedown', () => {
    if (bulgeIntensity > 0) {
        clickRipple = 1.0; // Trigger ripple when clicking on the blob
    }
});

// Interaction state
let targetScale = 1.0;
let targetObjectRotationX = 0;
let targetObjectRotationY = 0;

document.addEventListener('mousemove', (event) => {
    // Map mouse to canvas container coordinates
    const rect = container.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouse.x = (x / rect.width) * 2 - 1;
    mouse.y = -(y / rect.height) * 2 + 1;

    // Direct parallax mapping for massive intuitive connection
    targetObjectRotationY = mouse.x * 0.5;
    targetObjectRotationX = -mouse.y * 0.5;

    // Raycast to find 3D point (for background particle repel)
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(interactionPlane);
    if(intersects.length > 0) {
        mouseWorldPos.copy(intersects[0].point);
    }
    
    // Check intersection with morph object just for hover effect
    // We check against the massive liquid blob itself
    const objectIntersects = raycaster.intersectObject(morphObject);
    if(objectIntersects.length > 0) {
         cursor.classList.add('hover');
         follower.classList.add('hover');
         targetScale = 1.05; // Smoothly grow slightly on hover (already massive)
         
         // Set bulge target
         targetBulgePos.copy(morphObject.worldToLocal(objectIntersects[0].point.clone()));
         bulgeIntensity = 1.0;
    } else {
         cursor.classList.remove('hover');
         follower.classList.remove('hover');
         targetScale = 1.0; 
         
         bulgeIntensity = 0.0;
    }
});

window.addEventListener('resize', () => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    
    const elapsedTime = clock.getElapsedTime();
    const positions = particlesMesh.geometry.attributes.position.array;
    
    // Repel Logic Settings
    const repelRadius = 40;
    const repelForce = 1.5;
    const returnForce = 0.05;
    const friction = 0.85; // Damping
    
    // Update individual particle positions based on physics
    for(let i = 0; i < particlesCount; i++) {
        const i3 = i * 3;
        
        // Base coordinate waving smoothly over time
        const waveX = Math.sin(elapsedTime * 0.3 + origPosArray[i3+1] * 0.05) * 5;
        const waveY = Math.cos(elapsedTime * 0.2 + origPosArray[i3] * 0.05) * 5;

        // Target original position + wave
        const targetX = origPosArray[i3] + waveX;
        const targetY = origPosArray[i3+1] + waveY;
        const targetZ = origPosArray[i3+2];

        // Current actual position
        let px = positions[i3];
        let py = positions[i3+1];
        let pz = positions[i3+2];

        // Vector from mouse to particle
        const dx = px - mouseWorldPos.x;
        const dy = py - mouseWorldPos.y;
        
        // Calculate distance in 2D plane (ignore depth for stronger effect)
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Repel mouse interaction
        if (dist < repelRadius && dist > 0.1) {
            const force = (repelRadius - dist) / repelRadius; // 1 at center, 0 at edge
            const ax = (dx / dist) * force * repelForce;
            const ay = (dy / dist) * force * repelForce;
            
            // Apply force to velocity
            velocityArray[i3] += ax;
            velocityArray[i3+1] += ay;
            // Also push outwards in Z slightly
            velocityArray[i3+2] += repelForce * force * 0.5;
        }

        // Return force towards target
        velocityArray[i3] += (targetX - px) * returnForce;
        velocityArray[i3+1] += (targetY - py) * returnForce;
        velocityArray[i3+2] += (targetZ - pz) * returnForce;

        // Apply friction
        velocityArray[i3] *= friction;
        velocityArray[i3+1] *= friction;
        velocityArray[i3+2] *= friction;

        // Update positions
        positions[i3] += velocityArray[i3];
        positions[i3+1] += velocityArray[i3+1];
        positions[i3+2] += velocityArray[i3+2];
    }
    
    // Do NOT rotate entire group so density gradient stays anchored to the right
    particlesMesh.rotation.y = 0;
    particlesMesh.rotation.x = 0;
    particlesMesh.rotation.z = 0;
    
    particlesMesh.geometry.attributes.position.needsUpdate = true;
    
    // --- INTRO ANIMATION LOGIC ---
    const introT = Math.min(elapsedTime / introDuration, 1.0);
    const isIntroPlaying = introT < 1.0;

    if (isIntroPlaying) {
        // Scale: elastic overshoot entrance
        const scaleVal = elasticEaseOut(introT);
        morphObject.scale.set(scaleVal, scaleVal, scaleVal);

        // Position: sweep in from the right
        const posProgress = easeOutQuart(introT);
        const introOffsetX = (1 - posProgress) * 120; // Travels 120 units from right
        morphObject.position.x = introRestX + introOffsetX;

        // Opacity: fade in during first 60% of intro
        const fadeT = Math.min(introT / 0.6, 1.0);
        objectMaterial.opacity = easeOutQuart(fadeT);
    } else {
        // Ensure fully settled after intro
        objectMaterial.opacity = 1.0;
        morphObject.position.x = introRestX;
    }

    // --- MASSIVE LIQUID METAL ANIMATION LOGIC ---
    // Smoothly interpolate scale for seamless hover expansion
    // During intro, we still allow hover scale on top of intro scale
    const baseIntroScale = isIntroPlaying ? elasticEaseOut(introT) : 1.0;
    const currentScale = morphObject.scale.x;
    const newScale = isIntroPlaying
        ? baseIntroScale // Don't interfere with intro elastic scale
        : currentScale + (targetScale - currentScale) * 0.05;
    if (!isIntroPlaying) morphObject.scale.set(newScale, newScale, newScale);

    // Apply smooth parallax rotation combined with a slow continuous base spin
    const time = elapsedTime * 0.8; // DOUBLED FLUIDITY SPEED (From 0.4 to 0.8)
    
    // We add the base time rotation to the mouse parallax target
    const finalRotY = targetObjectRotationY + (time * 0.2);
    const finalRotX = targetObjectRotationX + (time * 0.1);
    
    // Smoothly ease actual group rotation towards the target rotation to eliminate jerks
    morphObject.rotation.y += (finalRotY - morphObject.rotation.y) * 0.05;
    morphObject.rotation.x += (finalRotX - morphObject.rotation.x) * 0.05;
    
    // Optional: add a slight floating follow to make it feel more attached to the cursor
    if (!isIntroPlaying) {
        const floatTargetX = introRestX + (mouse.x * 12);
        const floatTargetY = -(mouse.y * 12); // Invert Y for correct screen direction
        morphObject.position.x += (floatTargetX - morphObject.position.x) * 0.05;
        morphObject.position.y += (floatTargetY - morphObject.position.y) * 0.05;
    }
    
    // Smoothly update bulge state
    currentBulgeIntensity += (bulgeIntensity - currentBulgeIntensity) * 0.1;
    if (bulgeIntensity > 0) {
        currentBulgePos.lerp(targetBulgePos, 0.15); // Slide across surface smoothly
    }
    
    // Decay ripple
    clickRipple *= 0.95;
    
    // Morph the vertices using Perlin-noise-like math (Sin/Cos waves)
    // The larger the shape, the more displacement we need
    const morphPositions = morphObject.geometry.attributes.position;
    
    for(let i=0; i<baseVertices.length; i++) {
        // Base vertex reference
        const v = baseVertices[i];
        
        // Compute waves for organic fluid distortion
        // Frequency and speed doubled for much more fluid action
        const wave1 = Math.sin(v.x * 0.06 + time) * Math.cos(v.y * 0.06 + time);
        const wave2 = Math.sin(v.z * 0.06 + time * 0.8);
        let noise = wave1 + wave2; // Range roughly -2 to 2
        
        // Add magnetic bulge interaction reaching for the cursor
        let mousePull = 0;
        if (currentBulgeIntensity > 0.01) {
            const distToMouse = v.distanceTo(currentBulgePos);
            const interactionRadius = 28; // How wide the bulge is
            if (distToMouse < interactionRadius) {
                // Smooth bell curve falloff
                const pull = Math.pow(1 - (distToMouse / interactionRadius), 2);
                mousePull = pull * 2.5 * currentBulgeIntensity; // Adjust strength of the stretch
            }
        }

        // Add ripple from clicks
        if (clickRipple > 0.01) {
            const distToMouse = v.distanceTo(currentBulgePos);
            const rippleWave = Math.sin(distToMouse * 0.4 - time * 18) * clickRipple * 1.5;
            // Only apply ripple outward from the intersection point
            mousePull += rippleWave * Math.max(0, 1 - (distToMouse / 50)); 
        }

        noise += mousePull;
        
        // Fluid, heavy distortion calculation
        // Increased distortion amount when hovered
        const distortionAmount = 0.25 + ((newScale - 1.0) * 2.5); // Slightly higher base distortion too
        const newRadius = 1 + (noise * distortionAmount);
        
        morphPositions.setXYZ(
            i,
            v.x * newRadius,
            v.y * newRadius,
            v.z * newRadius
        );
    }
    morphObject.geometry.computeVertexNormals();
    morphObject.geometry.attributes.position.needsUpdate = true;
    
    // Update dynamic environment map so reflections are perfectly accurate to the morphing
    morphObject.visible = false;
    cubeCamera.position.copy(morphObject.position);
    cubeCamera.update(renderer, scene);
    morphObject.visible = true;
    
    // Internal light shifting to make the glossy surface "alive" as it catches natural silver reflections
    rimLightPrimary.intensity = 2.5 + Math.sin(time * 2) * 1.0;
    rimLightSecondary.intensity = 2.0 + Math.cos(time * 2.5) * 1.0;

    renderer.render(scene, camera);
}

animate();
} // End wrapper for canvas-container
