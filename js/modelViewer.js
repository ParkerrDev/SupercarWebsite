class ModelViewer {
    constructor(containerId) {
        if (!document.getElementById(containerId)) {
            console.warn('Model viewer container not found');
            return;
        }
        this.container = document.getElementById(containerId);
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.controls = null;
        this.currentModel = null;

        this.init();
    }

    init() {
        // Force container size calculation
        this.container.style.width = '100%';
        this.container.style.height = '300px';
        
        // Setup renderer with explicit size
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight, true);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.container.appendChild(this.renderer.domElement);

        // Remove background color
        this.scene.background = null;
        this.renderer.setClearColor(0x000000, 0);

        // Update camera position for a closer view
        this.camera.position.set(1, 0.5, 1.5); // Much closer camera position
        this.camera.lookAt(0, 0, 0);

        // Add lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(5, 5, 5);
        this.scene.add(directionalLight);

        // Add fill light from opposite side
        const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
        fillLight.position.set(-5, 0, -5);
        this.scene.add(fillLight);

        // Add debug lighting for better visibility
        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
        this.scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1);
        dirLight.position.set(0, 200, 100);
        this.scene.add(dirLight);

        // Set default camera position
        this.camera.position.set(0, 1, 5);

        // Update controls with tighter limits
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.maxDistance = 0.9; // Reduce max zoom out distance
        this.controls.minDistance = 0.5; // Allow closer zoom
        this.controls.target.set(0, 0, 0);
        this.controls.update();

        // Force initial render
        this.renderer.render(this.scene, this.camera);

        // Add resize observer for container
        const resizeObserver = new ResizeObserver(() => {
            this.onWindowResize();
        });
        resizeObserver.observe(this.container);

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize(), false);

        // Start animation loop
        this.animate();
    }

    loadModel(modelPath) {
        console.log('Attempting to load model:', modelPath);
        
        // Add loading manager
        const manager = new THREE.LoadingManager();
        manager.onError = (url) => {
            console.error('Error loading:', url);
        };

        const loader = new THREE.GLTFLoader(manager);
        
        // Remove any leading dot from the path if present
        const cleanPath = modelPath.replace(/^\.\//, '');
        console.log('Loading from path:', cleanPath);

        loader.load(
            cleanPath,
            (gltf) => {
                if (this.currentModel) {
                    this.scene.remove(this.currentModel);
                }

                this.currentModel = gltf.scene;
                this.scene.add(this.currentModel);

                // Center and scale model
                const box = new THREE.Box3().setFromObject(this.currentModel);
                const center = box.getCenter(new THREE.Vector3());
                const size = box.getSize(new THREE.Vector3());

                const maxDim = Math.max(size.x, size.y, size.z);
                const scale = 1 / maxDim;
                this.currentModel.scale.setScalar(scale);

                // Center the model
                this.currentModel.position.x = -center.x * scale;
                this.currentModel.position.y = -center.y * scale;
                this.currentModel.position.z = -center.z * scale;

                // Reset camera
                this.camera.position.set(2, 1, 2);
                this.controls.target.set(0, 0, 0);
                this.controls.update();

                console.log('Model loaded successfully');
                
                // Force a render
                this.renderer.render(this.scene, this.camera);
            },
            (progress) => {
                const percent = (progress.loaded / progress.total * 100);
                console.log('Loading progress:', percent.toFixed(2) + '%');
            },
            (error) => {
                console.error('Error loading model:', error);
            }
        );
    }

    onWindowResize() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height, true);
        this.renderer.render(this.scene, this.camera);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize viewer with model selection handling
window.addEventListener('load', () => {
    if (typeof THREE === 'undefined') {
        console.error('Three.js not loaded');
        return;
    }

    // Add GLTFLoader to THREE namespace
    if (typeof THREE.GLTFLoader === 'undefined') {
        console.error('GLTFLoader not found, adding to THREE namespace');
        THREE.GLTFLoader = GLTFLoader;
    }

    const viewerElement = document.getElementById('model-viewer');
    if (!viewerElement) {
        console.error('Model viewer container not found');
        return;
    }

    const viewer = new ModelViewer('model-viewer');
    console.log('ModelViewer initialized');

    // Test load the model immediately
    const testModelPath = './models/nemesis/nemesis-exterior.glb';
    console.log('Testing model load with path:', testModelPath);
    viewer.loadModel(testModelPath);

    if (typeof Alpine !== 'undefined') {
        Alpine.effect(() => {
            const configuratorEl = document.querySelector('[x-data="configurator"]');
            if (!configuratorEl) return;
            
            try {
                const configurator = Alpine.$data(configuratorEl);
                if (configurator?.selectedModel) {
                    const view = configurator.showInterior ? 'interior' : 'exterior';
                    const modelPath = `models/${configurator.selectedModel.id}/${configurator.selectedModel.id}-${view}.glb`;
                    console.log('Switching to model:', modelPath);
                    viewer.loadModel(modelPath);
                }
            } catch (error) {
                console.error('Error accessing configurator data:', error);
            }
        });
    }
});
