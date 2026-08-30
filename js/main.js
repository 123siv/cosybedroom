import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { RoomEnvironment } from './environment.js';
import { FurnitureBuilder } from './furniture.js';
import { InteractiveManager, BOOK_CATALOG } from './interactive.js';
import { AmbientParticles } from './particles.js';
import { soundManager } from './audio.js';
import { modelExporter } from './exporter.js';
import { GLBModelsSetup } from './glbModels.js';

/**
 * Main Application Controller
 * Coordinates Three.js rendering, camera navigation, floating 3D bracket labels,
 * keyboard controls (including X & C page flips), and lighting.
 */
class CozyRoomApp {
  constructor() {
    this.canvas = document.getElementById('webgl-canvas');
    this.clock = new THREE.Clock();

    this.initThree();
    if (!this.renderer) return;

    this.initPostProcessing();
    this.initLighting();
    this.initScene();
    this.initControls();
    this.initBadges();
    this.initUI();
    this.initBookHintControls();
    this.initShelfLibrary();

    // Expose 3D Model Exporter to window for easy GLB downloading
    window.exportModel = (type = 'bed') => {
      const t = type.toLowerCase();
      if (t === 'bed') {
        if (this.furniture.bedModel) {
          modelExporter.exportToGLB(this.furniture.bedModel, 'bed.glb');
        } else {
          window.open('/models/furnimesh/beds_bed_6lgcl9.glb', '_blank');
        }
      } else if (t === 'clothes' || t === 'wardrobe' || t === 'cupboard') {
        modelExporter.exportToGLB(this.furniture.clothesCupboard, 'clothes_wardrobe.glb');
      } else if (t === 'sofa' || t === 'couch') {
        if (this.furniture.couchModel) {
          modelExporter.exportToGLB(this.furniture.couchModel, 'sofa.glb');
        } else {
          window.open('/models/furnimesh/sofas_sofa_svdt3g.glb', '_blank');
        }
      } else if (t === 'nightstand' || t === 'bedside' || t === 'table') {
        if (this.furniture.nightstandModel) {
          modelExporter.exportToGLB(this.furniture.nightstandModel, 'nightstand.glb');
        } else {
          window.open('/models/furnimesh/tables_nightstand_733e4f.glb', '_blank');
        }
      } else if (t === 'desk' || t === 'computer_table' || t === 'computertable') {
        if (this.furniture.deskModel) {
          modelExporter.exportToGLB(this.furniture.deskModel, 'desk.glb');
        } else {
          window.open('/models/furnimesh/tables_desk_z1rlyv.glb', '_blank');
        }
      } else if (t === 'chair' || t === 'gaming_chair' || t === 'office_chair') {
        if (this.furniture.chairModel) {
          modelExporter.exportToGLB(this.furniture.chairModel, 'chair.glb');
        } else {
          window.open('/models/furnimesh/seating_office-chair_dpa3da.glb', '_blank');
        }
      } else if (t === 'jacket' || t === 'leather_jacket' || t === 'leatherjacket') {
        if (this.interactive.jacketModel) {
          modelExporter.exportToGLB(this.interactive.jacketModel, 'leather_jacket.glb');
        } else {
          window.open('/models/makeit3d/black_leather_jacket_9mpcg399.glb', '_blank');
        }
      } else if (t === 'guitar' || t === 'telecaster' || t === 'electric_guitar') {
        if (this.furniture.guitarModel) {
          modelExporter.exportToGLB(this.furniture.guitarModel, 'fender_telecaster.glb');
        } else {
          window.open('/models/makeit3d/fender_telecaster_Psg5EVnYTIa0.glb', '_blank');
        }
      } else if (t === 'vase' || t === 'flower' || t === 'flower_vase' || t === 'flowervase') {
        if (this.furniture.shelfFlowerVase) {
          modelExporter.exportToGLB(this.furniture.shelfFlowerVase, 'ceramic_flower_vase.glb');
        } else {
          window.open('/models/makeit3d/ceramic_flower_vase_7meht2if.glb', '_blank');
        }
      } else if (t === 'case' || t === 'cpu' || t === 'pc_case' || t === 'pc' || t === 'tower') {
        if (this.furniture.pcCaseModel) {
          modelExporter.exportToGLB(this.furniture.pcCaseModel, 'computer_case.glb');
        } else {
          window.open('/models/makeit3d/computer_case_6sm5jlys.glb', '_blank');
        }
      } else if (t === 'mouse' || t === 'wireless_mouse') {
        if (this.furniture.mouseModel) {
          modelExporter.exportToGLB(this.furniture.mouseModel, 'wireless_mouse.glb');
        } else {
          window.open('/models/makeit3d/wireless_mouse_mqy1hhpe.glb', '_blank');
        }
      } else if (t === 'room' || t === 'scene') {
        modelExporter.exportToGLB(this.scene, 'cozy_room_full.glb');
      } else {
        console.log("Usage: window.exportModel('bed') | window.exportModel('sofa') | window.exportModel('nightstand') | window.exportModel('desk') | window.exportModel('chair') | window.exportModel('jacket') | window.exportModel('guitar') | window.exportModel('vase') | window.exportModel('case') | window.exportModel('mouse') | window.exportModel('clothes') | window.exportModel('room')");
      }
    };

    window.setJacketColor = (color) => {
      return this.interactive.setJacketColor(color);
    };

    window.setDeskColor = (color) => {
      return this.furniture.setDeskColor(color);
    };

    window.addEventListener('resize', () => this.onWindowResize());
    this.animate();

    // Notify loading screen that WebGL scene is active & running
    window.dispatchEvent(new CustomEvent('room-ready'));
  }

  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0b0e14');

