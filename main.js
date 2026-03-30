import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { initChat } from './chat.js';

/* @tweakable Background color of the 3D scene */
const sceneBackgroundColor = 0x0d1117;

/* @tweakable Number of git nodes in the background network */
const particleCount = 150;

/* @tweakable Max connection distance between nodes to form lines */
const connectionDistance = 6;

class SceneManager {
    constructor() {
        this.canvas = document.getElementById('bg-canvas');
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(sceneBackgroundColor);

        this.scene = new THREE.Scene();
        
        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.z = 25;

        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.5;
        this.controls.enableZoom = false;
        this.controls.enablePan = false;
        // Clamp vertical rotation
        this.controls.minPolarAngle = Math.PI / 4; 
        this.controls.maxPolarAngle = Math.PI / 1.5;

        this.initNetwork();
        
        window.addEventListener('resize', this.onWindowResize.bind(this));
        
        this.animate();
        
        // Initialize the separate chat module
        initChat();
    }

    initNetwork() {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 40;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 40;

            velocities.push({
                x: (Math.random() - 0.5) * 0.02,
                y: (Math.random() - 0.5) * 0.02,
                z: (Math.random() - 0.5) * 0.02
            });
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0x58a6ff,
            size: 0.3,
            transparent: true,
            opacity: 0.8
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
        this.velocities = velocities;

        this.linesMaterial = new THREE.LineBasicMaterial({
            color: 0x30363d,
            transparent: true,
            opacity: 0.4
        });
        this.linesGeometry = new THREE.BufferGeometry();
        this.lines = new THREE.LineSegments(this.linesGeometry, this.linesMaterial);
        this.scene.add(this.lines);
    }

    updateNetwork() {
        const positions = this.particles.geometry.attributes.position.array;
        
        // Move particles
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] += this.velocities[i].x;
            positions[i * 3 + 1] += this.velocities[i].y;
            positions[i * 3 + 2] += this.velocities[i].z;

            // Simple boundary bounce
            const bound = 20;
            if (Math.abs(positions[i * 3]) > bound) this.velocities[i].x *= -1;
            if (Math.abs(positions[i * 3 + 1]) > bound) this.velocities[i].y *= -1;
            if (Math.abs(positions[i * 3 + 2]) > bound) this.velocities[i].z *= -1;
        }
        
        this.particles.geometry.attributes.position.needsUpdate = true;

        // Draw dynamic connecting lines
        const linePositions = [];
        for (let i = 0; i < particleCount; i++) {
            for (let j = i + 1; j < particleCount; j++) {
                const dx = positions[i * 3] - positions[j * 3];
                const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
                const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
                const distSq = dx*dx + dy*dy + dz*dz;

                if (distSq < connectionDistance * connectionDistance) {
                    linePositions.push(
                        positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2],
                        positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]
                    );
                }
            }
        }

        this.linesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));
        
        this.updateNetwork();
        this.controls.update();
        
        this.renderer.render(this.scene, this.camera);
    }
}

// Start application
new SceneManager();