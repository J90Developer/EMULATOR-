let scene, camera, renderer, cube;
let animationId;
let isEmulating = false;

// Initialize Three.js scene
function initEmulatorCanvas() {
    const container = document.getElementById('emu-canvas-container');
    
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    
    // Remove old canvas if exists
    const oldCanvas = container.querySelector('canvas');
    if(oldCanvas) oldCanvas.remove();
    
    container.appendChild(renderer.domElement);

    // Create a stylized GameCube
    const geometry = new THREE.BoxGeometry(2, 2, 2);
    
    // Wireframe for that "emulator rendering" look
    const material = new THREE.MeshBasicMaterial({ 
        color: 0x00d2ff, 
        wireframe: true,
        transparent: true,
        opacity: 0.8
    });
    
    // Solid inner cube
    const innerMaterial = new THREE.MeshPhongMaterial({
        color: 0x1a1a24,
        shininess: 100
    });
    
    cube = new THREE.Group();
    cube.add(new THREE.Mesh(geometry, material));
    cube.add(new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.9, 1.9), innerMaterial));
    
    scene.add(cube);

    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(5, 5, 5);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0x404040));

    camera.position.z = 5;

    // Handle resize
    window.addEventListener('resize', () => {
        if(isEmulating) {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        }
    });
}

function animate() {
    if(!isEmulating) return;
    
    animationId = requestAnimationFrame(animate);
    
    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;
    
    // Simulate random FPS fluctuation for realism
    if(Math.random() > 0.9) {
        const fps = Math.floor(58 + Math.random() * 3);
        document.querySelector('.fps-counter').textContent = `${fps} FPS`;
    }

    renderer.render(scene, camera);
}

// Tab Switching Logic
function switchTab(tabId) {
    // Remove active class from all nav items and views
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.querySelectorAll('.view-section').forEach(view => {
        view.classList.remove('active');
        // reset animation
        view.style.animation = 'none';
        view.offsetHeight; // trigger reflow
        view.style.animation = null; 
    });
    
    // Add active class to target nav item and view
    document.getElementById(`nav-${tabId}`).classList.add('active');
    document.getElementById(`view-${tabId}`).classList.add('active');
}

// UI Logic
function launchGame(title, coverSrc) {
    document.getElementById('running-game-title').textContent = title;
    const overlay = document.getElementById('emulation-overlay');
    const bootSequence = document.getElementById('boot-sequence');
    
    overlay.classList.add('active');
    bootSequence.style.display = 'flex';
    
    // Re-initialize to ensure correct sizing
    initEmulatorCanvas();
    renderer.domElement.style.opacity = '0';
    
    // Simulate boot time
    setTimeout(() => {
        bootSequence.style.display = 'none';
        renderer.domElement.style.opacity = '1';
        renderer.domElement.style.transition = 'opacity 1s ease';
        isEmulating = true;
        animate();
    }, 3500);
}

function exitGame() {
    isEmulating = false;
    cancelAnimationFrame(animationId);
    
    const overlay = document.getElementById('emulation-overlay');
    overlay.classList.remove('active');
}

function triggerAddGame() {
    const input = document.createElement('input');
    input.type = 'file';
    // Allow selecting a whole directory
    input.setAttribute('webkitdirectory', '');
    input.setAttribute('directory', '');
    input.multiple = true;
    
    input.onchange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;
        
        // Valid GameCube extensions for our prototype
        const validExtensions = ['.iso', '.gcm', '.ciso', '.rvz'];
        
        let addedCount = 0;
        
        files.forEach(file => {
            const name = file.name.toLowerCase();
            const isValid = validExtensions.some(ext => name.endsWith(ext));
            
            // For the sake of the prototype, if they pick a folder with no ISOs, 
            // we might want to let them add at least something. But let's stick to valid ones first.
            // If we want to be lenient, we can remove the check, but checking makes it realistic.
            if (!isValid && files.length > 1) return; // Only filter if picking multiple files
            
            let title = file.name;
            // Remove extension for the title
            const lastDot = title.lastIndexOf('.');
            if (lastDot !== -1) {
                title = title.substring(0, lastDot);
            }
            
            // Calculate size in GB
            let sizeInGB = (file.size / (1024 * 1024 * 1024)).toFixed(2) + " GB";
            if (sizeInGB === "0.00 GB") sizeInGB = "1.2 GB"; // fallback for dummy files
            
            const initials = title.substring(0, 3).toUpperCase();
            const gameGrid = document.querySelector('.game-grid');
            
            const newCard = document.createElement('div');
            newCard.className = 'game-card';
            newCard.setAttribute('onclick', `launchGame('${title.replace(/'/g, "\\'")}', '')`);
            
            newCard.innerHTML = `
                <div class="game-cover empty-cover">
                    <span>${initials}</span>
                    <div class="play-overlay">
                        <button class="play-btn">▶</button>
                    </div>
                </div>
                <div class="game-info">
                    <h3>${title}</h3>
                    <p>Nintendo GameCube • ${sizeInGB}</p>
                </div>
            `;
            
            // Insert right after the Add Game card
            const addCard = document.querySelector('.add-game-card');
            gameGrid.insertBefore(newCard, addCard.nextSibling);
            addedCount++;
        });
        
        if (addedCount === 0 && files.length > 0) {
            alert("No valid GameCube ROMs (.iso, .gcm, .rvz) found in the selected directory.");
        }
    };
    
    input.click();
}
