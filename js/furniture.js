import * as THREE from 'three';
import { TextureFactory } from './textures.js';
import { soundManager } from './audio.js';
import { BOOK_CATALOG } from './interactive.js';
import { modelLoader } from './modelLoader.js';

/**
 * Furniture Builder
 * Recreates the exact furniture arrangement from the reference image:
 * - Button-tufted bed with terracotta quilt, boho throw, pillows, stacked books
 * - Bedside nightstand with table lamp and mug (with physical on-lamp switch)
 * - Floating bookshelves above bed and desk
 * - Wooden study desk with drawers, wastebasket, PC tower
 * - Ultrawide monitor displaying the isometric CAD room blueprint
 * - Anglepoise desk lamp with physical on-lamp toggle switch
 * - RGB backlit mechanical keyboard, glowing mousepad, and mouse
 */
export class FurnitureBuilder {
  constructor(scene) {
    this.scene = scene;
    this.interactiveMeshes = [];

    this.buildBed();
    this.buildNightstand();
    this.buildDeskAndPC();
    this.buildGamingChair();
    this.buildWallClock();
    this.buildAirConditioner();
    this.buildFloorCouch();
    this.buildRightWallShelf();
    this.buildWallGuitar();
    this.buildClothesCupboard();
    this.buildWallFrames();
  }

