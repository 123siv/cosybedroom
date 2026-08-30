import * as THREE from 'three';

/**
 * Floating Dust Motes & Ambient Sunbeam Fireflies
 * Creates the dreamy, glowing atmospheric particles seen drifting
 * in the morning sunlight beams across the reference image.
 */
export class AmbientParticles {
  constructor(scene) {
    this.scene = scene;
    this.particleCount = 180;

    this.buildParticles();
  }

  buildParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.particleCount * 3);
    const scales = new Float32Array(this.particleCount);
    this.initialY = new Float32Array(this.particleCount);
    this.speeds = new Float32Array(this.particleCount);
    this.phases = new Float32Array(this.particleCount);

    // Distribution concentrated around window sunbeam path (x: -3.5 to 2.5, y: 0.5 to 3.2, z: -3.5 to 2.5)
    for (let i = 0; i < this.particleCount; i++) {
      const idx = i * 3;
      positions[idx] = (Math.random() - 0.5) * 6.0;
      positions[idx + 1] = 0.4 + Math.random() * 2.8;
      positions[idx + 2] = (Math.random() - 0.5) * 6.0;

      this.initialY[i] = positions[idx + 1];
      this.speeds[i] = 0.15 + Math.random() * 0.25;
      this.phases[i] = Math.random() * Math.PI * 2;
      scales[i] = 0.035 + Math.random() * 0.045;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Circular glowing particle texture (delicate dust speck)
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 14);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    grad.addColorStop(0.2, 'rgba(255, 245, 210, 0.6)');
    grad.addColorStop(0.6, 'rgba(245, 210, 160, 0.15)');
    grad.addColorStop(1, 'rgba(245, 210, 160, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);

    const texture = new THREE.CanvasTexture(canvas);

    this.material = new THREE.PointsMaterial({
      size: 0.024,
      map: texture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.7,
      color: 0xfff2d6
    });

    this.points = new THREE.Points(geometry, this.material);
    this.scene.add(this.points);
    this.positions = positions;
  }

  update(time, delta) {
    const pos = this.points.geometry.attributes.position.array;

    for (let i = 0; i < this.particleCount; i++) {
      const idx = i * 3;
      // Gentle floating sine oscillation
      pos[idx + 1] = this.initialY[i] + Math.sin(time * this.speeds[i] + this.phases[i]) * 0.18;
      pos[idx] += Math.sin(time * 0.4 + this.phases[i]) * 0.0015;
      pos[idx + 2] += Math.cos(time * 0.4 + this.phases[i]) * 0.0015;
    }

    this.points.geometry.attributes.position.needsUpdate = true;
  }
}
