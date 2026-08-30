import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * ModelLoader — Singleton GLB/GLTF loader.
 *
 * Features:
 *  - Promise-based API with graceful null fallback on error
 *  - Auto shadow (castShadow / receiveShadow) on all child meshes
 *  - Optional uniform scale (number) or per-axis scale ([x,y,z])
 *  - Position / rotation as arrays [x,y,z] or THREE objects
 *  - Progress tracking via 'glb-progress' CustomEvent on window
 */
export class ModelLoader {
  constructor() {
    this.loader = new GLTFLoader();
    this._total = 0;
    this._loaded = 0;
  }

  /**
   * @param {string} url
   * @param {object} [opts]
   * @param {number[]|THREE.Vector3} [opts.position]
   * @param {number[]|THREE.Euler}   [opts.rotation]
   * @param {number|number[]}        [opts.scale]
   * @param {boolean}  [opts.castShadow=true]
   * @param {boolean}  [opts.receiveShadow=true]
   * @param {string}   [opts.colorOverride]
   * @param {string}   [opts.name]
   * @returns {Promise<THREE.Object3D|null>}
   */
  load(url, opts = {}) {
    this._total++;
    return new Promise((resolve) => {
      this.loader.load(
        url,
        (gltf) => {
          const model = gltf.scene;
          if (opts.name)     model.name = opts.name;
          if (opts.position) {
            Array.isArray(opts.position)
              ? model.position.set(...opts.position)
              : model.position.copy(opts.position);
          }
          if (opts.rotation) {
            Array.isArray(opts.rotation)
              ? model.rotation.set(...opts.rotation)
              : model.rotation.copy(opts.rotation);
          }
          if (opts.scale !== undefined) {
            Array.isArray(opts.scale)
              ? model.scale.set(...opts.scale)
              : model.scale.setScalar(opts.scale);
          }

          const cast    = opts.castShadow    !== false;
          const receive = opts.receiveShadow !== false;
          model.traverse((c) => {
            if (!c.isMesh) return;
            c.castShadow    = cast;
            c.receiveShadow = receive;
            if (c.material) {
              const mats = Array.isArray(c.material) ? c.material : [c.material];
              mats.forEach((m) => {
                if (opts.colorOverride && m.color) m.color.set(opts.colorOverride);
                // Optimize texture memory on all material map slots to prevent GL_OUT_OF_MEMORY
                ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'].forEach((mapProp) => {
                  if (m[mapProp] && m[mapProp].isTexture) {
                    m[mapProp].generateMipmaps = false;
                    m[mapProp].minFilter = THREE.LinearFilter;
                    m[mapProp].magFilter = THREE.LinearFilter;
                  }
                });
              });
            }
          });

          this._loaded++;
          this._dispatch();
          resolve(model);
        },
        undefined,
        (err) => {
          console.warn('[ModelLoader] Failed:', url, err?.message ?? err);
          this._total--;   // don't count failed
          resolve(null);
        }
      );
    });
  }

  /** Load many at once. Returns array of Object3D|null aligned with items. */
  loadAll(items) {
    return Promise.all(items.map(({ url, opts }) => this.load(url, opts)));
  }

  _dispatch() {
    window.dispatchEvent(new CustomEvent('glb-progress', {
      detail: { loaded: this._loaded, total: this._total }
    }));
  }
}

export const modelLoader = new ModelLoader();
