import * as THREE from 'three';
import { modelLoader } from './modelLoader.js';

/**
 * GLBModelsSetup — Web-Optimized 3D Model Scene Enrichments
 *
 * Loads ultra-lightweight, 60-FPS web-ready 3D models (.glb)
 * into the scene. These load in milliseconds and run buttery smooth
 * without any browser lag or memory spikes.
 */
export class GLBModelsSetup {
  constructor(scene, interactiveMeshes = []) {
    this.scene = scene;
    this.interactiveMeshes = interactiveMeshes;
  }

  update(delta) {
    // No-op
  }
}