  // =========================================================================
  // ARCHED CANE BED (FurniMesh 3D Model: 6lgcl9)
  // =========================================================================
  buildBed() {
    const bedGroup = new THREE.Group();
    // Bed headboard against back wall, extending forward with breathing space to wall and nightstand
    bedGroup.position.set(-2.32, 0, -1.85);

    // 1. Load Photorealistic Arched Cane Bed (.GLB)
    modelLoader.load('/models/furnimesh/beds_bed_6lgcl9.glb', {
      name: 'furnimesh_arched_cane_bed',
      position: [0, 0.622, 0], // Grounded so frame rests flush on floor (min Y: -0.3364 * 1.85 = -0.622)
      rotation: [0, 0, 0],
      scale: [2.10, 1.85, 2.35],
      castShadow: true,
      receiveShadow: true
    }).then((model) => {
      if (model) {
        bedGroup.add(model);
        this.bedModel = model;
        console.log('[Furniture] Arched Cane Bed (FurniMesh 6lgcl9) loaded into room.');
      }
    });

    // 2. Stack of 3 Interactive Books on Bed ("Coding the Web", "Poetry in Silence", "Biophilic Living")
    const bedBookIds = ['coding', 'poetry', 'biophilic'];
    bedBookIds.forEach((bId, idx) => {
      const bookData = BOOK_CATALOG[bId];
      const col = bookData ? bookData.color : '#1e3a8a';
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.042, 0.34),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })
      );
      b.position.set(-0.35, 0.58 + (idx * 0.046), 0.20);
      b.rotation.y = 0.08 * (idx - 1);
      b.castShadow = true;
      b.userData = { type: 'BOOK_OPEN', bookId: bId, bookData: bookData, instance: this };
      bedGroup.add(b);
      this.interactiveMeshes.push(b);
    });

    this.scene.add(bedGroup);
    this.bedGroup = bedGroup;
  }

  // =========================================================================
  // MINIMALIST OAK NIGHTSTAND (FurniMesh 3D Model: 733e4f)
  // =========================================================================
  buildNightstand() {
    const standGroup = new THREE.Group();
    // Positioned beside bed with an aesthetic small gap (~11cm)
    standGroup.position.set(-0.88, 0, -3.15);

    // 1. Load Photorealistic Minimalist Oak Nightstand (.GLB)
    modelLoader.load('/models/furnimesh/tables_nightstand_733e4f.glb', {
      name: 'furnimesh_oak_nightstand',
      position: [0, 0.323, 0], // Center Y offset so base rests flush on floor (min Y: -0.4963 * 0.65 = -0.323)
      rotation: [0, 0, 0],
      scale: 0.65,
      castShadow: true,
      receiveShadow: true
    }).then((model) => {
      if (model) {
        standGroup.add(model);
        this.nightstandModel = model;
        console.log('[Furniture] Minimalist Oak Nightstand (FurniMesh 733e4f) loaded into room.');
      }
    });

    // 2. Handwritten Paper Note on Bedside Table ("Thanks for visiting this room, by Siva , @roystek")
    const paperNoteMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createHandwrittenPaperNoteTexture(),
      roughness: 0.8,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    const paperNote = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.20), paperNoteMat);
    paperNote.rotation.x = -Math.PI / 2;
    paperNote.rotation.z = 0.12;
    paperNote.position.set(-0.08, 0.652, 0.05);
    paperNote.castShadow = true;
    paperNote.receiveShadow = true;
    paperNote.userData = { type: 'NOTE_PAPER', instance: this };
    standGroup.add(paperNote);
    this.interactiveMeshes.push(paperNote);

    // 3. White Ceramic Coffee Mug
    const mugMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 });
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.07, 16), mugMat);
    mug.position.set(0.14, 0.68, 0.08);
    mug.castShadow = true;
    standGroup.add(mug);

    // 3. Bedside Lamp with warm fabric lampshade & brass base
    const lampBaseMat = new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.85, roughness: 0.25 });
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.02, 24), lampBaseMat);
    lampBase.position.set(0.08, 0.655, -0.06);
    standGroup.add(lampBase);

    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.28, 16), lampBaseMat);
    lampStem.position.set(0.08, 0.80, -0.06);
    standGroup.add(lampStem);

    const shadeMat = new THREE.MeshStandardMaterial({
      color: '#fff5db',
      emissive: new THREE.Color(0xff9922),
      emissiveIntensity: 0.22,
      roughness: 0.9
    });
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.20, 24, 1, true), shadeMat);
    shade.position.set(0.08, 0.98, -0.06);
    standGroup.add(shade);

    // Soft warm accent PointLight inside lampshade
    this.nightstandLight = new THREE.PointLight(0xffb04a, 1.1, 4.5, 2.0);
    this.nightstandLight.position.set(0.08, 0.98, -0.06);
    this.nightstandLight.castShadow = true;
    this.nightstandLight.shadow.bias = -0.001;
    standGroup.add(this.nightstandLight);

    // Physical Rotary/Push Switch on the lamp base
    this.isNightstandLampOn = true;
    this.nightstandShadeMat = shadeMat;

    const lampSwitchGroup = new THREE.Group();
    lampSwitchGroup.position.set(0.08, 0.668, 0.0);

    const switchBezel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.010, 16),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 })
    );
    lampSwitchGroup.add(switchBezel);

    this.nightstandSwitchKnob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.009, 0.016, 16),
      new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.9, roughness: 0.2 })
    );
    this.nightstandSwitchKnob.position.y = 0.007;
    lampSwitchGroup.add(this.nightstandSwitchKnob);

    standGroup.add(lampSwitchGroup);

    // Click target for nightstand lamp switch
    this.nightstandSwitchTarget = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.nightstandSwitchTarget.position.set(0.08, 0.68, 0.0);
    this.nightstandSwitchTarget.userData = { type: 'SWITCH_NIGHTSTAND_LAMP', instance: this };
    standGroup.add(this.nightstandSwitchTarget);
    this.interactiveMeshes.push(this.nightstandSwitchTarget);

    this.nightstandDrawerGroup = null;

    this.scene.add(standGroup);
    this.nightstandGroup = standGroup;
  }

  toggleNightstandLamp() {
    this.isNightstandLampOn = !this.isNightstandLampOn;
    this.nightstandLight.visible = this.isNightstandLampOn;
    this.nightstandShadeMat.emissiveIntensity = this.isNightstandLampOn ? 0.22 : 0.0;

    if (this.nightstandSwitchKnob) {
      this.nightstandSwitchKnob.rotation.y += Math.PI / 4;
      this.nightstandSwitchKnob.position.y = this.isNightstandLampOn ? 0.008 : 0.003;
    }

    soundManager.playSwitchClick(this.isNightstandLampOn);
  }



  buildDeskAndPC() {
    const deskGroup = new THREE.Group();
    // Desk positioned close to back wall where the fan is fitted (z = -2.85, right under shelves)
    deskGroup.position.set(1.48, 0, -2.85);

    const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#1a202c', metalness: 0.85, roughness: 0.25 });

    // 1. Load Photorealistic Modern Dark Wood Desk (.GLB)
    this.deskColors = [
      { name: 'NORDIC WHITE BIRCH', hex: 0xf1f5f9 },
      { name: 'DARK ESPRESSO', hex: 0xffffff },
      { name: 'WARM AMERICAN WALNUT', hex: 0x8b5a2b },
      { name: 'NATURAL SCANDINAVIAN OAK', hex: 0xd4a373 },
      { name: 'MIDNIGHT MATTE SLATE', hex: 0x334155 },
      { name: 'RICH CHERRY MAHOGANY', hex: 0x7c2d12 }
    ];
    this.currentDeskColorIdx = 0;
    this.deskMaterials = [];

    modelLoader.load('/models/furnimesh/tables_desk_z1rlyv.glb', {
      name: 'furnimesh_dark_wood_desk',
      position: [0, 0.435, 0], // Grounded flush on floor (min Y: -0.2312 * 1.88 = -0.435)
      rotation: [0, 0, 0],
      scale: [1.95, 1.88, 1.85],
      castShadow: true,
      receiveShadow: true
    }).then((model) => {
      if (model) {
        deskGroup.add(model);
        this.deskModel = model;
        this.deskMaterials = [];
        model.traverse((child) => {
          if (child.isMesh && child.material) {
            child.userData = { type: 'DESK_COLOR_CYCLE', instance: this };
            this.interactiveMeshes.push(child);
            if (Array.isArray(child.material)) {
              this.deskMaterials.push(...child.material);
            } else {
              this.deskMaterials.push(child.material);
            }
          }
        });

        // Apply Nordic White Birch finish immediately upon loading
        const initialColor = this.deskColors[this.currentDeskColorIdx];
        this.deskMaterials.forEach((mat) => {
          if (mat.color) mat.color.setHex(initialColor.hex);
        });

        console.log('[Furniture] Modern Desk loaded with Nordic White Birch finish.');
      }
    });

    // 2. Ultrawide Curved Computer Monitor (Mounted on the Integrated Monitor Riser Shelf)
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(0.02, 0.865, -0.14);

    // Monitor Stand
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.015, 0.24), darkMetalMat);
    standBase.position.y = 0.01;
    monitorGroup.add(standBase);

    const standPole = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.04), darkMetalMat);
    standPole.position.set(0, 0.15, -0.05);
    monitorGroup.add(standPole);

    // Monitor Frame
    const monitorBezel = new THREE.Mesh(
      new THREE.BoxGeometry(1.08, 0.48, 0.028),
      new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.3 })
    );
    monitorBezel.position.set(0, 0.38, 0);
    monitorBezel.castShadow = true;
    monitorGroup.add(monitorBezel);

    // Screen with glowing PHP 8.3 IDE Code & Terminal output
    const screenMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createPhpCodeMonitorTexture(),
      emissive: new THREE.Color(0x89b4fa),
      emissiveIntensity: 0.80,
      roughness: 0.2,
      metalness: 0.1
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.44), screenMat);
    screen.position.set(0, 0.38, 0.016);
    monitorGroup.add(screen);

    // Soft Ambient Blue/Indigo Light emitting from Monitor illuminating keyboard & desk surface
    this.monitorLight = new THREE.PointLight(0x89b4fa, 1.0, 2.5, 2.0);
    this.monitorLight.position.set(0, 0.38, 0.35);
    monitorGroup.add(this.monitorLight);

    deskGroup.add(monitorGroup);

    // 3. Mechanical RGB Backlit Gaming Keyboard
    const kbGroup = new THREE.Group();
    kbGroup.position.set(-0.06, 0.775, 0.22);

    const kbBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.018, 0.16),
      new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.4 })
    );
    kbGroup.add(kbBody);

    // Glowing RGB Keycaps strip
    const keycapsMat = new THREE.MeshStandardMaterial({
      color: '#1f2937',
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.75,
      roughness: 0.2
    });
    const keycaps = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.012, 0.14), keycapsMat);
    keycaps.position.y = 0.01;
    kbGroup.add(keycaps);
    deskGroup.add(kbGroup);

    // 4. Glowing RGB Illuminated Edge Mousepad & Gaming Mouse
    const mousepadGroup = new THREE.Group();
    mousepadGroup.position.set(0.38, 0.775, 0.22);

    const mousepad = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.006, 0.24),
      new THREE.MeshStandardMaterial({
        color: '#090d16',
        emissive: new THREE.Color(0xa855f7),
        emissiveIntensity: 0.35,
        roughness: 0.7
      })
    );
    mousepadGroup.add(mousepad);

    // Photorealistic Wireless Mouse 3D Model (MakeIt3D mqy1hhpe)
    modelLoader.load('/models/makeit3d/wireless_mouse_mqy1hhpe.glb', {
      name: 'makeit3d_wireless_mouse',
      position: [0.02, 0.025, 0.01],
      rotation: [0, Math.PI, 0],
      scale: 0.12,
      castShadow: true,
      receiveShadow: true
    }).then((model) => {
      if (model) {
        mousepadGroup.add(model);
        this.mouseModel = model;
        console.log('[Furniture] Wireless Mouse (MakeIt3D mqy1hhpe) loaded on mousepad.');
      }
    });
    deskGroup.add(mousepadGroup);

    // 5. Hi-Fi Studio Desktop Sound Speakers (Left & Right Stereo Pair on Computer Desk)
    this.speakerWoofers = [];
    this.isSpeakerPlaying = false;

    // Glowing LED status indicator (Amber = Standby, Emerald/Cyan = Playing Beat)
    this.speakerLedMat = new THREE.MeshStandardMaterial({
      color: '#052e16',
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 0.6,
      roughness: 0.2
    });

    const coneTexture = TextureFactory.createSpeakerConeTexture();
    const coneMat = new THREE.MeshStandardMaterial({
      color: '#facc15', // Vibrant Kevlar Studio Gold
      map: coneTexture,
      metalness: 0.35,
      roughness: 0.35
    });

    const createStudioSpeaker = (isRight = true) => {
      const speakerGroup = new THREE.Group();
      speakerGroup.position.set(isRight ? 0.78 : -0.78, 0.77, -0.05);
      speakerGroup.rotation.y = isRight ? -0.22 : 0.22;
      speakerGroup.rotation.x = -0.04; // Gentle upward acoustic tilt

      // Acoustic Isolation Foam Base Pad
      const padMat = new THREE.MeshStandardMaterial({ color: '#18181b', roughness: 0.95 });
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.20), padMat);
      pad.position.y = 0.01;
      speakerGroup.add(pad);

      // Main Acoustic Wood/Obsidian Cabinet Enclosure
      const cabinetMat = new THREE.MeshStandardMaterial({
        color: '#1a1d24',
        roughness: 0.38,
        metalness: 0.22
      });
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.18), cabinetMat);
      cabinet.position.y = 0.15;
      cabinet.castShadow = true;
      speakerGroup.add(cabinet);

      // Front Baffle Plate (Contrasting satin dark finish)
      const baffleMat = new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.45 });
      const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.152, 0.27, 0.012), baffleMat);
      baffle.position.set(0, 0.15, 0.091);
      speakerGroup.add(baffle);

      // 4 Corner Hex Fasteners on Baffle
      const screwMat = new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.8, roughness: 0.2 });
      [
        [-0.065, 0.265], [0.065, 0.265],
        [-0.065, 0.035], [0.065, 0.035]
      ].forEach(([sx, sy]) => {
        const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.003, 8), screwMat);
        screw.rotation.x = Math.PI / 2;
        screw.position.set(sx, sy, 0.098);
        speakerGroup.add(screw);
      });

      // High-Frequency Silk Dome Tweeter (Upper)
      const tweeterDish = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.034, 0.008, 24),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.3 })
      );
      tweeterDish.rotation.x = Math.PI / 2;
      tweeterDish.position.set(0, 0.22, 0.097);
      speakerGroup.add(tweeterDish);

      const silkDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.015, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.75, roughness: 0.25 })
      );
      silkDome.rotation.x = Math.PI / 2;
      silkDome.position.set(0, 0.22, 0.10);
      speakerGroup.add(silkDome);

      // Mid-Bass Dynamic Woofer (Center)
      const wooferGroup = new THREE.Group();
      wooferGroup.position.set(0, 0.125, 0.097);

      // Rubber Surround Ring
      const surroundRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.045, 0.005, 12, 32),
        new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.7 })
      );
      wooferGroup.add(surroundRing);

      // Woven Yellow/Gold Studio Kevlar Cone
      const cone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.016, 0.016, 32, 1, true),
        coneMat
      );
      cone.rotation.x = -Math.PI / 2;
      cone.position.z = -0.004;
      wooferGroup.add(cone);

      // Center Dust Cap
      const dustCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.016, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.3, metalness: 0.1 })
      );
      dustCap.rotation.x = Math.PI / 2;
      dustCap.position.z = 0.002;
      wooferGroup.add(dustCap);

      speakerGroup.add(wooferGroup);
      this.speakerWoofers.push(wooferGroup);

      // Bass Reflex Acoustic Port (Bottom)
      const portRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.015, 0.003, 12, 24),
        new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.8, roughness: 0.3 })
      );
      portRing.position.set(0, 0.045, 0.097);
      speakerGroup.add(portRing);

      const portHole = new THREE.Mesh(
        new THREE.CircleGeometry(0.014, 20),
        new THREE.MeshBasicMaterial({ color: '#000000' })
      );
      portHole.position.set(0, 0.045, 0.098);
      speakerGroup.add(portHole);

      // Front Volume Knob & Status LED on the Main (Right) Speaker
      if (isRight) {
        const knob = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012, 0.012, 0.01, 20),
          new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.9, roughness: 0.15 })
        );
        knob.rotation.x = Math.PI / 2;
        knob.position.set(0.048, 0.045, 0.10);
        speakerGroup.add(knob);

        // Power / Beat Indicator LED
        const led = new THREE.Mesh(
          new THREE.SphereGeometry(0.004, 12, 12),
          this.speakerLedMat
        );
        led.position.set(-0.048, 0.045, 0.099);
        speakerGroup.add(led);
      }

      // Invisible Click Target covering the speaker
      const clickBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.20, 0.32, 0.22),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      clickBox.position.set(0, 0.15, 0);
      clickBox.userData = { type: 'TOGGLE_SPEAKER', instance: this };
      speakerGroup.add(clickBox);
      this.interactiveMeshes.push(clickBox);

      return speakerGroup;
    };

    // Add Right Studio Speaker (replaces lamp position)
    this.speakerRight = createStudioSpeaker(true);
    deskGroup.add(this.speakerRight);

    // Add Left Studio Speaker for matching stereo audio setup
    this.speakerLeft = createStudioSpeaker(false);
    deskGroup.add(this.speakerLeft);

    // 6. Photorealistic Gaming Computer Case 3D Model with Purple LED Fans (MakeIt3D 6sm5jlys)
    const pcGroup = new THREE.Group();
    pcGroup.position.set(0.72, 0, 0.12);

    modelLoader.load('/models/makeit3d/computer_case_6sm5jlys.glb', {
      name: 'makeit3d_computer_case',
      position: [0, 0.23, 0],
      rotation: [0, -Math.PI / 2, 0],
      scale: 0.46,
      castShadow: true,
      receiveShadow: true
    }).then((model) => {
      if (model) {
        pcGroup.add(model);
        this.pcCaseModel = model;
        console.log('[Furniture] Computer Case with RGB Fans (MakeIt3D 6sm5jlys) loaded under desk.');
      }
    });

    deskGroup.add(pcGroup);

    this.scene.add(deskGroup);
    this.deskGroup = deskGroup;
  }

  // =========================================================================
  // ERGONOMIC OFFICE / GAMING CHAIR (FurniMesh 3D Model: dpa3da)
  // =========================================================================
  buildGamingChair() {
    const chairGroup = new THREE.Group();
    // Positioned right in front of the computer desk facing monitor
    chairGroup.position.set(1.48, 0, -2.12);
    chairGroup.rotation.y = Math.PI - 0.08; // Facing desk with slight natural angle

    // 1. Swiveling Upper & Base Chair Assembly
    this.chairSwivelGroup = new THREE.Group();
    this.chairSwivelGroup.position.set(0, 0, 0);

    // 2. Load Photorealistic Black Faux Leather Ergonomic Chair (.GLB)
    modelLoader.load('/models/furnimesh/seating_office-chair_dpa3da.glb', {
      name: 'furnimesh_office_chair',
      position: [0, 0.602, 0], // Grounded so casters rest flush on floor (min Y: -0.5016 * 1.20 = -0.602)
      rotation: [0, 0, 0],
      scale: 1.20,
      castShadow: true,
      receiveShadow: true
    }).then((model) => {
      if (model) {
        this.chairSwivelGroup.add(model);
        this.chairModel = model;
        // Tag all mesh children as GAMING_CHAIR interactive targets
        model.traverse((child) => {
          if (child.isMesh) {
            child.userData = { type: 'GAMING_CHAIR', instance: this };
            this.interactiveMeshes.push(child);
          }
        });
        console.log('[Furniture] Black Faux Leather Office/Gaming Chair (FurniMesh dpa3da) loaded into room.');
      }
    });

    // 3. Interactive Click Target for Gaming Chair Swivel
    const chairClickTarget = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 1.35, 0.85),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    chairClickTarget.position.set(0, 0.60, 0);
    chairClickTarget.userData = { type: 'GAMING_CHAIR', instance: this };
    this.chairSwivelGroup.add(chairClickTarget);
    this.interactiveMeshes.push(chairClickTarget);

    chairGroup.add(this.chairSwivelGroup);
    this.scene.add(chairGroup);
    this.gamingChair = chairGroup;
    this.chairTargetAngle = 0;
    this.chairCurrentAngle = 0;
  }

  setDeskColor(colorHexOrName) {
    let colorObj = null;
    if (typeof colorHexOrName === 'number') {
      colorObj = { name: 'CUSTOM', hex: colorHexOrName };
    } else if (typeof colorHexOrName === 'string') {
      colorObj = this.deskColors.find(c => c.name.toLowerCase().includes(colorHexOrName.toLowerCase()));
      if (!colorObj) {
        colorObj = { name: colorHexOrName, hex: new THREE.Color(colorHexOrName).getHex() };
      }
    }

    if (colorObj && this.deskMaterials.length > 0) {
      this.deskMaterials.forEach((mat) => {
        if (mat.color) mat.color.setHex(colorObj.hex);
      });
      return colorObj;
    }
    return null;
  }

  cycleDeskColor() {
    this.currentDeskColorIdx = (this.currentDeskColorIdx + 1) % this.deskColors.length;
    const color = this.deskColors[this.currentDeskColorIdx];

    this.deskMaterials.forEach((mat) => {
      if (mat.color) mat.color.setHex(color.hex);
    });

    soundManager.playSwitchClick(true);
    console.log(`[Furniture] Desk color changed to: ${color.name}`);
    return color;
  }

  swivelChair() {
    // Soft, gentle ergonomic swivel: turns softly by ~30°–45° without full rotation
    if (Math.abs(this.chairTargetAngle || 0) > 0.15) {
      // Softly return back to desk orientation
      this.chairTargetAngle = 0;
    } else {
      // Softly swivel outward towards the room
      const dir = Math.random() > 0.4 ? 1 : -1;
      this.chairTargetAngle = dir * (0.50 + Math.random() * 0.20);
    }
    soundManager.playChairSwivel();
  }

  toggleSpeaker() {
    this.isSpeakerPlaying = !this.isSpeakerPlaying;
    if (this.isSpeakerPlaying) {
      soundManager.startSpeakerMusic();
      if (this.speakerLedMat) {
        this.speakerLedMat.emissive.setHex(0x10b981); // Emerald Active LED
        this.speakerLedMat.emissiveIntensity = 2.2;
      }
    } else {
      soundManager.stopSpeakerMusic();
      if (this.speakerLedMat) {
        this.speakerLedMat.emissive.setHex(0xf59e0b); // Amber Standby LED
        this.speakerLedMat.emissiveIntensity = 0.6;
      }
    }
    soundManager.playSwitchClick(this.isSpeakerPlaying);
    return this.isSpeakerPlaying;
  }

  toggleDeskLamp() {
    return this.toggleSpeaker();
  }

  update(delta, elapsedTime) {
    if (this.isSpeakerPlaying && this.speakerWoofers) {
      // Dynamic pulsating acoustic woofer cone bounce synced to lo-fi beat
      const pulse = Math.sin(elapsedTime * 13.09) * 0.07 + Math.sin(elapsedTime * 26.18) * 0.035;
      const scale = 1.0 + Math.max(0, pulse);
      this.speakerWoofers.forEach(w => {
        w.scale.set(scale, scale, 1.0 + pulse * 2.5);
      });
      if (this.speakerLedMat) {
        this.speakerLedMat.emissiveIntensity = 1.8 + Math.sin(elapsedTime * 7) * 0.6;
      }
    } else if (this.speakerWoofers) {
      this.speakerWoofers.forEach(w => {
        w.scale.set(1, 1, 1);
      });
    }

    // Gaming chair smooth swivel dampening
    if (this.chairSwivelGroup) {
      this.chairCurrentAngle = THREE.MathUtils.damp(this.chairCurrentAngle, this.chairTargetAngle, 4.5, delta);
      this.chairSwivelGroup.rotation.y = this.chairCurrentAngle;
    }

    // Real-Time 3D Wall Clock Hand Synchronization (Current time of user)
    if (this.clockSecondPivot && this.clockMinutePivot && this.clockHourPivot) {
      const now = new Date();
      const ms = now.getMilliseconds();
      const sec = now.getSeconds() + ms / 1000;
      const min = now.getMinutes() + sec / 60;
      const hour = (now.getHours() % 12) + min / 60;

      // Rotate hands clockwise (negative angle on Z axis facing forward)
      this.clockSecondPivot.rotation.z = -sec * (Math.PI * 2 / 60);
      this.clockMinutePivot.rotation.z = -min * (Math.PI * 2 / 60);
      this.clockHourPivot.rotation.z = -hour * (Math.PI * 2 / 12);
    }

    // Air conditioner motorized louver oscillation
    if (this.isAcOn && this.acLouverPivot) {
      this.acLouverPivot.rotation.x = -0.15 + Math.sin(elapsedTime * 1.8) * 0.08;
    }

    // Clothes Cupboard smooth door swinging & interior lighting
    if (this.cupboardLeftDoorPivot && this.cupboardRightDoorPivot) {
      this.cupboardCurrentAngle = THREE.MathUtils.damp(this.cupboardCurrentAngle, this.cupboardTargetAngle, 5.5, delta);
      this.cupboardLeftDoorPivot.rotation.y = -this.cupboardCurrentAngle;
      this.cupboardRightDoorPivot.rotation.y = this.cupboardCurrentAngle;
      if (this.cupboardInteriorLight) {
        this.cupboardInteriorLight.intensity = THREE.MathUtils.damp(this.cupboardInteriorLight.intensity, this.isCupboardOpen ? 1.5 : 0, 8, delta);
      }
    }
  }

  // =========================================================================
  // REAL-TIME 3D WALL CLOCK (Mounted above bed with live hands)
  // =========================================================================
  buildWallClock() {
    const clockGroup = new THREE.Group();
    // Centered directly on the back wall above the bed headboard (x: -2.25, y: 2.25, z: -3.37)
    clockGroup.position.set(-2.25, 2.25, -3.37);

    const bezelWoodMat = new THREE.MeshStandardMaterial({
      color: '#452613', // Deep walnut wood rim
      roughness: 0.45,
      metalness: 0.05
    });
    const brassTrimMat = new THREE.MeshStandardMaterial({
      color: '#cca03b',
      metalness: 0.88,
      roughness: 0.22
    });
    const handBlackMat = new THREE.MeshStandardMaterial({
      color: '#090d16',
      metalness: 0.8,
      roughness: 0.2
    });
    const secondRedMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: new THREE.Color(0xb91c1c),
      emissiveIntensity: 0.4,
      roughness: 0.3
    });

    // 1. Outer Deep Walnut Bezel Casing
    const bezel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33, 0.33, 0.042, 48),
      bezelWoodMat
    );
    bezel.rotation.x = Math.PI / 2;
    bezel.castShadow = true;
    clockGroup.add(bezel);

    // 2. Brass Inner Beveled Trim Ring
    const brassTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.308, 0.012, 16, 48),
      brassTrimMat
    );
    brassTrim.position.z = 0.021;
    clockGroup.add(brassTrim);

    // 3. Dial Face Plate (with custom clock canvas texture)
    const dialMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createClockDialTexture(),
      roughness: 0.3,
      metalness: 0.05
    });
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.30, 48), dialMat);
    dial.position.z = 0.022;
    dial.receiveShadow = true;
    clockGroup.add(dial);

    // 4. Center Brass Cap & Pin Pivot
    const centerPin = new THREE.Mesh(
      new THREE.SphereGeometry(0.013, 16, 16),
      brassTrimMat
    );
    centerPin.position.z = 0.035;
    clockGroup.add(centerPin);

    // 5. Hour Hand Assembly (Pivoting at center)
    this.clockHourPivot = new THREE.Group();
    this.clockHourPivot.position.set(0, 0, 0.026);

    const hourHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.013, 0.155, 0.003),
      handBlackMat
    );
    hourHand.position.y = 0.06;
    hourHand.castShadow = true;
    this.clockHourPivot.add(hourHand);

    // Diamond pointer tip
    const hourTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.012, 0.028, 4),
      handBlackMat
    );
    hourTip.position.y = 0.145;
    hourTip.rotation.y = Math.PI / 4;
    this.clockHourPivot.add(hourTip);
    clockGroup.add(this.clockHourPivot);

    // 6. Minute Hand Assembly (Pivoting at center)
    this.clockMinutePivot = new THREE.Group();
    this.clockMinutePivot.position.set(0, 0, 0.029);

    const minuteHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.009, 0.22, 0.003),
      handBlackMat
    );
    minuteHand.position.y = 0.088;
    minuteHand.castShadow = true;
    this.clockMinutePivot.add(minuteHand);

    const minuteTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.009, 0.032, 4),
      handBlackMat
    );
    minuteTip.position.y = 0.205;
    minuteTip.rotation.y = Math.PI / 4;
    this.clockMinutePivot.add(minuteTip);
    clockGroup.add(this.clockMinutePivot);

    // 7. Second Hand Assembly (Smooth Sweep / Tick with Red Needle)
    this.clockSecondPivot = new THREE.Group();
    this.clockSecondPivot.position.set(0, 0, 0.032);

    const secondHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.0035, 0.25, 0.002),
      secondRedMat
    );
    secondHand.position.y = 0.075;
    this.clockSecondPivot.add(secondHand);

    // Counterweight at tail
    const secondTail = new THREE.Mesh(
      new THREE.CircleGeometry(0.014, 16),
      secondRedMat
    );
    secondTail.position.y = -0.045;
    this.clockSecondPivot.add(secondTail);
    clockGroup.add(this.clockSecondPivot);

    // 8. Protective Convex Mineral Glass Cover
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.05,
      metalness: 0.1,
      transparent: true,
      opacity: 0.22
    });
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.305, 36), glassMat);
    glass.position.z = 0.038;
    clockGroup.add(glass);

    // 9. Interactive Click Target for Clock Chime / Live Time
    const clockClickTarget = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.06, 24),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    clockClickTarget.rotation.x = Math.PI / 2;
    clockClickTarget.position.z = 0.02;
    clockClickTarget.userData = { type: 'WALL_CLOCK', instance: this };
    clockGroup.add(clockClickTarget);
    this.interactiveMeshes.push(clockClickTarget);

    this.scene.add(clockGroup);
    this.wallClock = clockGroup;
  }

  chimeClock() {
    soundManager.playClockChime();
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    console.log(`Current Time: ${timeStr}`);
  }

  // =========================================================================
  // SPLIT AIR CONDITIONER (Mounted high on opposite side of the left wall)
  // =========================================================================
  buildAirConditioner() {
    const acGroup = new THREE.Group();
    // Mounted high on the opposite (front) side of the left wall (x: -3.38, y: 2.58, z: 2.05) facing into room (+X)
    acGroup.position.set(-3.38, 2.58, 2.05);
    acGroup.rotation.y = Math.PI / 2;

    this.isAcOn = true;
    this.acTemp = 21;

    const glossWhiteMat = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      roughness: 0.2,
      metalness: 0.1
    });
    const darkVentMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.6
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      metalness: 0.9,
      roughness: 0.15
    });

    const acW = 0.98;
    const acH = 0.29;
    const acD = 0.22;

    // 1. Main Aerodynamic Indoor Chassis Casing
    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(acW, acH, acD), glossWhiteMat);
    mainBody.position.set(0, 0, 0);
    mainBody.castShadow = true;
    acGroup.add(mainBody);

    // Subtle front curved bottom bevel
    const frontBevel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, acW, 16, 1, false, 0, Math.PI / 2), glossWhiteMat);
    frontBevel.rotation.z = Math.PI / 2;
    frontBevel.position.set(0, -acH / 2 + 0.11, acD / 2 - 0.11);
    acGroup.add(frontBevel);

    // Chrome Trim Accent Line along bottom edge
    const trimLine = new THREE.Mesh(new THREE.BoxGeometry(acW + 0.005, 0.008, 0.005), chromeMat);
    trimLine.position.set(0, -acH / 2 + 0.06, acD / 2 + 0.002);
    acGroup.add(trimLine);

    // 2. Top Air Intake Suction Grille
    const intakeGrille = new THREE.Mesh(new THREE.BoxGeometry(acW * 0.88, 0.006, acD * 0.75), darkVentMat);
    intakeGrille.position.set(0, acH / 2 + 0.002, -0.01);
    acGroup.add(intakeGrille);

    // Slats across intake
    for (let i = -4; i <= 4; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(acW * 0.86, 0.004, 0.008), glossWhiteMat);
      slat.position.set(0, acH / 2 + 0.006, i * 0.016);
      acGroup.add(slat);
    }

    // 3. Bottom Motorized Airflow Louver Flap
    this.acLouverPivot = new THREE.Group();
    this.acLouverPivot.position.set(0, -acH / 2 + 0.025, acD / 2 - 0.02);

    const louver = new THREE.Mesh(new THREE.BoxGeometry(acW * 0.90, 0.016, 0.07), glossWhiteMat);
    louver.position.set(0, -0.01, 0.035);
    louver.rotation.x = 0.45; // Cool downward deflection
    this.acLouverPivot.add(louver);
    acGroup.add(this.acLouverPivot);

    // 4. Digital Ice-Cyan LED Temperature Matrix Display
    this.acDisplayMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createAcDisplayTexture(this.acTemp, this.isAcOn),
      roughness: 0.15,
      metalness: 0.2,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.85
    });

    const displayScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08), this.acDisplayMat);
    displayScreen.position.set(acW * 0.32, 0.02, acD / 2 + 0.002);
    acGroup.add(displayScreen);

    // Status Power LED
    this.acStatusLed = new THREE.Mesh(
      new THREE.CircleGeometry(0.006, 12),
      new THREE.MeshStandardMaterial({ color: '#10b981', emissive: new THREE.Color(0x10b981), emissiveIntensity: 1.5 })
    );
    this.acStatusLed.position.set(acW * 0.43, 0.02, acD / 2 + 0.002);
    acGroup.add(this.acStatusLed);

    // 5. Interactive Click Target
    const acClickTarget = new THREE.Mesh(
      new THREE.BoxGeometry(acW + 0.05, acH + 0.05, acD + 0.05),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    acClickTarget.userData = { type: 'AC_TOGGLE', instance: this };
    acGroup.add(acClickTarget);
    this.interactiveMeshes.push(acClickTarget);

    this.scene.add(acGroup);
    this.airConditioner = acGroup;
  }

  toggleAc() {
    this.isAcOn = !this.isAcOn;
    soundManager.playAcBeep(this.isAcOn);

    if (this.acDisplayMat) {
      this.acDisplayMat.map = TextureFactory.createAcDisplayTexture(this.acTemp, this.isAcOn);
      this.acDisplayMat.emissiveIntensity = this.isAcOn ? 0.85 : 0.08;
      this.acDisplayMat.needsUpdate = true;
    }

    if (this.acStatusLed) {
      this.acStatusLed.material.color.setHex(this.isAcOn ? 0x10b981 : 0xf59e0b);
      this.acStatusLed.material.emissive.setHex(this.isAcOn ? 0x10b981 : 0xf59e0b);
      this.acStatusLed.material.emissiveIntensity = this.isAcOn ? 1.5 : 0.4;
    }

    if (this.acLouverPivot) {
      this.acLouverPivot.rotation.x = this.isAcOn ? 0 : -0.4;
    }
  }

  // =========================================================================
  // MODERN UPHOLSTERED SOFA (FurniMesh 3D Model: svdt3g)
  // =========================================================================
  buildFloorCouch() {
    const couchGroup = new THREE.Group();
    // Positioned along the left wall beside the bed, facing into the room (+X)
    couchGroup.position.set(-2.88, 0, 1.15);
    couchGroup.rotation.y = Math.PI / 2; // Facing the right side wall & study desk

    // 1. Interactive Click Target for Raycasting & Reticle Hover
    const couchClickTarget = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.85, 1.05),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    couchClickTarget.position.set(0, 0.42, 0);
    couchClickTarget.userData = { type: 'COUCH_INTERACT', instance: this };
    couchGroup.add(couchClickTarget);
    this.interactiveMeshes.push(couchClickTarget);

    this.scene.add(couchGroup);
    this.floorCouch = couchGroup;

    // 2. Load Photorealistic Modern Upholstered Sofa (.GLB)
    modelLoader.load('/models/furnimesh/sofas_sofa_svdt3g.glb', {
      name: 'furnimesh_modern_sofa',
      position: [0, 0.368, 0], // Center Y offset so feet rest perfectly on floor (min Y: -0.1935 * 1.9 = -0.368)
      rotation: [0, 0, 0],
      scale: 1.9,
      castShadow: true,
      receiveShadow: true
    }).then((model) => {
      if (model) {
        couchGroup.add(model);
        this.couchModel = model;
        console.log('[Furniture] Modern Upholstered Sofa (FurniMesh) loaded into room.');
      }
    });
  }

  interactCouch() {
    soundManager.playCouchSettle();
  }

  buildRightWallShelf() {
    // Low-profile, mid-century modern wooden bookshelf console on the Right Wall (X = +3.4)
    const shelfGroup = new THREE.Group();
    // Position against the right wall, facing into the room
    shelfGroup.position.set(3.22, 0, -0.35);
    shelfGroup.rotation.y = -Math.PI / 2;

    const woodMat = new THREE.MeshStandardMaterial({
      color: '#5c3a21', // Warm walnut oak
      roughness: 0.42,
      metalness: 0.06
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#cca03b',
      metalness: 0.85,
      roughness: 0.25
    });

    const shelfW = 1.55;
    const shelfH = 0.84; // Waist height - not too tall
    const shelfD = 0.32;
    const legH = 0.14;

    // 1. Tapered Wooden Legs with Brass Feet Cups
    [
      [-shelfW / 2 + 0.1, -shelfD / 2 + 0.06],
      [shelfW / 2 - 0.1, -shelfD / 2 + 0.06],
      [-shelfW / 2 + 0.1, shelfD / 2 - 0.06],
      [shelfW / 2 - 0.1, shelfD / 2 - 0.06]
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.024, legH, 12),
        woodMat
      );
      leg.position.set(lx, legH / 2, lz);
      leg.castShadow = true;
      shelfGroup.add(leg);

      const footCup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.017, 0.019, 0.035, 12),
        brassMat
      );
      footCup.position.set(lx, 0.018, lz);
      shelfGroup.add(footCup);
    });

    // 2. Base Bottom Board
    const baseBoard = new THREE.Mesh(new THREE.BoxGeometry(shelfW, 0.03, shelfD), woodMat);
    baseBoard.position.set(0, legH + 0.015, 0);
    baseBoard.castShadow = true;
    shelfGroup.add(baseBoard);

    // 3. Top Surface Board
    const topBoard = new THREE.Mesh(new THREE.BoxGeometry(shelfW + 0.04, 0.035, shelfD + 0.02), woodMat);
    topBoard.position.set(0, legH + shelfH, 0);
    topBoard.castShadow = true;
    shelfGroup.add(topBoard);

    // 4. Side Outer Panels
    const sideH = shelfH - 0.045;
    [-shelfW / 2 + 0.015, shelfW / 2 - 0.015].forEach(sx => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.03, sideH, shelfD), woodMat);
      side.position.set(sx, legH + 0.03 + sideH / 2, 0);
      side.castShadow = true;
      shelfGroup.add(side);
    });

    // 5. Central Horizontal Middle Shelf
    const midShelf = new THREE.Mesh(new THREE.BoxGeometry(shelfW - 0.06, 0.025, shelfD - 0.01), woodMat);
    midShelf.position.set(0, legH + 0.03 + sideH * 0.48, 0);
    midShelf.castShadow = true;
    shelfGroup.add(midShelf);

    // 6. Central Vertical Partition Divider
    const divider = new THREE.Mesh(new THREE.BoxGeometry(0.025, sideH, shelfD - 0.01), woodMat);
    divider.position.set(0, legH + 0.03 + sideH / 2, 0);
    divider.castShadow = true;
    shelfGroup.add(divider);

    // 7. Back Enclosure Panel
    const backPanelMat = new THREE.MeshStandardMaterial({ color: '#3d2514', roughness: 0.6 });
    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(shelfW - 0.06, sideH, 0.015), backPanelMat);
    backPanel.position.set(0, legH + 0.03 + sideH / 2, -shelfD / 2 + 0.01);
    shelfGroup.add(backPanel);

    // =========================================================================
    // COZY DECOR & BOOKS POPULATING THE RIGHT WALL SHELF
    // =========================================================================

    // Lower-Left Cubby: Rows of Standing Classic Books
    const lowerShelfY = legH + 0.03 + 0.012;
    const lowerLeftBookIds = ['poetry', 'architecture', 'botany', 'voyages', 'quantum', 'solitude', 'navigation'];
    for (let i = 0; i < 7; i++) {
      const bId = lowerLeftBookIds[i];
      const bookData = BOOK_CATALOG[bId];
      const col = bookData ? bookData.color : '#1e3a8a';
      const bW = 0.042 + (i % 3) * 0.01;
      const bH = 0.26 + (i % 4) * 0.03;
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(bW, bH, 0.22),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
      );
      bk.position.set(-shelfW / 4 - 0.25 + i * 0.065, lowerShelfY + bH / 2, 0);
      bk.castShadow = true;
      bk.userData = { type: 'BOOK_OPEN', bookId: bId, bookData: bookData, instance: this };
      shelfGroup.add(bk);
      this.interactiveMeshes.push(bk);
    }

    // Lower-Right Cubby: Stack of Large Horizontal Art Books + Brass Decor
    const lowerRightBookIds = ['modernism', 'typography', 'biophilic', 'minimalism'];
    for (let i = 0; i < 4; i++) {
      const bId = lowerRightBookIds[i];
      const bookData = BOOK_CATALOG[bId];
      const col = bookData ? bookData.color : '#334155';
      const sBk = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, 0.045, 0.24),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })
      );
      sBk.position.set(shelfW / 4 - 0.05, lowerShelfY + 0.025 + i * 0.048, 0);
      sBk.castShadow = true;
      sBk.userData = { type: 'BOOK_OPEN', bookId: bId, bookData: bookData, instance: this };
      shelfGroup.add(sBk);
      this.interactiveMeshes.push(sBk);
    }
    // Brass Dodecahedron sculpture on top of stack
    const brassSculpture = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.045, 0),
      brassMat
    );
    brassSculpture.position.set(shelfW / 4 - 0.05, lowerShelfY + 0.025 + 4 * 0.048 + 0.045, 0);
    brassSculpture.castShadow = true;
    shelfGroup.add(brassSculpture);

    // Upper-Left Cubby: Curated Books with Brass Bookend
    const upperShelfY = legH + 0.03 + sideH * 0.48 + 0.012;
    const upperLeftBookIds = ['astronomy', 'time', 'architecture', 'botany', 'poetry'];
    for (let i = 0; i < 5; i++) {
      const bId = upperLeftBookIds[i];
      const bookData = BOOK_CATALOG[bId];
      const col = bookData ? bookData.color : '#0369a1';
      const bW = 0.045;
      const bH = 0.24 + (i % 2) * 0.02;
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(bW, bH, 0.20),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
      );
      bk.position.set(-shelfW / 4 - 0.22 + i * 0.06, upperShelfY + bH / 2, 0);
      bk.castShadow = true;
      bk.userData = { type: 'BOOK_OPEN', bookId: bId, bookData: bookData, instance: this };
      shelfGroup.add(bk);
      this.interactiveMeshes.push(bk);
    }
    // Bookend
    const bookend = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.16, 0.18),
      brassMat
    );
    bookend.position.set(-shelfW / 4 - 0.22 + 5 * 0.06, upperShelfY + 0.08, 0);
    shelfGroup.add(bookend);

    // Upper-Right Cubby: Terracotta Decorative Bowl
    const bowlMat = new THREE.MeshStandardMaterial({ color: '#c2410c', roughness: 0.75 });
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.04, 0.05, 20), bowlMat);
    bowl.position.set(shelfW / 4 + 0.08, upperShelfY + 0.025, 0);
    shelfGroup.add(bowl);

    // =========================================================================
    // TOP SHELF SURFACE ACCENTS
    // =========================================================================
    const topY = legH + shelfH + 0.018;

    // 1. Photorealistic Ceramic Flower Vase 3D Model (MakeIt3D 7meht2if)
    modelLoader.load('/models/makeit3d/ceramic_flower_vase_7meht2if.glb', {
      name: 'makeit3d_ceramic_flower_vase',
      position: [-shelfW / 2 + 0.24, topY + 0.172, 0.02],
      rotation: [0, 0.45, 0],
      scale: 0.60,
      castShadow: true,
      receiveShadow: true
    }).then((model) => {
      if (model) {
        shelfGroup.add(model);
        this.shelfFlowerVase = model;
        console.log('[Furniture] Ceramic Flower Vase (MakeIt3D 7meht2if) loaded on bookshelf.');
      }
    });

    // 2. Framed Minimalist Art Print leaning against the wall
    const frameMat = new THREE.MeshStandardMaterial({ color: '#cca03b', metalness: 0.8, roughness: 0.2 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.02), frameMat);
    frame.position.set(0.05, topY + 0.20, -0.06);
    frame.rotation.x = -0.08; // Leaning gently against wall
    frame.castShadow = true;
    shelfGroup.add(frame);

    const artMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.6 });
    const art = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.38), artMat);
    art.position.set(0.05, topY + 0.20, -0.048);
    art.rotation.x = -0.08;
    shelfGroup.add(art);

    // 3. Sleek Ceramic Vase with Warm Accent
    const vaseMat = new THREE.MeshStandardMaterial({ color: '#e0e7ff', roughness: 0.2 });
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.065, 0.22, 20), vaseMat);
    vase.position.set(shelfW / 2 - 0.22, topY + 0.11, 0.02);
    vase.castShadow = true;
    shelfGroup.add(vase);

    // 4. "STORYTELLING" Art Volume on Shelf Top Display
    const topBookData = BOOK_CATALOG['storytelling'];
    const topBook = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.035, 0.30),
      new THREE.MeshStandardMaterial({ color: topBookData?.color || '#422006', roughness: 0.45 })
    );
    topBook.position.set(-0.24, topY + 0.018, 0.02);
    topBook.rotation.y = 0.08;
    topBook.castShadow = true;
    topBook.userData = { type: 'BOOK_OPEN', bookId: 'storytelling', bookData: topBookData, instance: this };
    shelfGroup.add(topBook);
    this.interactiveMeshes.push(topBook);

    this.scene.add(shelfGroup);
    this.rightWallShelf = shelfGroup;
  }

  // =========================================================================
  // GALLERY WALL FRAMES (2 Art Frames on each of the 4 Walls = 8 Frames)
  // =========================================================================
  buildWallFrames() {
    const frameConfigs = [
      // 1. Back Wall (Z = -3.38): 2 Frames
      { pos: [-0.85, 2.18, -3.38], rotY: 0, w: 0.44, h: 0.58, theme: 0, frameCol: '#cca03b', title: 'Bauhaus Geometrie' },
      { pos: [2.55, 2.18, -3.38], rotY: 0, w: 0.44, h: 0.58, theme: 1, frameCol: '#422006', title: 'Folium Botanica' },

      // 2. Right Wall (X = +3.38): 2 Frames
      { pos: [3.38, 2.05, -1.85], rotY: -Math.PI / 2, w: 0.46, h: 0.62, theme: 2, frameCol: '#18181b', title: 'Fuji Sunrise' },
      { pos: [3.38, 2.05, 2.75], rotY: -Math.PI / 2, w: 0.46, h: 0.62, theme: 3, frameCol: '#cca03b', title: 'Architectural Forms' },

      // 3. Left Wall (X = -3.38): Wall Frame
      { pos: [-3.38, 2.05, 0.65], rotY: Math.PI / 2, w: 0.46, h: 0.62, theme: 5, frameCol: '#5c3a21', title: 'Desert Solitude' },

      // 4. Front Wall (Z = +3.38): 2 Frames
      { pos: [-1.85, 2.05, 3.38], rotY: Math.PI, w: 0.44, h: 0.58, theme: 6, frameCol: '#18181b', title: 'Stay Curious' },
      { pos: [1.85, 2.05, 3.38], rotY: Math.PI, w: 0.44, h: 0.58, theme: 7, frameCol: '#cca03b', title: 'Coastal Mist' }
    ];

    frameConfigs.forEach(cfg => {
      const frameGroup = new THREE.Group();
      frameGroup.position.set(...cfg.pos);
      frameGroup.rotation.y = cfg.rotY;

      const frameMat = new THREE.MeshStandardMaterial({
        color: cfg.frameCol,
        metalness: cfg.frameCol === '#cca03b' ? 0.85 : 0.15,
        roughness: cfg.frameCol === '#cca03b' ? 0.25 : 0.45
      });
      const matboardMat = new THREE.MeshStandardMaterial({
        color: '#fdfbf7', // Fine linen white matboard
        roughness: 0.95
      });
      const artMat = new THREE.MeshStandardMaterial({
        map: TextureFactory.createArtworkTexture(cfg.theme),
        roughness: 0.35,
        metalness: 0.05
      });
      const glassMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.18,
        roughness: 0.05
      });

      const fw = cfg.w;
      const fh = cfg.h;
      const fd = 0.024;
      const border = 0.032;

      // 1. Outer Beveled Moulding Box Frame
      const frameBacking = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.008), frameMat);
      frameBacking.position.z = 0.004;
      frameBacking.castShadow = true;
      frameGroup.add(frameBacking);

      // Top, Bottom, Left, Right frame mouldings
      const topMoulding = new THREE.Mesh(new THREE.BoxGeometry(fw, border, fd), frameMat);
      topMoulding.position.set(0, fh / 2 - border / 2, fd / 2);
      frameGroup.add(topMoulding);

      const bottomMoulding = new THREE.Mesh(new THREE.BoxGeometry(fw, border, fd), frameMat);
      bottomMoulding.position.set(0, -fh / 2 + border / 2, fd / 2);
      frameGroup.add(bottomMoulding);

      const leftMoulding = new THREE.Mesh(new THREE.BoxGeometry(border, fh - border * 2, fd), frameMat);
      leftMoulding.position.set(-fw / 2 + border / 2, 0, fd / 2);
      frameGroup.add(leftMoulding);

      const rightMoulding = new THREE.Mesh(new THREE.BoxGeometry(border, fh - border * 2, fd), frameMat);
      rightMoulding.position.set(fw / 2 - border / 2, 0, fd / 2);
      frameGroup.add(rightMoulding);

      // 2. Passe-Partout Matboard
      const matboard = new THREE.Mesh(new THREE.PlaneGeometry(fw - border * 2, fh - border * 2), matboardMat);
      matboard.position.z = 0.012;
      frameGroup.add(matboard);

      // 3. Fine Art Print Canvas
      const artW = (fw - border * 2) * 0.78;
      const artH = (fh - border * 2) * 0.78;
      const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(artW, artH), artMat);
      artMesh.position.z = 0.014;
      frameGroup.add(artMesh);

      // 4. Museum Glazing Glass
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(fw - border * 2, fh - border * 2), glassMat);
      glass.position.z = 0.018;
      frameGroup.add(glass);

      // 5. Interactive Raycast Click Target
      const clickTarget = new THREE.Mesh(
        new THREE.BoxGeometry(fw + 0.04, fh + 0.04, fd + 0.04),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      clickTarget.position.z = fd / 2;
      clickTarget.userData = { type: 'ART_FRAME', title: cfg.title, instance: this };
      frameGroup.add(clickTarget);
      this.interactiveMeshes.push(clickTarget);

      this.scene.add(frameGroup);
    });
  }

  // =========================================================================
  // CLOTHES CUPBOARD / WARDROBE (On Right Wall near the Bookshelf)
  // =========================================================================
  buildClothesCupboard() {
    const cbGroup = new THREE.Group();
    // Positioned on the right wall near the bookshelf console (x: 3.12, y: 0, z: 1.65)
    cbGroup.position.set(3.12, 0, 1.65);
    cbGroup.rotation.y = -Math.PI / 2; // Facing into the room (-X)

    this.isCupboardOpen = false;
    this.cupboardTargetAngle = 0;
    this.cupboardCurrentAngle = 0;

    const woodNormal = TextureFactory.createWoodNormalMap();
    const fabricNormal = TextureFactory.createFabricNormalMap();

    const woodMat = new THREE.MeshStandardMaterial({
      color: '#4c2e17', // Rich warm walnut
      roughness: 0.38,
      metalness: 0.08,
      normalMap: woodNormal,
      normalScale: new THREE.Vector2(0.35, 0.35)
    });
    const interiorMat = new THREE.MeshStandardMaterial({
      color: '#f5efe6', // Warm light birch interior
      roughness: 0.65,
      normalMap: woodNormal,
      normalScale: new THREE.Vector2(0.2, 0.2)
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#d4af37',
      metalness: 0.92,
      roughness: 0.18
    });

    const w = 1.08;
    const h = 2.08;
    const d = 0.54;
    const legH = 0.10;
    const innerW = w - 0.05;
    const innerH = h - legH - 0.05;
    const innerD = d - 0.04;

    // 1. Four Tapered Solid Wood Peg Feet with Brass Caps
    [
      [-w / 2 + 0.08, -d / 2 + 0.08],
      [w / 2 - 0.08, -d / 2 + 0.08],
      [-w / 2 + 0.08, d / 2 - 0.08],
      [w / 2 - 0.08, d / 2 - 0.08]
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.034, legH, 16), woodMat);
      leg.position.set(lx, legH / 2, lz);
      leg.castShadow = true;
      cbGroup.add(leg);

      const brassCap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.03, 16), brassMat);
      brassCap.position.set(lx, 0.015, lz);
      cbGroup.add(brassCap);
    });

    // 2. Main Outer Carcass Box Frame with Crown Molding
    // Bottom Plate
    const bottomPlate = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), woodMat);
    bottomPlate.position.set(0, legH + 0.015, 0);
    bottomPlate.castShadow = true;
    cbGroup.add(bottomPlate);

    // Top Crown Plate with Beveled Eaves
    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.038, d + 0.03), woodMat);
    topPlate.position.set(0, h - 0.019, 0);
    topPlate.castShadow = true;
    cbGroup.add(topPlate);

    // Left Side Outer Panel
    const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(0.025, h - legH - 0.03, d), woodMat);
    leftPanel.position.set(-w / 2 + 0.0125, legH + (h - legH) / 2, 0);
    leftPanel.castShadow = true;
    cbGroup.add(leftPanel);

    // Right Side Outer Panel
    const rightPanel = new THREE.Mesh(new THREE.BoxGeometry(0.025, h - legH - 0.03, d), woodMat);
    rightPanel.position.set(w / 2 - 0.0125, legH + (h - legH) / 2, 0);
    rightPanel.castShadow = true;
    cbGroup.add(rightPanel);

    // Interior Back Lining Panel
    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(innerW, innerH, 0.015), interiorMat);
    backPanel.position.set(0, legH + innerH / 2 + 0.015, -d / 2 + 0.015);
    backPanel.receiveShadow = true;
    cbGroup.add(backPanel);

    // Middle Horizontal Divider Shelf
    const midShelf = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.024, innerD), interiorMat);
    midShelf.position.set(0, legH + 0.68, 0);
    midShelf.receiveShadow = true;
    cbGroup.add(midShelf);

    // Lower Organizer Shelf
    const lowShelf = new THREE.Mesh(new THREE.BoxGeometry(innerW, 0.022, innerD), interiorMat);
    lowShelf.position.set(0, legH + 0.36, 0);
    lowShelf.receiveShadow = true;
    cbGroup.add(lowShelf);

    // 3. Upper Hanging Compartment Clothes Arrangement
    // Polished Brass Clothes Rail with Stanchions
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, innerW, 16), brassMat);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, h - 0.16, 0);
    cbGroup.add(rail);

    // High-Detail Sculpted Garments Data
    const clothesList = [
      {
        x: -0.36,
        type: 'trench',
        color: '#c8ad8d',
        title: 'Camel Trench Coat',
        build: (grp) => {
          const mat = new THREE.MeshStandardMaterial({ color: '#c8ad8d', roughness: 0.85, normalMap: fabricNormal });
          // Main Body with Flared Hem
          const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.72, 16), mat);
          body.position.y = -0.38;
          body.scale.set(0.75, 1, 0.65);
          body.castShadow = true;
          grp.add(body);

          // Double-Breasted Lapels
          const lapelMat = new THREE.MeshStandardMaterial({ color: '#bfa383', roughness: 0.85, normalMap: fabricNormal });
          const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.02), lapelMat);
          lapelL.position.set(-0.04, -0.16, 0.12);
          lapelL.rotation.z = -0.15;
          grp.add(lapelL);

          const lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.02), lapelMat);
          lapelR.position.set(0.04, -0.16, 0.12);
          lapelR.rotation.z = 0.15;
          grp.add(lapelR);

          // Belt with Brass Buckle
          const belt = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.032, 0.22), new THREE.MeshStandardMaterial({ color: '#a68a6b', roughness: 0.8 }));
          belt.position.set(0, -0.36, 0);
          grp.add(belt);

          const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.01), brassMat);
          buckle.position.set(0, -0.36, 0.115);
          grp.add(buckle);
        }
      },
      {
        x: -0.21,
        type: 'knit',
        color: '#9a3412',
        title: 'Cable-Knit Sweater',
        build: (grp) => {
          const knitMat = new THREE.MeshStandardMaterial({
            map: TextureFactory.createKnitSweaterTexture('#9a3412'),
            normalMap: fabricNormal,
            normalScale: new THREE.Vector2(0.6, 0.6),
            roughness: 0.88
          });
          const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.14, 0.56, 16), knitMat);
          body.position.y = -0.30;
          body.scale.set(0.78, 1, 0.70);
          body.castShadow = true;
          grp.add(body);

          // Ribbed Crewneck Collar
          const collar = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 8, 16), knitMat);
          collar.rotation.x = Math.PI / 2;
          collar.position.set(0, -0.04, 0);
          grp.add(collar);

          // Sleeves
          [-0.14, 0.14].forEach((sx, sidx) => {
            const slv = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.48, 12), knitMat);
            slv.position.set(sx, -0.30, 0);
            slv.rotation.z = (sidx === 0 ? 0.18 : -0.18);
            slv.castShadow = true;
            grp.add(slv);
          });
        }
      },
      {
        x: -0.07,
        type: 'shirt',
        color: '#fef3c7',
        title: 'Crisp Linen Shirt',
        build: (grp) => {
          const shirtMat = new THREE.MeshStandardMaterial({
            color: '#fef3c7',
            roughness: 0.82,
            normalMap: fabricNormal,
            normalScale: new THREE.Vector2(0.4, 0.4)
          });
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.18), shirtMat);
          body.position.y = -0.28;
          body.castShadow = true;
          grp.add(body);

          // Folded Pointed Collar
          const colMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.75 });
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.12), colMat);
          col.position.set(0, -0.03, 0.02);
          grp.add(col);

          // Button Placket Strip with Tiny Pearl Buttons
          const placket = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.48, 0.01), colMat);
          placket.position.set(0, -0.28, 0.095);
          grp.add(placket);

          const pearlMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, metalness: 0.2 });
          for (let py = -0.10; py >= -0.48; py -= 0.09) {
            const pBtn = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 8), pearlMat);
            pBtn.position.set(0, py, 0.102);
            grp.add(pBtn);
          }
        }
      },
      {
        x: 0.07,
        type: 'cardigan',
        color: '#4d5d53',
        title: 'Sage Wool Cardigan',
        build: (grp) => {
          const cardMat = new THREE.MeshStandardMaterial({
            map: TextureFactory.createKnitSweaterTexture('#4d5d53'),
            normalMap: fabricNormal,
            roughness: 0.85
          });
          const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.14, 0.54, 16), cardMat);
          body.position.y = -0.29;
          body.scale.set(0.78, 1, 0.70);
          body.castShadow = true;
          grp.add(body);

          // V-Neck Cutout / Inner Shirt Visibility
          const innerShirt = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.20), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.8 }));
          innerShirt.position.set(0, -0.15, 0.105);
          grp.add(innerShirt);
        }
      },
      {
        x: 0.21,
        type: 'denim',
        color: '#1e3a8a',
        title: 'Indigo Denim Overshirt',
        build: (grp) => {
          const denimMat = new THREE.MeshStandardMaterial({
            map: TextureFactory.createDenimFabricTexture('#1e3a8a'),
            normalMap: fabricNormal,
            roughness: 0.82
          });
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.56, 0.20), denimMat);
          body.position.y = -0.30;
          body.castShadow = true;
          grp.add(body);

          // Dual Flap Chest Pockets
          [-0.065, 0.065].forEach(px => {
            const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.065, 0.012), denimMat);
            pocket.position.set(px, -0.18, 0.105);
            grp.add(pocket);

            const pFlap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.014), denimMat);
            pFlap.position.set(px, -0.145, 0.106);
            grp.add(pFlap);
          });
        }
      },
      {
        x: 0.36,
        type: 'blazer',
        color: '#1e293b',
        title: 'Charcoal Tailored Blazer',
        build: (grp) => {
          const blazerMat = new THREE.MeshStandardMaterial({
            color: '#1e293b',
            normalMap: fabricNormal,
            roughness: 0.75
          });
          const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.70, 16), blazerMat);
          body.position.y = -0.37;
          body.scale.set(0.78, 1, 0.68);
          body.castShadow = true;
          grp.add(body);

          // Notched Lapels
          const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.30, 0.02), blazerMat);
          lapelL.position.set(-0.045, -0.18, 0.12);
          lapelL.rotation.z = -0.18;
          grp.add(lapelL);

          const lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.30, 0.02), blazerMat);
          lapelR.position.set(0.045, -0.18, 0.12);
          lapelR.rotation.z = 0.18;
          grp.add(lapelR);
        }
      }
    ];

    // Wishbone Curved Wooden Hanger Generator
    const hangerMat = new THREE.MeshStandardMaterial({
      color: '#6e4423',
      roughness: 0.45,
      normalMap: woodNormal
    });

    clothesList.forEach(c => {
      const hangerGroup = new THREE.Group();
      hangerGroup.position.set(c.x, h - 0.16, 0);

      // Curved Wishbone Hanger Arms
      const hangerLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.20, 12), hangerMat);
      hangerLeft.position.set(-0.085, -0.04, 0);
      hangerLeft.rotation.z = Math.PI / 2 + 0.32;
      hangerLeft.castShadow = true;
      hangerGroup.add(hangerLeft);

      const hangerRight = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.009, 0.20, 12), hangerMat);
      hangerRight.position.set(0.085, -0.04, 0);
      hangerRight.rotation.z = Math.PI / 2 - 0.32;
      hangerRight.castShadow = true;
      hangerGroup.add(hangerRight);

      // Brass Swivel Neck & Hook
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.045, 8), brassMat);
      neck.position.y = -0.015;
      hangerGroup.add(neck);

      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.003, 8, 16, Math.PI * 1.3), brassMat);
      hook.position.set(0, 0.015, 0);
      hook.rotation.z = -Math.PI / 4;
      hangerGroup.add(hook);

      // Build Garment
      c.build(hangerGroup);

      cbGroup.add(hangerGroup);
    });

    // 4. Lower Shelving Organizer Arrangements
    // A. Middle Shelf: Folded Stacks & Linen Storage Box
    // Folded Denim Stack (with curved front crease & twill texture)
    const denimMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createDenimFabricTexture('#1e3a8a'),
      normalMap: fabricNormal,
      roughness: 0.8
    });
    for (let j = 0; j < 3; j++) {
      const foldedJeans = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.038, 0.32), denimMat);
      foldedJeans.position.set(-0.28, legH + 0.68 + 0.02 + j * 0.042, 0.02);
      foldedJeans.castShadow = true;
      cbGroup.add(foldedJeans);
    }

    // Folded Cream Knitted Sweaters Stack
    const creamKnitMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createKnitSweaterTexture('#fef3c7'),
      normalMap: fabricNormal,
      roughness: 0.88
    });
    for (let k = 0; k < 3; k++) {
      const foldedKnit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.042, 0.32), creamKnitMat);
      foldedKnit.position.set(-0.02, legH + 0.68 + 0.022 + k * 0.046, 0.02);
      foldedKnit.castShadow = true;
      cbGroup.add(foldedKnit);
    }

    // Linen Storage Organizer Bin with Brass Label Frame
    const binMat = new THREE.MeshStandardMaterial({ color: '#e5dec9', roughness: 0.88, normalMap: fabricNormal });
    const storageBin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.34), binMat);
    storageBin.position.set(0.28, legH + 0.68 + 0.095, 0.02);
    storageBin.castShadow = true;
    cbGroup.add(storageBin);

    const binHandle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.006), brassMat);
    binHandle.position.set(0.28, legH + 0.68 + 0.11, 0.194);
    cbGroup.add(binHandle);

    // B. Lower Shelf: Folded Shirts & Dark Storage Bin
    const sageFoldMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createKnitSweaterTexture('#4d5d53'),
      normalMap: fabricNormal,
      roughness: 0.85
    });
    for (let s = 0; s < 3; s++) {
      const foldedSage = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.036, 0.32), sageFoldMat);
      foldedSage.position.set(-0.28, legH + 0.36 + 0.02 + s * 0.04, 0.02);
      foldedSage.castShadow = true;
      cbGroup.add(foldedSage);
    }

    // Dark Storage Bin
    const darkBinMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85, normalMap: fabricNormal });
    const darkBin = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.18, 0.34), darkBinMat);
    darkBin.position.set(0.14, legH + 0.36 + 0.095, 0.02);
    darkBin.castShadow = true;
    cbGroup.add(darkBin);

    // C. Bottom Pull-Out Drawers with Recessed Bevels
    [-innerW / 4 - 0.005, innerW / 4 + 0.005].forEach(dx => {
      const drawerFront = new THREE.Mesh(new THREE.BoxGeometry(innerW / 2 - 0.015, 0.22, 0.02), woodMat);
      drawerFront.position.set(dx, legH + 0.12, innerD / 2 - 0.01);
      drawerFront.castShadow = true;
      cbGroup.add(drawerFront);

      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 16), brassMat);
      knob.position.set(dx, legH + 0.12, innerD / 2 + 0.006);
      cbGroup.add(knob);
    });

    // 5. Automatic Interior Warm LED Spotlight
    this.cupboardInteriorLight = new THREE.PointLight(0xffedd5, 0, 2.2, 1.8);
    this.cupboardInteriorLight.position.set(0, h - 0.12, 0.08);
    cbGroup.add(this.cupboardInteriorLight);

    // 6. Dual Swinging Hinged Doors with Shaker-Style Recessed Panels
    const doorW = w / 2 - 0.006;
    const doorH = h - legH - 0.035;
    const doorThick = 0.022;

    // Helper to build Shaker Recessed Panel Door
    const createShakerDoor = (isLeft) => {
      const doorGrp = new THREE.Group();

      // Outer Stile & Rail Frame
      const outerDoor = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, doorThick), woodMat);
      outerDoor.position.set(isLeft ? doorW / 2 : -doorW / 2, 0, 0);
      outerDoor.castShadow = true;
      doorGrp.add(outerDoor);

      // Recessed Center Panel (PBR Wood)
      const centerPanel = new THREE.Mesh(
        new THREE.BoxGeometry(doorW - 0.08, doorH - 0.12, 0.008),
        new THREE.MeshStandardMaterial({
          color: '#3d220f',
          roughness: 0.45,
          normalMap: woodNormal,
          normalScale: new THREE.Vector2(0.25, 0.25)
        })
      );
      centerPanel.position.set(isLeft ? doorW / 2 : -doorW / 2, 0, doorThick / 2 - 0.002);
      doorGrp.add(centerPanel);

      // Architectural Brushed Brass Long Pull Bar Handle with Stand-off Mounts
      const handleX = isLeft ? (doorW - 0.035) : (-doorW + 0.035);
      const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.38, 12), brassMat);
      handleBar.position.set(handleX, 0, doorThick / 2 + 0.028);
      handleBar.castShadow = true;
      doorGrp.add(handleBar);

      // Standoff mounts
      [-0.14, 0.14].forEach(my => {
        const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.028, 8), brassMat);
        mount.rotation.x = Math.PI / 2;
        mount.position.set(handleX, my, doorThick / 2 + 0.014);
        doorGrp.add(mount);
      });

      return doorGrp;
    };

    // Left Door Assembly (Hinged at left edge x = -w/2 + 0.012)
    this.cupboardLeftDoorPivot = new THREE.Group();
    this.cupboardLeftDoorPivot.position.set(-w / 2 + 0.012, legH + doorH / 2 + 0.015, d / 2 + 0.002);
    this.cupboardLeftDoorPivot.add(createShakerDoor(true));
    cbGroup.add(this.cupboardLeftDoorPivot);

    // Right Door Assembly (Hinged at right edge x = w/2 - 0.012)
    this.cupboardRightDoorPivot = new THREE.Group();
    this.cupboardRightDoorPivot.position.set(w / 2 - 0.012, legH + doorH / 2 + 0.015, d / 2 + 0.002);
    this.cupboardRightDoorPivot.add(createShakerDoor(false));
    cbGroup.add(this.cupboardRightDoorPivot);

    // 7. Interactive Raycast Click Target
    const cbClickTarget = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.08, h + 0.08, d + 0.12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    cbClickTarget.position.set(0, h / 2, d / 2);
    cbClickTarget.userData = { type: 'CUPBOARD_DOOR', instance: this };
    cbGroup.add(cbClickTarget);
    this.interactiveMeshes.push(cbClickTarget);

    this.scene.add(cbGroup);
    this.clothesCupboard = cbGroup;
  }

  toggleCupboard() {
    this.isCupboardOpen = !this.isCupboardOpen;
    this.cupboardTargetAngle = this.isCupboardOpen ? Math.PI * 0.65 : 0;
    if (this.cupboardInteriorLight) {
      this.cupboardInteriorLight.intensity = this.isCupboardOpen ? 1.6 : 0.0;
    }
    soundManager.playCupboardDoor(this.isCupboardOpen);
  }

  toggleDrawer() {
    this.isDrawerOpen = !this.isDrawerOpen;
    this.drawerTargetZ = this.isDrawerOpen ? 0.35 : 0.0;
    soundManager.playDrawerSlide(this.isDrawerOpen);
  }

  updateClockHands() {
    if (!this.clockHourPivot || !this.clockMinutePivot || !this.clockSecondPivot) return;
    const now = new Date();
    const sec = now.getSeconds() + now.getMilliseconds() / 1000;
    const min = now.getMinutes() + sec / 60;
    const hr = (now.getHours() % 12) + min / 60;

    this.clockSecondPivot.rotation.z = -sec * (Math.PI / 30);
    this.clockMinutePivot.rotation.z = -min * (Math.PI / 30);
    this.clockHourPivot.rotation.z = -hr * (Math.PI / 6);
  }

  update(delta, elapsedTime) {
    // 0. Smooth Ergonomic Office/Gaming Chair Swivel Rotation
    if (this.chairSwivelGroup) {
      this.chairCurrentAngle = THREE.MathUtils.damp(this.chairCurrentAngle || 0, this.chairTargetAngle || 0, 3.5, delta);
      this.chairSwivelGroup.rotation.y = this.chairCurrentAngle;
    }

    // 1. Smooth Nightstand Pull-Out Drawer animation
    if (this.nightstandDrawerGroup) {
      this.drawerCurrentZ = THREE.MathUtils.damp(this.drawerCurrentZ, this.drawerTargetZ, 8.0, delta);
      this.nightstandDrawerGroup.position.z = this.drawerCurrentZ;
    }

    // 2. Smooth Clothes Cupboard Dual Door animation (Swinging OUTWARDS into the room)
    if (this.cupboardLeftDoorPivot && this.cupboardRightDoorPivot) {
      this.cupboardCurrentAngle = THREE.MathUtils.damp(this.cupboardCurrentAngle || 0, this.cupboardTargetAngle || 0, 5.0, delta);
      this.cupboardLeftDoorPivot.rotation.y = -this.cupboardCurrentAngle;
      this.cupboardRightDoorPivot.rotation.y = this.cupboardCurrentAngle;
    }

    // 3. Wall Clock Real-Time Hands Update
    this.updateClockHands();
  }

  // =========================================================================
  // FENDER TELECASTER ELECTRIC GUITAR (MakeIt3D Model: Psg5EVnYTIa0)
  // =========================================================================
  buildWallGuitar() {
    const guitarGroup = new THREE.Group();
    // Mounted on right wall directly above bookshelf (x ≈ 3.34, y ≈ 1.95, z ≈ -0.35)
    guitarGroup.position.set(3.34, 1.95, -0.35);
    guitarGroup.rotation.y = -Math.PI / 2; // Facing into room from right wall
    guitarGroup.rotation.z = -0.12; // Natural stylish display tilt

    const woodMat = new THREE.MeshStandardMaterial({ color: '#3f2314', roughness: 0.5 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.85, roughness: 0.3 });

    // 1. Acoustic Wall Mount Bracket & Cradle Fork
    const wallPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.02, 16), woodMat);
    wallPlate.position.set(0, 0.38, -0.06);
    wallPlate.rotation.x = Math.PI / 2;
    guitarGroup.add(wallPlate);

    const mountArm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 12), darkMetalMat);
    mountArm.position.set(0, 0.38, -0.02);
    mountArm.rotation.x = Math.PI / 2;
    guitarGroup.add(mountArm);

    const cradleFork = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 8, 16, Math.PI), darkMetalMat);
    cradleFork.position.set(0, 0.38, 0.02);
    cradleFork.rotation.x = Math.PI / 2;
    cradleFork.rotation.z = Math.PI;
    guitarGroup.add(cradleFork);

    // 2. Load Photorealistic Fender Telecaster Electric Guitar (.GLB)
    this.guitarPivot = new THREE.Group();
    this.guitarPivot.position.set(0, 0, 0);

    modelLoader.load('/models/makeit3d/fender_telecaster_Psg5EVnYTIa0.glb', {
      name: 'makeit3d_fender_telecaster',
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: 0.52,
      castShadow: true,
      receiveShadow: true
    }).then((model) => {
      if (model) {
        this.guitarPivot.add(model);
        this.guitarModel = model;
        console.log('[Furniture] Fender Telecaster Electric Guitar (MakeIt3D Psg5EVnYTIa0) loaded above bookshelf.');
      }
    });

    guitarGroup.add(this.guitarPivot);

    // 3. Interactive Click Target for Strumming
    const guitarClickTarget = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 1.05, 0.16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    guitarClickTarget.position.set(0, 0, 0);
    guitarClickTarget.userData = { type: 'GUITAR_STRUM', instance: this };
    guitarGroup.add(guitarClickTarget);
    this.interactiveMeshes.push(guitarClickTarget);

    this.scene.add(guitarGroup);
    this.guitarGroup = guitarGroup;
  }

  strumGuitar() {
    soundManager.playGuitarStrum();
    if (this.guitarPivot) {
      this.guitarPivot.rotation.z = 0.08;
      setTimeout(() => {
        if (this.guitarPivot) this.guitarPivot.rotation.z = -0.04;
        setTimeout(() => {
          if (this.guitarPivot) this.guitarPivot.rotation.z = 0;
        }, 120);
      }, 100);
    }
  }
}
