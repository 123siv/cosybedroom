import * as THREE from 'three';
import { TextureFactory } from './textures.js';
import { soundManager } from './audio.js';

/**
 * Room Environment Builder
 * Constructs the room shell with unified warm plaster walls, dark hardwood floor,
 * circular braided jute rug, window with sheer curtains, baseboards, and realistic swinging door.
 */
export class RoomEnvironment {
  constructor(scene) {
    this.scene = scene;
    this.interactiveMeshes = [];
    this.width = 6.8;
    this.depth = 6.8;
    this.height = 3.5;

    this.buildRoomShell();
    this.buildWindowAndCurtains();
  }

  buildRoomShell() {
    // 1. Dark Hardwood Oak Floor
    const floorGeom = new THREE.PlaneGeometry(this.width, this.depth);
    const floorMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createHardwoodFloorTexture(),
      roughness: 0.35,
      metalness: 0.08
    });
    const floor = new THREE.Mesh(floorGeom, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // 2. Circular Braided Jute Rope Rug (Foreground / Center)
    const rugGeom = new THREE.CircleGeometry(1.48, 64);
    const rugMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createBraidedJuteRugTexture(),
      roughness: 0.88,
      metalness: 0.02
    });
    const rug = new THREE.Mesh(rugGeom, rugMat);
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(-0.2, 0.006, 0.75); // Positioned in the foreground
    rug.receiveShadow = true;
    this.scene.add(rug);
    this.rugPosition = rug.position;

    // 3. Architectural Tray Ceiling & Ambient Cove Lighting System
    const ceilingGeom = new THREE.PlaneGeometry(this.width, this.depth);
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      roughness: 0.95
    });
    const ceiling = new THREE.Mesh(ceilingGeom, ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = this.height;
    this.scene.add(ceiling);

    this.buildTrayCeilingAndCoveLight();

    // 4. Warm Plaster Walls (Unified identical texture and color for ALL walls)
    const wallMat = new THREE.MeshStandardMaterial({
      color: '#ece8de',
      roughness: 0.88,
      metalness: 0.02
    });

    // Back Wall (Z = -depth/2 = -3.4)
    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(this.width, this.height),
      wallMat
    );
    backWall.position.set(0, this.height / 2, -this.depth / 2);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    // Left Wall (X = -width/2 = -3.4)
    const leftWall = new THREE.Mesh(
      new THREE.PlaneGeometry(this.depth, this.height),
      wallMat
    );
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-this.width / 2, this.height / 2, 0);
    leftWall.receiveShadow = true;
    this.scene.add(leftWall);

    // Right Wall (X = +width/2 = +3.4)
    const rightWall = new THREE.Mesh(
      new THREE.PlaneGeometry(this.depth, this.height),
      wallMat
    );
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(this.width / 2, this.height / 2, 0);
    rightWall.receiveShadow = true;
    this.scene.add(rightWall);

    // 5. Classic White Baseboard Trims
    const baseboardMat = new THREE.MeshStandardMaterial({
      color: '#f1f5f9',
      roughness: 0.4
    });
    const addBaseboard = (w, d, x, z, ry = 0) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), baseboardMat);
      b.position.set(x, 0.07, z);
      b.rotation.y = ry;
      this.scene.add(b);
    };
    addBaseboard(this.width, 0.03, 0, -this.depth / 2 + 0.015);
    addBaseboard(this.depth, 0.03, -this.width / 2 + 0.015, 0, Math.PI / 2);
    addBaseboard(this.depth, 0.03, this.width / 2 - 0.015, 0, Math.PI / 2);
  }

  buildWindowAndCurtains() {
    const windowGroup = new THREE.Group();
    // Window situated on left wall beside the bed (matching reference image)
    windowGroup.position.set(-this.width / 2 + 0.04, 1.95, -1.35);
    windowGroup.rotation.y = Math.PI / 2;

    this.isWindowOpen = false;
    this.windowTargetOpen = 0.0;
    this.windowCurrentOpen = 0.0;

    const frameWoodMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.35
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#cca03b',
      metalness: 0.88,
      roughness: 0.22
    });

    const winW = 1.65;
    const winH = 2.10;
    const sashW = winW / 2 - 0.04;
    const sashH = winH - 0.08;

    // 1. Outer Wall Frame & Sill
    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.08), frameWoodMat);
    outerFrame.position.z = -0.01;
    windowGroup.add(outerFrame);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.14, 0.065, 0.16), frameWoodMat);
    sill.position.set(0, -winH / 2 + 0.03, 0.06);
    sill.castShadow = true;
    windowGroup.add(sill);

    // 2. Real-Time Dynamic Sky Backdrop Plane & 3D Celestial Objects (Moon / Stars / Sun)
    const currentHour = new Date().getHours();
    const isNight = currentHour < 6 || currentHour >= 19;

    this.skyBackdropMat = new THREE.MeshBasicMaterial({
      map: TextureFactory.createSkyBackdropTexture(currentHour),
      side: THREE.DoubleSide
    });
    const skyBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(winW + 0.20, winH + 0.10), this.skyBackdropMat);
    skyBackdrop.position.set(0, 0, -0.06);
    skyBackdrop.renderOrder = 1;
    windowGroup.add(skyBackdrop);

    // --- 3D Glowing Moon (for Nighttime) ---
    this.moonGroup = new THREE.Group();
    this.moonGroup.position.set(0.28, 0.38, -0.04);

    const moonSphereMat = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      emissive: new THREE.Color(0xf1f5f9),
      emissiveIntensity: 1.8,
      roughness: 0.3
    });
    const moonSphere = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 24), moonSphereMat);
    this.moonGroup.add(moonSphere);

    // Moon craters
    const craterMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.8 });
    [ [-0.05, -0.03, 0.15, 0.035], [0.06, 0.05, 0.14, 0.042], [0.02, -0.06, 0.145, 0.025] ].forEach(([cx, cy, cz, cr]) => {
      const crater = new THREE.Mesh(new THREE.SphereGeometry(cr, 12, 12), craterMat);
      crater.position.set(cx, cy, cz);
      this.moonGroup.add(crater);
    });

    // Radiant Moon Aura Corona Ring
    const moonAuraMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide
    });
    const moonAura = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.38, 32), moonAuraMat);
    moonAura.position.z = -0.005;
    this.moonGroup.add(moonAura);
    windowGroup.add(this.moonGroup);

    // --- 3D Glowing Sun (for Daytime) ---
    this.sunGroup = new THREE.Group();
    this.sunGroup.position.set(0.28, 0.38, -0.04);

    const sunSphereMat = new THREE.MeshStandardMaterial({
      color: '#fffbeb',
      emissive: new THREE.Color(0xfde047),
      emissiveIntensity: 2.4,
      roughness: 0.1
    });
    const sunSphere = new THREE.Mesh(new THREE.SphereGeometry(0.20, 24, 24), sunSphereMat);
    this.sunGroup.add(sunSphere);

    // Radiant Sun Flare Corona Ring
    const sunAuraMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide
    });
    const sunAura = new THREE.Mesh(new THREE.RingGeometry(0.20, 0.52, 32), sunAuraMat);
    sunAura.position.z = -0.005;
    this.sunGroup.add(sunAura);
    windowGroup.add(this.sunGroup);

    // Initial visibility according to current hour
    this.moonGroup.visible = isNight;
    this.sunGroup.visible = !isNight;

    // 3. Dual Hinged Casement Window Sashes (Left & Right)
    const glassMat = new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.45
    });

    const createSash = (isLeft) => {
      const sashGroup = new THREE.Group();
      const pivotX = isLeft ? -winW / 2 + 0.04 : winW / 2 - 0.04;
      sashGroup.position.set(pivotX, 0, 0.01);

      const offsetCenterX = isLeft ? sashW / 2 : -sashW / 2;

      // Outer wooden sash frame
      const sashBorder = 0.04;
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(sashW, sashBorder, 0.032), frameWoodMat);
      topBar.position.set(offsetCenterX, sashH / 2 - sashBorder / 2, 0);
      sashGroup.add(topBar);

      const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(sashW, sashBorder, 0.032), frameWoodMat);
      bottomBar.position.set(offsetCenterX, -sashH / 2 + sashBorder / 2, 0);
      sashGroup.add(bottomBar);

      const outerStile = new THREE.Mesh(new THREE.BoxGeometry(sashBorder, sashH, 0.032), frameWoodMat);
      outerStile.position.set(isLeft ? sashBorder / 2 : -sashBorder / 2, 0, 0);
      sashGroup.add(outerStile);

      const innerStile = new THREE.Mesh(new THREE.BoxGeometry(sashBorder, sashH, 0.032), frameWoodMat);
      innerStile.position.set(isLeft ? sashW - sashBorder / 2 : -sashW + sashBorder / 2, 0, 0);
      sashGroup.add(innerStile);

      // Mullion Crossbars
      const midH = new THREE.Mesh(new THREE.BoxGeometry(sashW - sashBorder * 2, 0.024, 0.02), frameWoodMat);
      midH.position.set(offsetCenterX, 0, 0);
      sashGroup.add(midH);

      const midV = new THREE.Mesh(new THREE.BoxGeometry(0.024, sashH - sashBorder * 2, 0.02), frameWoodMat);
      midV.position.set(offsetCenterX, 0, 0);
      sashGroup.add(midV);

      // Glass Pane
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(sashW - sashBorder * 2, sashH - sashBorder * 2), glassMat);
      glass.position.set(offsetCenterX, 0, 0.002);
      sashGroup.add(glass);

      // Brass Sash Latch Handle
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.06, 0.024), brassMat);
      latch.position.set(isLeft ? sashW - 0.02 : -sashW + 0.02, 0, 0.02);
      sashGroup.add(latch);

      return sashGroup;
    };

    this.windowLeftSash = createSash(true);
    windowGroup.add(this.windowLeftSash);

    this.windowRightSash = createSash(false);
    windowGroup.add(this.windowRightSash);

    // 4. Polished Brass Curtain Rod with Mounting Brackets & Rings
    const rodMat = new THREE.MeshStandardMaterial({ color: '#cca03b', metalness: 0.88, roughness: 0.22 });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, winW + 0.50, 16), rodMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, winH / 2 + 0.14, 0.14);
    windowGroup.add(rod);

    [-winW / 2 - 0.22, winW / 2 + 0.22].forEach(bx => {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 16), rodMat);
      finial.position.set(bx, winH / 2 + 0.14, 0.14);
      windowGroup.add(finial);
    });

    // 5. Sliding Fabric Curtains (Draped Linen with Thickness & Pleats)
    const curtainMat = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      roughness: 0.88,
      side: THREE.DoubleSide
    });

    // Left Curtain Group (Closed state: drawn across left half)
    this.leftCurtainGroup = new THREE.Group();
    this.leftCurtainGroup.position.set(-0.42, 0, 0.14);
    this.leftCurtainGroup.scale.set(1.5, 1, 1);
    const leftCurtainMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, winH + 0.18, 0.05), curtainMat);
    leftCurtainMesh.position.y = 0.02;
    leftCurtainMesh.castShadow = true;
    this.leftCurtainGroup.add(leftCurtainMesh);
    windowGroup.add(this.leftCurtainGroup);

    // Right Curtain Group (Closed state: drawn across right half)
    this.rightCurtainGroup = new THREE.Group();
    this.rightCurtainGroup.position.set(0.42, 0, 0.14);
    this.rightCurtainGroup.scale.set(1.5, 1, 1);
    const rightCurtainMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, winH + 0.18, 0.05), curtainMat);
    rightCurtainMesh.position.y = 0.02;
    rightCurtainMesh.castShadow = true;
    this.rightCurtainGroup.add(rightCurtainMesh);
    windowGroup.add(this.rightCurtainGroup);

    // 6. Interactive Click Target for Window / Curtains
    const clickTarget = new THREE.Mesh(
      new THREE.BoxGeometry(winW + 0.12, winH + 0.22, 0.24),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    clickTarget.position.set(0, 0, 0.08);
    clickTarget.userData = { type: 'WINDOW_TOGGLE', instance: this };
    windowGroup.add(clickTarget);
    this.interactiveMeshes.push(clickTarget);

    this.scene.add(windowGroup);
    this.roomWindow = windowGroup;
  }

  // =========================================================================
  // ARCHITECTURAL TRAY CEILING & AMBIENCE COVE LIGHTING
  // =========================================================================
  buildTrayCeilingAndCoveLight() {
    const trayGroup = new THREE.Group();
    const trayW = 5.2;
    const trayD = 5.2;
    const trayThickness = 0.08;
    const trayY = this.height - trayThickness / 2; // y = 3.46

    const plasterMat = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      roughness: 0.92
    });

    // 1. Central Dropped False Ceiling Board (leaves a 0.80m perimeter recess)
    const trayMesh = new THREE.Mesh(new THREE.BoxGeometry(trayW, trayThickness, trayD), plasterMat);
    trayMesh.position.set(0, trayY, 0);
    trayMesh.receiveShadow = true;
    trayGroup.add(trayMesh);

    // 2. Hidden Perimeter LED Cove Strip Ribbon (Glowing warm amber/peach wash)
    this.coveLedMat = new THREE.MeshStandardMaterial({
      color: '#ffedd5',
      emissive: new THREE.Color(0xffb74d),
      emissiveIntensity: 1.5,
      roughness: 0.2
    });

    // 4 Perimeter Cove Edges
    const stripThick = 0.024;
    const stripH = 0.035;

    // Back & Front cove strips
    [-trayD / 2, trayD / 2].forEach(cz => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(trayW, stripH, stripThick), this.coveLedMat);
      strip.position.set(0, trayY + 0.02, cz);
      trayGroup.add(strip);
    });

    // Left & Right cove strips
    [-trayW / 2, trayW / 2].forEach(cx => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(stripThick, stripH, trayD), this.coveLedMat);
      strip.position.set(cx, trayY + 0.02, 0);
      trayGroup.add(strip);
    });

    // 3. Perimeter Indirect Ambient Light Points (Cove Ambience Fill)
    this.coveLights = [];
    [
      [0, -trayD / 2 + 0.3],
      [0, trayD / 2 - 0.3],
      [-trayW / 2 + 0.3, 0],
      [trayW / 2 - 0.3, 0]
    ].forEach(([lx, lz]) => {
      const pLight = new THREE.PointLight(0xffb74d, 0.95, 4.5, 1.8);
      pLight.position.set(lx, this.height - 0.04, lz);
      trayGroup.add(pLight);
      this.coveLights.push(pLight);
    });

    // 4. Four Flush Recessed Gimbal Downlights (Spotlights in corners)
    this.downlightLedMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: new THREE.Color(0xffedd5),
      emissiveIntensity: 1.6,
      roughness: 0.1
    });
    const bezelMat = new THREE.MeshStandardMaterial({
      color: '#334155', // Sleek dark slate aluminum ring
      metalness: 0.85,
      roughness: 0.25
    });

    [
      [-1.8, -1.8],
      [1.8, -1.8],
      [-1.8, 1.8],
      [1.8, 1.8]
    ].forEach(([dx, dz]) => {
      // Bezel ring
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 12, 24), bezelMat);
      bezel.rotation.x = Math.PI / 2;
      bezel.position.set(dx, trayY - trayThickness / 2 - 0.002, dz);
      trayGroup.add(bezel);

      // Micro LED diffuser lens
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.055, 16), this.downlightLedMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(dx, trayY - trayThickness / 2 - 0.004, dz);
      trayGroup.add(lens);
    });

    this.scene.add(trayGroup);
    this.trayCeilingGroup = trayGroup;
  }

  setCoveLightingMode(mode) {
    if (this.coveLedMat) {
      this.coveLedMat.emissive.setHex(mode.coveCol);
      this.coveLedMat.emissiveIntensity = mode.coveInt;
    }
    if (this.downlightLedMat) {
      this.downlightLedMat.emissive.setHex(mode.coveCol);
      this.downlightLedMat.emissiveIntensity = mode.lightInt > 0 ? 1.6 : 0.05;
    }
    if (this.coveLights) {
      this.coveLights.forEach(cl => {
        cl.color.setHex(mode.coveCol);
        cl.intensity = mode.coveInt * 0.65;
      });
    }
  }

  toggleWindow(sunLight) {
    this.isWindowOpen = !this.isWindowOpen;
    this.windowTargetOpen = this.isWindowOpen ? 1.0 : 0.0;
    soundManager.playCurtainSlide(this.isWindowOpen);

    const currentHour = new Date().getHours();
    const isNight = currentHour < 6 || currentHour >= 19;
    const isSunset = (currentHour >= 17 && currentHour < 19) || (currentHour >= 5 && currentHour < 6);

    // Update real-time sky backdrop texture and celestial bodies
    if (this.skyBackdropMat) {
      this.skyBackdropMat.map = TextureFactory.createSkyBackdropTexture(currentHour);
      this.skyBackdropMat.needsUpdate = true;
    }
    if (this.moonGroup) {
      this.moonGroup.visible = isNight;
    }
    if (this.sunGroup) {
      this.sunGroup.visible = !isNight;
    }

    // Update sunlight / moonlight entering through the window
    if (sunLight) {
      if (this.isWindowOpen) {
        if (isNight) {
          // Moonlight streaming in
          sunLight.color.setHex(0x93c5fd);
          sunLight.intensity = 0.55;
        } else if (isSunset) {
          // Golden hour dusk sun streaming in
          sunLight.color.setHex(0xfb923c);
          sunLight.intensity = 1.6;
        } else {
          // Full daytime sunshine
          sunLight.color.setHex(0xffeed8);
          sunLight.intensity = 2.2;
        }
      } else {
        // Window & Blackout Curtains Closed: NO light passes through!
        sunLight.intensity = 0.0;
      }
    }
  }

  update(delta) {
    if (this.windowLeftSash && this.windowRightSash) {
      this.windowCurrentOpen = THREE.MathUtils.damp(this.windowCurrentOpen, this.windowTargetOpen, 5.0, delta);

      // Window Sashes swing open / closed OUTWARDS into the outside air
      this.windowLeftSash.rotation.y = this.windowCurrentOpen * 1.15;
      this.windowRightSash.rotation.y = -this.windowCurrentOpen * 1.15;

      // Curtains draw open / closed
      if (this.leftCurtainGroup && this.rightCurtainGroup) {
        this.leftCurtainGroup.position.x = THREE.MathUtils.lerp(-0.42, -0.84, this.windowCurrentOpen);
        this.rightCurtainGroup.position.x = THREE.MathUtils.lerp(0.42, 0.84, this.windowCurrentOpen);
        this.leftCurtainGroup.scale.x = THREE.MathUtils.lerp(1.5, 0.45, this.windowCurrentOpen);
        this.rightCurtainGroup.scale.x = THREE.MathUtils.lerp(1.5, 0.45, this.windowCurrentOpen);
      }
    }
  }
}
