import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

export class ModelExporter {
  constructor() {
    this.exporter = new GLTFExporter();
  }

  /**
   * Export any THREE.Object3D / Group to a downloadable .GLB binary file
   * @param {THREE.Object3D} object3D 
   * @param {string} filename 
   */
  exportToGLB(object3D, filename = 'model.glb') {
    if (!object3D) {
      console.error('ModelExporter: Invalid object to export.');
      return;
    }

    // Clone object to avoid modifying the scene graph
    const clone = object3D.clone(true);
    // Reset root position to origin for clean reusable React Three Fiber asset
    clone.position.set(0, 0, 0);
    clone.rotation.set(0, 0, 0);

    const options = {
      binary: true,
      embedImages: true,
      includeCustomExtensions: true
    };

    this.exporter.parse(
      clone,
      (result) => {
        if (result instanceof ArrayBuffer) {
          const blob = new Blob([result], { type: 'application/octet-stream' });
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = filename.endsWith('.glb') ? filename : `${filename}.glb`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(link.href);
          console.log(`[ModelExporter] Successfully downloaded: ${link.download}`);
        } else {
          const output = JSON.stringify(result, null, 2);
          const blob = new Blob([output], { type: 'application/json' });
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = filename.endsWith('.gltf') ? filename : `${filename}.gltf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(link.href);
          console.log(`[ModelExporter] Successfully downloaded: ${link.download}`);
        }
      },
      (error) => {
        console.error('[ModelExporter] An error occurred while exporting GLTF:', error);
      },
      options
    );
  }
}

export const modelExporter = new ModelExporter();