    // Perspective matching the reference image (looking into bedroom/study nook)
    this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.05, 40);
    this.camera.position.set(-0.2, 1.48, 1.45);

    const tryCreateRenderer = (canvas) => {
      // 1. Try modern WebGL2
      try {
        return new THREE.WebGLRenderer({
          canvas: canvas,
          antialias: true,
          powerPreference: 'default'
        });
      } catch (e) {}

      // 2. Try WebGL with software fallback
      try {
        return new THREE.WebGLRenderer({
          canvas: canvas,
          antialias: false,
          powerPreference: 'low-power',
          failIfMajorPerformanceCaveat: false
        });
      } catch (e) {}

      // 3. Try getting manual context (WebGL2, WebGL1, or experimental)
      const contextTypes = ['webgl2', 'webgl', 'experimental-webgl'];
      for (const ct of contextTypes) {
        try {
          const gl = canvas.getContext(ct, {
            alpha: false,
            antialias: false,
            failIfMajorPerformanceCaveat: false,
            powerPreference: 'default'
          });
          if (gl) {
            return new THREE.WebGLRenderer({
              canvas: canvas,
              context: gl,
              antialias: false
            });
          }
        } catch (e) {}
      }
      return null;
    };

    // Attempt 1: on existing canvas
    this.renderer = tryCreateRenderer(this.canvas);

    // Attempt 2: replace canvas with a fresh clean DOM node if tainted
    if (!this.renderer && this.canvas && this.canvas.parentNode) {
      const freshCanvas = document.createElement('canvas');
      freshCanvas.id = 'webgl-canvas';
      this.canvas.parentNode.replaceChild(freshCanvas, this.canvas);
      this.canvas = freshCanvas;
      this.renderer = tryCreateRenderer(this.canvas);
    }

    if (!this.renderer) {
      console.error('All WebGL initialization attempts failed. Browser GPU process needs restart.');
      this.showWebGLError();
      return;
    }

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.0));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    // Listen for WebGL context events
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      console.warn('[WebGL] Context lost. Preventing default crash...');
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      console.log('[WebGL] Context restored! Rebuilding rendering pipeline.');
      this.initThree();
      this.initPostProcessing();
    });
  }

  showWebGLError() {
    const errorBox = document.createElement('div');
    errorBox.style.cssText = `
      position: fixed; inset: 0; z-index: 99999;
      background: rgba(11, 14, 20, 0.95); backdrop-filter: blur(12px);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      color: #f8fafc; font-family: 'Outfit', sans-serif; text-align: center; padding: 24px;
    `;
    errorBox.innerHTML = `
      <div style="max-width: 520px; background: rgba(30, 41, 59, 0.8); border: 1px solid rgba(239, 68, 68, 0.4); border-radius: 16px; padding: 32px; box-shadow: 0 20px 50px rgba(0,0,0,0.5);">
        <div style="font-size: 40px; margin-bottom: 12px;">⚠️</div>
        <h2 style="font-size: 22px; font-weight: 700; margin-bottom: 8px; color: #f87171;">WebGL Context Disabled</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #cbd5e1; margin-bottom: 20px;">
          Your browser's graphics (WebGL) engine was temporarily disabled by Chrome due to high GPU memory usage.
        </p>
        <div style="background: rgba(15, 23, 42, 0.6); border-radius: 8px; padding: 16px; text-align: left; font-size: 13px; color: #94a3b8; margin-bottom: 24px; line-height: 1.7;">
          <strong>Quick Fix Steps:</strong><br>
          1. Close all tabs with 3D models.<br>
          2. <strong>Restart your Chrome / Edge browser</strong> (or open a new window).<br>
          3. Ensure <em>"Use graphics acceleration when available"</em> is enabled in <code>chrome://settings/system</code>.
        </div>
        <button onclick="window.location.reload()" style="background: #38bdf8; color: #0f172a; font-weight: 600; padding: 10px 24px; border: none; border-radius: 8px; cursor: pointer; font-size: 14px;">
          Reload Page
        </button>
      </div>
    `;
    document.body.appendChild(errorBox);
  }

  initPostProcessing() {
    const renderPass = new RenderPass(this.scene, this.camera);

    // UnrealBloomPass: optimized buffer size to prevent VRAM spikes
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.floor(window.innerWidth / 2), Math.floor(window.innerHeight / 2)),
      0.30,  // Bloom strength
      0.35,  // Bloom radius
      0.95   // Bloom threshold
    );

    const outputPass = new OutputPass();

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(renderPass);
    this.composer.addPass(bloomPass);
    this.composer.addPass(outputPass);
  }

  initLighting() {
    // 1. Natural Ambient & Bounce Light
    this.hemiLight = new THREE.HemisphereLight(0xfff5ea, 0x3d3024, 0.75);
    this.scene.add(this.hemiLight);

    this.ambientLight = new THREE.AmbientLight(0x404859, 0.65);
    this.scene.add(this.ambientLight);

    // 2. Real-Time Exterior Sunlight / Moonlight streaming through window
    const curH = new Date().getHours();
    const isNight = curH < 6 || curH >= 19;
    const isSunset = (curH >= 17 && curH < 19) || (curH >= 5 && curH < 6);

    const sunColor = isNight ? 0x93c5fd : (isSunset ? 0xfb923c : 0xffeed8);
    // Window is initially closed (curtains drawn), so sunlight intensity starts at 0.0
    this.sunLight = new THREE.DirectionalLight(sunColor, 0.0);
    this.sunLight.position.set(-4.8, 3.4, -1.2);
    this.sunLight.target.position.set(0.6, 0.6, -0.6);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 14;
    this.sunLight.shadow.camera.left = -3;
    this.sunLight.shadow.camera.right = 3;
    this.sunLight.shadow.camera.top = 3;
    this.sunLight.shadow.camera.bottom = -3;
    this.sunLight.shadow.bias = -0.0006;
    this.sunLight.shadow.radius = 2.0; // Soft shadow edges
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  initScene() {
    // Room shell, window with curtains, circular braided jute rug, closet
    this.environment = new RoomEnvironment(this.scene);

    // Furniture: Bed with terracotta quilt, nightstand, desk, monitor, PC, shelves
    this.furniture = new FurnitureBuilder(this.scene);

    // Interactive elements: "STORYTELLING" book, retro fan, clothes rack
    this.interactive = new InteractiveManager(this.scene, this.camera);

    // 3D FurniMesh GLB models — loaded async, replaces procedural furniture with photorealistic models
    this.glbModels = new GLBModelsSetup(this.scene, this.furniture.interactiveMeshes);

    // Track GLB loading progress in console
    window.addEventListener('glb-progress', (e) => {
      const { loaded, total } = e.detail;
      if (loaded === total && total > 0) {
        console.log(`[GLBModels] All ${total} FurniMesh models loaded successfully.`);
      }
    });
  }

  initControls() {
    this.controls = new PointerLockControls(this.camera, this.canvas);

    this.velocity = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.moveForward = false;
    this.moveBackward = false;
    this.moveLeft = false;
    this.moveRight = false;
    this.canJump = true;
    this.eyeHeight = 1.48;

    this.mouseNDC = new THREE.Vector2(0, 0);

    // Mouse look state: true = moving mouse dynamically tracks and rotates view; false = free cursor
    this.mouseTrackingEnabled = true;
    this.cameraEuler = new THREE.Euler(0, 0, 0, 'YXZ');
    this.cameraEuler.setFromQuaternion(this.camera.quaternion);
    this.targetYaw = this.cameraEuler.y;
    this.targetPitch = this.cameraEuler.x;
    this.currentYaw = this.cameraEuler.y;
    this.currentPitch = this.cameraEuler.x;
    this.prevMouseClientX = window.innerWidth / 2;
    this.prevMouseClientY = window.innerHeight / 2;

    // Mode Toast notification helper
    this.toastTimeout = null;
    this.showModeToast = (message, duration = 2200) => {
      const toast = document.getElementById('mode-toast');
      if (!toast) return;
      toast.textContent = message;
      toast.classList.remove('toast-hidden');
      if (this.toastTimeout) clearTimeout(this.toastTimeout);
      this.toastTimeout = setTimeout(() => {
        toast.classList.add('toast-hidden');
      }, duration);
    };

    // Update Look Mode HUD & Top-Left Indicator Pill
    this.updateLookHUD = () => {
      const badge = document.getElementById('mouse-mode-badge');
      const modeText = document.getElementById('mode-text');
      const hudLookBtn = document.getElementById('btn-toggle-mouselook');
      const hudLookLabel = document.getElementById('hud-look-label');

      if (this.controls.isLocked) {
        if (badge) {
          badge.className = 'locked';
          badge.title = 'Mouse Locked (Press Esc to release cursor)';
        }
        if (modeText) modeText.textContent = '360° MOUSE LOOK';
        if (hudLookBtn) hudLookBtn.classList.add('active');
        if (hudLookLabel) hudLookLabel.textContent = 'LOCKED';
      } else if (this.mouseTrackingEnabled) {
        if (badge) {
          badge.className = '';
          badge.title = 'Mouse Track Look Active (Move mouse to look around | Esc to change)';
        }
        if (modeText) modeText.textContent = 'MOUSE TRACK LOOK';
        if (hudLookBtn) hudLookBtn.classList.add('active');
        if (hudLookLabel) hudLookLabel.textContent = 'TRACK';
      } else {
        if (badge) {
          badge.className = 'cursor-only';
          badge.title = 'Free Cursor Mode (Camera static | Esc to enable look tracking)';
        }
        if (modeText) modeText.textContent = 'FREE CURSOR';
        if (hudLookBtn) hudLookBtn.classList.remove('active');
        if (hudLookLabel) hudLookLabel.textContent = 'CURSOR';
      }
    };

    this.toggleMouseLookMode = () => {
      if (this.controls.isLocked) {
        try { this.controls.unlock(); } catch (e) {}
        this.mouseTrackingEnabled = true;
      } else if (this.mouseTrackingEnabled) {
        this.mouseTrackingEnabled = false;
        this.showModeToast('🔒 Free Cursor Mode: ON (Camera static | Press ESC to switch)');
        this.updateLookHUD();
      } else {
        try {
          this.controls.lock();
        } catch (e) {
          this.mouseTrackingEnabled = true;
          this.showModeToast('✨ Mouse Track Look: ON (Move mouse to look around)');
          this.updateLookHUD();
        }
      }
    };

    // Keyboard listeners
    window.addEventListener('keydown', (e) => {
      const key = e.key ? e.key.toLowerCase() : '';

      // Book interaction keys:
      // X = Prev Page, C = Next Page, O = Open/Close, B = Prev Book, N = Next Book, L = Browse Library
      if (e.code === 'KeyC' || key === 'c') {
        this.interactive.flipPageRight();
        this.highlightKey('C');
      } else if (e.code === 'KeyX' || key === 'x') {
        this.interactive.flipPageLeft();
        this.highlightKey('X');
      } else if (e.code === 'KeyO' || key === 'o') {
        this.interactive.toggleBook();
      } else if (e.code === 'KeyN' || key === 'n') {
        if (this.interactive.isBookOpen) {
          this.interactive.nextBook(this.furniture.interactiveMeshes);
          this.highlightKey('N');
        }
      } else if (e.code === 'KeyB' || key === 'b') {
        if (this.interactive.isBookOpen) {
          this.interactive.prevBook(this.furniture.interactiveMeshes);
          this.highlightKey('B');
        } else {
          this.toggleShelfLibraryModal();
        }
      } else if (e.code === 'KeyL' || key === 'l') {
        this.toggleShelfLibraryModal();
      } else if (e.code === 'KeyK' || key === 'k') {
        this.toggleAllLights();
      } else if (e.code === 'Escape') {
        const shelfModal = document.getElementById('shelf-library-modal');
        const noteModal = document.getElementById('paper-note-modal');
        const exportModal = document.getElementById('export-models-modal');
        const hasOpenModal = (
          (shelfModal && !shelfModal.classList.contains('hidden')) ||
          (noteModal && !noteModal.classList.contains('hidden')) ||
          (exportModal && !exportModal.classList.contains('hidden')) ||
          (this.interactive && this.interactive.isBookOpen)
        );

        this.closeShelfLibraryModal();
        this.closePaperNoteModal();
        this.closeExportModal();
        if (this.interactive && this.interactive.isBookOpen) this.interactive.closeBook();

        if (this.controls.isLocked) {
          try { this.controls.unlock(); } catch (err) {}
        } else if (!hasOpenModal) {
          // ESC key toggles between Mouse Track Look and Free Cursor Mode
          this.mouseTrackingEnabled = !this.mouseTrackingEnabled;
          const msg = this.mouseTrackingEnabled
            ? '✨ Mouse Point Look: ON (Move mouse to look around | ESC to change)'
            : '🔒 Free Cursor Mode: ON (Camera static | ESC to change)';
          this.showModeToast(msg);
          this.updateLookHUD();
        }
      }

      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          this.moveForward = true;
          this.setHUDKey('w', true);
          this.setHUDKey('up', true);
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.moveLeft = true;
          this.setHUDKey('a', true);
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.moveBackward = true;
          this.setHUDKey('s', true);
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.moveRight = true;
          this.setHUDKey('d', true);
          break;
        case 'Space':
          if (this.canJump) {
            this.velocity.y += 4.2;
            this.canJump = false;
          }
          break;
      }

      // Automatically hide blocker when movement key is pressed
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        const blocker = document.getElementById('blocker');
        if (blocker && !blocker.classList.contains('hidden')) {
          blocker.classList.add('hidden');
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          this.moveForward = false;
          this.setHUDKey('w', false);
          this.setHUDKey('up', false);
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.moveLeft = false;
          this.setHUDKey('a', false);
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.moveBackward = false;
          this.setHUDKey('s', false);
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.moveRight = false;
          this.setHUDKey('d', false);
          break;
      }
    });

    // Mouse drag-to-look and mouse tracking
    let isDragging = false;
    let clickStartX = 0;
    let clickStartY = 0;

    this.canvas.addEventListener('mousedown', (e) => {
      clickStartX = e.clientX;
      clickStartY = e.clientY;
      if (!this.controls.isLocked) {
        isDragging = true;
        this.prevMouseClientX = e.clientX;
        this.prevMouseClientY = e.clientY;
      }
    });

    window.addEventListener('mousemove', (e) => {
      this.mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;

      if (!this.controls.isLocked) {
        const deltaX = (e.movementX !== undefined && Math.abs(e.movementX) < 150)
          ? e.movementX
          : (e.clientX - this.prevMouseClientX);
        const deltaY = (e.movementY !== undefined && Math.abs(e.movementY) < 150)
          ? e.movementY
          : (e.clientY - this.prevMouseClientY);

        if (this.mouseTrackingEnabled || isDragging) {
          const sens = isDragging ? 0.0035 : 0.0028;
          this.targetYaw -= deltaX * sens;
          this.targetPitch = Math.max(-Math.PI / 2.3, Math.min(Math.PI / 2.3, this.targetPitch - deltaY * sens));
        }

        this.prevMouseClientX = e.clientX;
        this.prevMouseClientY = e.clientY;
      }
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
    });

    // Click handler for 3D objects and empty canvas
    this.raycaster = new THREE.Raycaster();
    this.canvas.addEventListener('click', (e) => {
      const blocker = document.getElementById('blocker');
      if (blocker && !blocker.classList.contains('hidden')) return;

      // Ignore click if it was a substantial drag
      const dragDist = Math.hypot(e.clientX - clickStartX, e.clientY - clickStartY);
      if (dragDist > 12) return;

      const pickCoords = this.controls.isLocked 
        ? { x: 0, y: 0 } 
        : {
            x: (e.clientX / window.innerWidth) * 2 - 1,
            y: -(e.clientY / window.innerHeight) * 2 + 1
          };
      this.raycaster.setFromCamera(pickCoords, this.camera);
      const allTargets = [
        ...this.interactive.interactiveMeshes,
        ...this.furniture.interactiveMeshes,
        ...(this.environment.interactiveMeshes || [])
      ];
      const intersects = this.raycaster.intersectObjects(allTargets, true);

      if (intersects.length > 0) {
        const target = intersects[0].object;
        const type = target.userData.type;

        if (type === 'BOOK_OPEN' || type === 'BOOK_TOGGLE') {
          const originPos = target.getWorldPosition(new THREE.Vector3());
          const originRot = new THREE.Euler().setFromQuaternion(target.getWorldQuaternion(new THREE.Quaternion()));
          this.interactive.openBook(target.userData.bookData, originPos, originRot, target);
        } else if (type === 'BOOK_PAGE_RIGHT') {
          this.interactive.flipPageRight();
        } else if (type === 'BOOK_PAGE_LEFT') {
          this.interactive.flipPageLeft();
        } else if (type === 'FAN_TOGGLE' || type === 'SWITCH_FAN') {
          this.interactive.toggleFan();
        } else if (type === 'SWITCH_ROOM_LIGHT' || type === 'CEILING_LIGHT') {
          this.toggleRoomLight();
        } else if (type === 'SWITCH_NIGHTSTAND_LAMP') {
          this.furniture.toggleNightstandLamp();
        } else if (type === 'SWITCH_DESK_LAMP' || type === 'TOGGLE_SPEAKER' || type === 'SWITCH_SPEAKER') {
          this.furniture.toggleSpeaker();
          this.updateSpeakerBadge();
        } else if (type === 'SELECT_CLOTHES') {
          this.interactive.cycleClothes();
        } else if (type === 'DESK_COLOR_CYCLE') {
          this.furniture.cycleDeskColor();
        } else if (type === 'GUITAR_STRUM') {
          this.furniture.strumGuitar();
        } else if (type === 'GAMING_CHAIR') {
          if (target.userData.instance && target.userData.instance.swivelChair) {
            target.userData.instance.swivelChair();
          } else if (this.glbModels && this.glbModels.swivelChair) {
            this.glbModels.swivelChair();
          } else {
            this.furniture.swivelChair();
          }
        } else if (type === 'WALL_CLOCK') {
          this.furniture.chimeClock();
        } else if (type === 'AC_TOGGLE') {
          this.furniture.toggleAc();
        } else if (type === 'COUCH_INTERACT') {
          if (target.userData.instance && target.userData.instance.interactCouch) {
            target.userData.instance.interactCouch();
          } else if (this.glbModels && this.glbModels.interactCouch) {
            this.glbModels.interactCouch();
          } else {
            this.furniture.interactCouch();
          }
        } else if (type === 'CUPBOARD_DOOR') {
          this.furniture.toggleCupboard();
        } else if (type === 'NIGHTSTAND_DRAWER') {
          this.furniture.toggleDrawer();
        } else if (type === 'NOTE_PAPER') {
          this.openPaperNoteModal();
        } else if (type === 'WINDOW_TOGGLE') {
          this.environment.toggleWindow(this.sunLight);
        } else if (type === 'SWITCH_ALL_LIGHTS') {
          this.toggleAllLights();
        }
      } else if (!this.controls.isLocked && !this.interactive.isBookOpen) {
        // Clicking empty canvas space engages 360° locked mouse look
        try {
          this.controls.lock();
        } catch (err) {}
      }
    });
  }

  toggleRoomLight() {
    this.interactive.toggleRoomLight(this.environment, this.hemiLight, this.ambientLight);
  }

  toggleAllLights() {
    const areAnyLightsOn = this.interactive.isRoomLightOn || this.furniture.isNightstandLampOn;
    if (areAnyLightsOn) {
      // Turn OFF all lights in the room
      this.interactive.setLightsOff(this.environment, this.hemiLight, this.ambientLight);
      if (this.furniture.isNightstandLampOn) {
        this.furniture.toggleNightstandLamp();
      }
      soundManager.playSwitchClick(false);
    } else {
      // Turn ON all lights in the room
      this.interactive.setLightsOn(this.environment, this.hemiLight, this.ambientLight);
      if (!this.furniture.isNightstandLampOn) {
        this.furniture.toggleNightstandLamp();
      }
      soundManager.playSwitchClick(true);
    }
  }

  updateSpeakerBadge() {
    const badge = this.badges?.find(b => b.id === 'badge-speaker');
    const el = document.getElementById('badge-speaker');
    if (badge && el) {
      const isPlaying = this.furniture.isSpeakerPlaying;
      const txt = isPlaying ? '[SPEAKER: PLAYING ♫]' : '[DESK SPEAKER: PLAY]';
      badge.text = txt;
      const textEl = el.querySelector('.badge-text');
      if (textEl) textEl.textContent = txt;
    }
  }

  setHUDKey(keyId, active) {
    const el = document.getElementById(`key-${keyId}`);
    if (el) {
      if (active) el.classList.add('active');
      else el.classList.remove('active');
    }
  }

  highlightKey(keyChar) {
    // Show book reading hint with highlight
    const hint = document.getElementById('book-navigation-hint');
    if (hint) {
      hint.classList.add('active');
      clearTimeout(this.hintTimer);
      this.hintTimer = setTimeout(() => {
        hint.classList.remove('active');
      }, 4500);
    }
  }

  initBookHintControls() {
    const btnOpen = document.getElementById('btn-hint-open');
    if (btnOpen) btnOpen.addEventListener('click', (e) => {
      e.stopPropagation();
      this.interactive.toggleBook();
      this.highlightKey('O');
    });

    const btnPrevBook = document.getElementById('btn-hint-prev-book');
    if (btnPrevBook) btnPrevBook.addEventListener('click', (e) => {
      e.stopPropagation();
      this.interactive.prevBook(this.furniture.interactiveMeshes);
      this.highlightKey('B');
    });

    const btnNextBook = document.getElementById('btn-hint-next-book');
    if (btnNextBook) btnNextBook.addEventListener('click', (e) => {
      e.stopPropagation();
      this.interactive.nextBook(this.furniture.interactiveMeshes);
      this.highlightKey('N');
    });

    const btnPrev = document.getElementById('btn-hint-prev');
    if (btnPrev) btnPrev.addEventListener('click', (e) => {
      e.stopPropagation();
      this.interactive.flipPageLeft();
      this.highlightKey('X');
    });

    const btnNext = document.getElementById('btn-hint-next');
    if (btnNext) btnNext.addEventListener('click', (e) => {
      e.stopPropagation();
      this.interactive.flipPageRight();
      this.highlightKey('C');
    });

    const btnBrowse = document.getElementById('btn-hint-browse');
    if (btnBrowse) btnBrowse.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleShelfLibraryModal();
    });
  }

  // =========================================================================
  // SHELF LIBRARY BROWSER & BOOK SELECTOR
  // =========================================================================
  initShelfLibrary() {
    const modal = document.getElementById('shelf-library-modal');
    const grid = document.getElementById('shelf-books-grid');
    const btnClose = document.getElementById('btn-close-library');
    const filterChips = document.querySelectorAll('.filter-chip');

    if (!modal || !grid) return;

    const books = Object.entries(BOOK_CATALOG).map(([id, data]) => {
      let category = 'literature';
      if (['architecture', 'modernism', 'typography', 'minimalism'].includes(id)) category = 'design';
      else if (['botany', 'quantum', 'biophilic', 'astronomy'].includes(id)) category = 'science';
      return { id, ...data, category };
    });

    const renderGrid = (filter = 'all') => {
      grid.innerHTML = '';
      const filtered = filter === 'all' ? books : books.filter(b => b.category === filter);

      filtered.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card-item';
        card.style.setProperty('--book-spine-color', book.color || '#f59e0b');

        card.innerHTML = `
          <div class="book-card-top">
            <div class="book-color-indicator" style="background: ${book.color || '#f59e0b'};"></div>
            <span class="book-tag">${book.category}</span>
          </div>
          <div class="book-card-title">${book.title}</div>
          <div class="book-card-subtitle">${book.subtitle || ''}</div>
          <div class="book-card-author">By ${book.author || 'Library Collection'}</div>
          <div class="book-card-action">
            <span>Read Volume</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </div>
        `;

        card.addEventListener('click', (e) => {
          e.stopPropagation();
          this.closeShelfLibraryModal();
          const sourceMesh = this.furniture.interactiveMeshes.find(m => m.userData?.bookId === book.id) || null;
          const originPos = sourceMesh ? sourceMesh.getWorldPosition(new THREE.Vector3()) : null;
          const originRot = sourceMesh ? new THREE.Euler().setFromQuaternion(sourceMesh.getWorldQuaternion(new THREE.Quaternion())) : null;
          this.interactive.openBook(book, originPos, originRot, sourceMesh);
          this.highlightKey('C');
        });

        grid.appendChild(card);
      });
    };

    renderGrid('all');

    filterChips.forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        filterChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        renderGrid(chip.dataset.filter);
      });
    });

    if (btnClose) {
      btnClose.addEventListener('click', (e) => {
        e.stopPropagation();
        this.closeShelfLibraryModal();
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.closeShelfLibraryModal();
    });
  }

  toggleShelfLibraryModal() {
    const modal = document.getElementById('shelf-library-modal');
    if (!modal) return;
    if (modal.classList.contains('hidden')) {
      this.openShelfLibraryModal();
    } else {
      this.closeShelfLibraryModal();
    }
  }

  openShelfLibraryModal() {
    const modal = document.getElementById('shelf-library-modal');
    if (modal) {
      modal.classList.remove('hidden');
      if (this.controls.isLocked) {
        try { this.controls.unlock(); } catch (e) {}
      }
    }
  }

  closeShelfLibraryModal() {
    const modal = document.getElementById('shelf-library-modal');
    if (modal) modal.classList.add('hidden');
  }

  // =========================================================================
  // SPECIAL HANDWRITTEN PAPER NOTE MODAL
  // =========================================================================
  initPaperNoteModal() {
    const modal = document.getElementById('paper-note-modal');
    const btnClose = document.getElementById('btn-close-note');
    const btnDismiss = document.getElementById('btn-dismiss-note');

    btnClose?.addEventListener('click', () => this.closePaperNoteModal());
    btnDismiss?.addEventListener('click', () => this.closePaperNoteModal());
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) this.closePaperNoteModal();
    });
  }

  openPaperNoteModal() {
    const modal = document.getElementById('paper-note-modal');
    if (modal) {
      modal.classList.remove('hidden');
      soundManager.playPaperRustle();
      if (this.controls.isLocked) {
        try { this.controls.unlock(); } catch (e) {}
      }
    }
  }

  closePaperNoteModal() {
    const modal = document.getElementById('paper-note-modal');
    if (modal && !modal.classList.contains('hidden')) {
      modal.classList.add('hidden');
      soundManager.playPaperRustle();
    }
  }

  // =========================================================================
  // 3D MODEL DOWNLOAD & REACT THREE FIBER MODAL
  // =========================================================================
  initExportModal() {
    const modal = document.getElementById('export-models-modal');
    const btnOpen = document.getElementById('btn-export-models');
    const btnClose = document.getElementById('btn-close-export');
    const btnDlBed = document.getElementById('btn-dl-bed');
    const btnDlClothes = document.getElementById('btn-dl-clothes');
    const btnDlSofa = document.getElementById('btn-dl-sofa');
    const btnDlNightstand = document.getElementById('btn-dl-nightstand');
    const btnDlDesk = document.getElementById('btn-dl-desk');
    const btnDlChair = document.getElementById('btn-dl-chair');
    const btnDlJacket = document.getElementById('btn-dl-jacket');
    const btnDlGuitar = document.getElementById('btn-dl-guitar');
    const btnDlVase = document.getElementById('btn-dl-vase');
    const btnDlCase = document.getElementById('btn-dl-case');
    const btnDlMouse = document.getElementById('btn-dl-mouse');
    const btnDlRoom = document.getElementById('btn-dl-room');

    btnOpen?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.openExportModal();
    });

    btnClose?.addEventListener('click', () => this.closeExportModal());

    modal?.addEventListener('click', (e) => {
      if (e.target === modal) this.closeExportModal();
    });

    btnDlBed?.addEventListener('click', () => {
      if (this.furniture.bedModel) {
        modelExporter.exportToGLB(this.furniture.bedModel, 'bed.glb');
      } else {
        const link = document.createElement('a');
        link.href = '/models/furnimesh/beds_bed_6lgcl9.glb';
        link.download = 'bed.glb';
        link.click();
      }
    });

    btnDlClothes?.addEventListener('click', () => {
      modelExporter.exportToGLB(this.furniture.clothesCupboard, 'clothes_wardrobe.glb');
    });

    btnDlSofa?.addEventListener('click', () => {
      if (this.furniture.couchModel) {
        modelExporter.exportToGLB(this.furniture.couchModel, 'sofa.glb');
      } else {
        const link = document.createElement('a');
        link.href = '/models/furnimesh/sofas_sofa_svdt3g.glb';
        link.download = 'sofa.glb';
        link.click();
      }
    });

    btnDlNightstand?.addEventListener('click', () => {
      if (this.furniture.nightstandModel) {
        modelExporter.exportToGLB(this.furniture.nightstandModel, 'nightstand.glb');
      } else {
        const link = document.createElement('a');
        link.href = '/models/furnimesh/tables_nightstand_733e4f.glb';
        link.download = 'nightstand.glb';
        link.click();
      }
    });

    btnDlDesk?.addEventListener('click', () => {
      if (this.furniture.deskModel) {
        modelExporter.exportToGLB(this.furniture.deskModel, 'desk.glb');
      } else {
        const link = document.createElement('a');
        link.href = '/models/furnimesh/tables_desk_z1rlyv.glb';
        link.download = 'desk.glb';
        link.click();
      }
    });

    btnDlChair?.addEventListener('click', () => {
      if (this.furniture.chairModel) {
        modelExporter.exportToGLB(this.furniture.chairModel, 'chair.glb');
      } else {
        const link = document.createElement('a');
        link.href = '/models/furnimesh/seating_office-chair_dpa3da.glb';
        link.download = 'chair.glb';
        link.click();
      }
    });

    btnDlJacket?.addEventListener('click', () => {
      if (this.interactive.jacketModel) {
        modelExporter.exportToGLB(this.interactive.jacketModel, 'leather_jacket.glb');
      } else {
        const link = document.createElement('a');
        link.href = '/models/makeit3d/black_leather_jacket_9mpcg399.glb';
        link.download = 'leather_jacket.glb';
        link.click();
      }
    });

    btnDlGuitar?.addEventListener('click', () => {
      if (this.furniture.guitarModel) {
        modelExporter.exportToGLB(this.furniture.guitarModel, 'fender_telecaster.glb');
      } else {
        const link = document.createElement('a');
        link.href = '/models/makeit3d/fender_telecaster_Psg5EVnYTIa0.glb';
        link.download = 'fender_telecaster.glb';
        link.click();
      }
    });

    btnDlVase?.addEventListener('click', () => {
      if (this.furniture.shelfFlowerVase) {
        modelExporter.exportToGLB(this.furniture.shelfFlowerVase, 'ceramic_flower_vase.glb');
      } else {
        const link = document.createElement('a');
        link.href = '/models/makeit3d/ceramic_flower_vase_7meht2if.glb';
        link.download = 'ceramic_flower_vase.glb';
        link.click();
      }
    });

    btnDlCase?.addEventListener('click', () => {
      if (this.furniture.pcCaseModel) {
        modelExporter.exportToGLB(this.furniture.pcCaseModel, 'computer_case.glb');
      } else {
        const link = document.createElement('a');
        link.href = '/models/makeit3d/computer_case_6sm5jlys.glb';
        link.download = 'computer_case.glb';
        link.click();
      }
    });

    btnDlMouse?.addEventListener('click', () => {
      if (this.furniture.mouseModel) {
        modelExporter.exportToGLB(this.furniture.mouseModel, 'wireless_mouse.glb');
      } else {
        const link = document.createElement('a');
        link.href = '/models/makeit3d/wireless_mouse_mqy1hhpe.glb';
        link.download = 'wireless_mouse.glb';
        link.click();
      }
    });

    btnDlRoom?.addEventListener('click', () => {
      modelExporter.exportToGLB(this.scene, 'cozy_room_full.glb');
    });
  }

  openExportModal() {
    const modal = document.getElementById('export-models-modal');
    if (modal) {
      modal.classList.remove('hidden');
      if (this.controls.isLocked) {
        try { this.controls.unlock(); } catch (e) {}
      }
    }
  }

  closeExportModal() {
    const modal = document.getElementById('export-models-modal');
    if (modal) modal.classList.add('hidden');
  }

  // =========================================================================
  // INTERACTIVE REFERENCE BADGES (Cleaned up - shown on hover only)
  // =========================================================================
  initBadges() {
    this.badges = [];
    const container = document.getElementById('floating-badges-container');
    if (container) container.innerHTML = '';
  }

  updateBadges() {
    // Reference points are removed; interactive suggestions show dynamically on cursor hover
  }

  initUI() {
    this.initPaperNoteModal();
    this.initExportModal();
    const blocker = document.getElementById('blocker');
    const btnEnter = document.getElementById('btn-enter');
    const soundToggle = document.getElementById('sound-toggle');
    const soundIcon = document.getElementById('sound-icon');

    const enterRoom = () => {
      soundManager.init();
      if (blocker) blocker.classList.add('hidden');
      try {
        this.controls.lock();
      } catch (err) {
        console.warn('PointerLock:', err);
      }
    };

    btnEnter?.addEventListener('click', (e) => {
      e.stopPropagation();
      enterRoom();
    });

    blocker?.addEventListener('click', (e) => {
      if (e.target === blocker) {
        enterRoom();
      }
    });

    this.controls.addEventListener('lock', () => {
      if (blocker) blocker.classList.add('hidden');
      this.updateLookHUD();
      this.showModeToast('🎯 Locked 360° Mouse Look (Press ESC to switch mode)');
    });

    this.controls.addEventListener('unlock', () => {
      this.cameraEuler.setFromQuaternion(this.camera.quaternion);
      this.targetYaw = this.currentYaw = this.cameraEuler.y;
      this.targetPitch = this.currentPitch = this.cameraEuler.x;
      this.updateLookHUD();
      this.showModeToast('🖱️ Mouse Track Look Active (Move mouse to look | ESC to switch)');
    });

    // Top-left mouse look mode pill & HUD look button
    const modeBadge = document.getElementById('mouse-mode-badge');
    modeBadge?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMouseLookMode();
    });

    const hudLookBtn = document.getElementById('btn-toggle-mouselook');
    hudLookBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMouseLookMode();
    });

    // Initial HUD update
    this.updateLookHUD();

    soundToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      soundManager.init();
      const muted = soundManager.toggleMute();
      if (muted) {
        soundIcon.innerHTML = `<path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73 4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>`;
      } else {
        soundIcon.innerHTML = `<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>`;
      }
    });

    // Dynamic cursor hover suggestion tooltip (shown only on hover)
    const crosshair = document.getElementById('crosshair-container');
    const reticleLabel = document.getElementById('reticle-label');

    this.updateReticleHover = () => {
      if (!crosshair) return;

      if (this.controls.isLocked) {
        crosshair.style.left = '50%';
        crosshair.style.top = '50%';
        document.body.classList.add('locked-mode');
      } else {
        const mouseX = (this.prevMouseClientX !== undefined) ? this.prevMouseClientX : (window.innerWidth / 2);
        const mouseY = (this.prevMouseClientY !== undefined) ? this.prevMouseClientY : (window.innerHeight / 2);
        crosshair.style.left = `${mouseX}px`;
        crosshair.style.top = `${mouseY}px`;
        document.body.classList.remove('locked-mode');
      }

      const pickCoords = this.controls.isLocked ? { x: 0, y: 0 } : this.mouseNDC;
      this.raycaster.setFromCamera(pickCoords, this.camera);
      const allTargets = [
        ...this.interactive.interactiveMeshes,
        ...this.furniture.interactiveMeshes,
        ...(this.environment.interactiveMeshes || [])
      ];
      const hits = this.raycaster.intersectObjects(allTargets, true);

      if (hits.length > 0) {
        crosshair.classList.add('hovered');
        const obj = hits[0].object;
        if (reticleLabel) {
          if (obj.userData?.bookData) {
            reticleLabel.textContent = `📖 READ: "${obj.userData.bookData.title}" [CLICK]`;
          } else if (obj.userData?.type === 'TOGGLE_SPEAKER' || obj.userData?.type === 'SWITCH_SPEAKER' || obj.userData?.type === 'SWITCH_DESK_LAMP') {
            const isPlaying = this.furniture.isSpeakerPlaying;
            reticleLabel.textContent = `🎵 SPEAKER: [CLICK TO ${isPlaying ? 'PAUSE' : 'PLAY MUSIC'}]`;
          } else if (obj.userData?.type === 'FAN_TOGGLE' || obj.userData?.type === 'SWITCH_FAN') {
            const isSpinning = this.interactive.isFanSpinning;
            reticleLabel.textContent = `🌀 WALL FAN: [CLICK TO TURN ${isSpinning ? 'OFF' : 'ON'}]`;
          } else if (obj.userData?.type === 'CEILING_LIGHT' || obj.userData?.type === 'SWITCH_ROOM_LIGHT') {
            const currentMode = this.interactive.lightModes[this.interactive.currentLightModeIndex]?.name || 'WARM';
            reticleLabel.textContent = `💡 CEILING AMBIENCE [${currentMode}]: CLICK TO CYCLE`;
          } else if (obj.userData?.type === 'SWITCH_ALL_LIGHTS') {
            const anyOn = this.interactive.isRoomLightOn || this.furniture.isNightstandLampOn;
            reticleLabel.textContent = `⚡ MASTER SWITCH: [CLICK TO TURN ${anyOn ? 'OFF ALL' : 'ON ALL'} LIGHTS]`;
          } else if (obj.userData?.type === 'SWITCH_NIGHTSTAND_LAMP') {
            const isLampOn = this.furniture.isNightstandLampOn;
            reticleLabel.textContent = `✨ BEDSIDE LAMP: [CLICK TO TURN ${isLampOn ? 'OFF' : 'ON'}]`;
          } else if (obj.userData?.type === 'SELECT_CLOTHES') {
            const curCol = this.interactive.jacketColors ? this.interactive.jacketColors[this.interactive.currentJacketColorIdx]?.name : 'BLACK';
            reticleLabel.textContent = `🧥 LEATHER JACKET [${curCol}]: CLICK TO CYCLE COLOR`;
          } else if (obj.userData?.type === 'DESK_COLOR_CYCLE') {
            const curDeskCol = this.furniture.deskColors ? this.furniture.deskColors[this.furniture.currentDeskColorIdx]?.name : 'NORDIC WHITE BIRCH';
            reticleLabel.textContent = `🖥️ STUDY DESK [${curDeskCol}]: CLICK TO CHANGE FINISH`;
          } else if (obj.userData?.type === 'GUITAR_STRUM') {
            reticleLabel.textContent = '🎸 FENDER TELECASTER GUITAR [CLICK TO STRUM]';
          } else if (obj.userData?.type === 'GAMING_CHAIR') {
            reticleLabel.textContent = '🪑 SWIVEL GAMING CHAIR [CLICK TO SPIN]';
          } else if (obj.userData?.type === 'WALL_CLOCK') {
            const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            reticleLabel.textContent = `🕒 TIME: ${timeStr} [CLICK CHIME]`;
          } else if (obj.userData?.type === 'AC_TOGGLE') {
            reticleLabel.textContent = `❄️ AIR CONDITIONER: ${this.furniture.isAcOn ? 'ON (21°C)' : 'OFF'} [CLICK TO TOGGLE]`;
          } else if (obj.userData?.type === 'COUCH_INTERACT') {
            reticleLabel.textContent = '🛋️ LOUNGE COUCH [CLICK TO RELAX]';
          } else if (obj.userData?.type === 'CUPBOARD_DOOR') {
            reticleLabel.textContent = `🚪 CLOTHES WARDROBE: [CLICK TO ${this.furniture.isCupboardOpen ? 'CLOSE' : 'OPEN'}]`;
          } else if (obj.userData?.type === 'NIGHTSTAND_DRAWER') {
            reticleLabel.textContent = `🗄️ BEDSIDE DRAWER: [CLICK TO ${this.furniture.isDrawerOpen ? 'CLOSE' : 'PULL OUT'}]`;
          } else if (obj.userData?.type === 'NOTE_PAPER') {
            reticleLabel.textContent = '📜 LETTER FROM SIVA: [CLICK TO READ]';
          } else if (obj.userData?.type === 'WINDOW_TOGGLE') {
            const curH = new Date().getHours();
            const timeDesc = (curH < 6 || curH >= 19) ? 'NIGHT MOONLIGHT ☾' : (curH >= 17 ? 'SUNSET TWILIGHT ☼' : 'DAY SUNSHINE ☼');
            reticleLabel.textContent = `🪟 WINDOW [${timeDesc}]: [CLICK TO ${this.environment.isWindowOpen ? 'CLOSE' : 'OPEN'}]`;
          } else if (obj.userData?.type === 'ART_FRAME') {
            reticleLabel.textContent = `🖼️ ART: "${obj.userData.title || 'Fine Art'}"`;
          } else if (obj.userData?.type === 'BOOK_PAGE_LEFT') {
            reticleLabel.textContent = '◀ PREV PAGE [X]';
          } else if (obj.userData?.type === 'BOOK_PAGE_RIGHT') {
            reticleLabel.textContent = '▶ NEXT PAGE [C]';
          } else {
            reticleLabel.textContent = '✨ INTERACT [CLICK]';
          }
        }
      } else {
        crosshair.classList.remove('hovered');
        if (reticleLabel) reticleLabel.textContent = '';
      }
    };

    // FPS Counter
    this.fpsCounter = document.getElementById('fps-counter');
    this.frameCount = 0;
    this.lastFpsTime = performance.now();
  }

  updatePlayer(delta) {
    // Check if any modal dialogue is currently open
    const isModalOpen = (
      (document.getElementById('shelf-library-modal') && !document.getElementById('shelf-library-modal').classList.contains('hidden')) ||
      (document.getElementById('export-models-modal') && !document.getElementById('export-models-modal').classList.contains('hidden')) ||
      (document.getElementById('paper-note-modal') && !document.getElementById('paper-note-modal').classList.contains('hidden'))
    );
    if (isModalOpen) return;

    // Friction & Gravity
    this.velocity.x -= this.velocity.x * 10.0 * delta;
    this.velocity.z -= this.velocity.z * 10.0 * delta;
    this.velocity.y -= 9.8 * 2.4 * delta;

    this.direction.z = Number(this.moveForward) - Number(this.moveBackward);
    this.direction.x = Number(this.moveRight) - Number(this.moveLeft);
    this.direction.normalize();

    const walkSpeed = 30.0;
    if (this.moveForward || this.moveBackward) {
      this.velocity.z -= this.direction.z * walkSpeed * delta;
    }
    if (this.moveLeft || this.moveRight) {
      this.velocity.x -= this.direction.x * walkSpeed * delta;
    }

    if (this.controls.isLocked) {
      this.controls.moveRight(-this.velocity.x * delta);
      this.controls.moveForward(-this.velocity.z * delta);
      // Keep angles synced with locked controls
      this.cameraEuler.setFromQuaternion(this.camera.quaternion);
      this.targetYaw = this.currentYaw = this.cameraEuler.y;
      this.targetPitch = this.currentPitch = this.cameraEuler.x;
    } else {
      // Smooth interpolation for mouse tracking look-around
      if (this.mouseTrackingEnabled) {
        // Continuous smooth edge panning if pointer is near screen edges
        if (Math.abs(this.mouseNDC.x) > 0.45) {
          const edgeFactor = Math.sign(this.mouseNDC.x) * Math.pow(Math.abs(this.mouseNDC.x) - 0.45, 1.35);
          this.targetYaw -= edgeFactor * 1.6 * delta;
        }

        const lerpFactor = Math.min(1, delta * 22);
        this.currentYaw += (this.targetYaw - this.currentYaw) * lerpFactor;
        this.currentPitch += (this.targetPitch - this.currentPitch) * lerpFactor;
        this.cameraEuler.set(this.currentPitch, this.currentYaw, 0, 'YXZ');
        this.camera.quaternion.setFromEuler(this.cameraEuler);
      }

      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
      right.y = 0;
      right.normalize();

      this.camera.position.addScaledVector(forward, -this.velocity.z * delta);
      this.camera.position.addScaledVector(right, -this.velocity.x * delta);
    }

    this.camera.position.y += this.velocity.y * delta;

    if (this.camera.position.y < this.eyeHeight) {
      this.velocity.y = 0;
      this.camera.position.y = this.eyeHeight;
      this.canJump = true;
    }

    // Room boundaries
    this.camera.position.x = THREE.MathUtils.clamp(this.camera.position.x, -2.8, 2.8);
    this.camera.position.z = THREE.MathUtils.clamp(this.camera.position.z, -2.8, 2.8);

    // Obstacle: Bed bounds (x: -3.0 to -1.3, z: -3.0 to -0.6)
    if (this.camera.position.x < -1.25 && this.camera.position.z < -0.55) {
      if (this.camera.position.x > -1.5) this.camera.position.x = -1.25;
      else if (this.camera.position.z > -0.8) this.camera.position.z = -0.55;
    }
    // Obstacle: Desk bounds against back wall (x: 0.45 to 2.6, z: -3.35 to -2.35)
    if (this.camera.position.x > 0.45 && this.camera.position.z < -2.25) {
      this.camera.position.z = -2.25;
    }
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.composer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = Math.min(this.clock.getDelta(), 0.1);
    const elapsedTime = this.clock.getElapsedTime();

    this.updatePlayer(delta);
    this.interactive.update(delta);
    if (this.environment && this.environment.update) {
      this.environment.update(delta);
    }
    if (this.furniture && this.furniture.update) {
      this.furniture.update(delta, elapsedTime);
    }
    if (this.glbModels && this.glbModels.update) {
      this.glbModels.update(delta);
    }
    this.updateBadges();
    this.updateReticleHover();

    // FPS calculation
    this.frameCount++;
    const now = performance.now();
    if (now - this.lastFpsTime >= 500) {
      const fps = Math.round((this.frameCount * 1000) / (now - this.lastFpsTime));
      if (this.fpsCounter) this.fpsCounter.textContent = `FPS: ${fps}`;
      this.frameCount = 0;
      this.lastFpsTime = now;
    }

    // Safe rendering with fallback
    if (this.composer) {
      try {
        this.composer.render();
      } catch (e) {
        if (this.renderer) {
          this.renderer.render(this.scene, this.camera);
        }
      }
    } else if (this.renderer) {
      this.renderer.render(this.scene, this.camera);
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new CozyRoomApp();
});
