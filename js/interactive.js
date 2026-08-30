import * as THREE from 'three';
import { TextureFactory } from './textures.js';
import { soundManager } from './audio.js';
import { modelLoader } from './modelLoader.js';

/**
 * Interactive Objects Module
 * Contains:
 * 1. Open Desk Book ("STORYTELLING") with animated page flips via X/C keys and clicks
 * 2. Retro Wall-Mounted Cage Fan with oscillation & sound
 * 3. Wall Clothes Rack with outfit selector & fabric sway
 */

export const BOOK_CATALOG = {
  'storytelling': {
    title: 'STORYTELLING',
    subtitle: 'A Journey Through Virtual Spaces',
    color: '#422006',
    author: 'Elena Rostova',
    pages: [
      {
        left: { header: 'INTRODUCTION // THE CRAFT OF NARRATIVE', lines: ["In the quiet sanctuary of the room, every object", "carries its own voice. The wooden desk bears the", "subtle marks of late-night ideas, while the warm", "lamp casts light upon sketches of uncharted realms.", "", "\"To tell a story in three dimensions is to give", "the observer not merely words, but an environment", "that breathes with life and invites curiosity.\"", "", "Press [C] to turn forward, or [X] to turn backward.", "Press [O] or click Put Back to return book to shelf."] },
        right: { header: 'STORYTELLING', lines: ["Welcome to the interactive bedroom.", "", "As morning sunlight filters softly through the", "curtains, the room awakens. Across the study desk,", "the computer screen hums with architectural blueprints,", "and the gentle breeze of the wall fan stirs the calm air.", "", "Interact freely with all objects in the room."] }
      },
      {
        left: { header: 'CHAPTER 1 // THE GEOMETRY OF MEMORY', lines: ["Architecture is the art of giving form to time.", "Every corner and beam holds traces of those who", "dwelt within, echoing thoughts and quiet hours.", "", "When we arrange space with care, we invite peace", "to linger in the quiet corners of daily life."] },
        right: { header: 'CHAPTER 2 // LIGHT & SHADOW', lines: ["Light defines the geometry of existence.", "From the subtle falloff of ambient glow to the sharp", "highlights on polished oak, the digital canvas reflects", "the warmth of human craft.", "", "Every volume in this room can be read and explored."] }
      }
    ]
  },
  'architecture': {
    title: 'DEEP ARCHITECTURE',
    subtitle: 'Principles of Organic Timber & Light',
    color: '#1e3a8a',
    author: 'Marcus Vance',
    pages: [
      {
        left: { header: 'PROLOGUE // THE BUILT ENVIRONMENT', lines: ["True architecture is not about imposing shapes upon", "the earth, but listening to the wind, the sun,", "and the rhythm of human footsteps.", "", "A room that feels right does so through proportion,", "organic materiality, and quiet restraint."] },
        right: { header: 'SECTION 1 // TIMBER & STONE', lines: ["Wood remembers the forest from which it grew.", "When fashioned into desks, shelving, and joinery,", "it warms the cool geometry of modern interiors.", "", "Notice how natural grain lines lead the eye onward,", "creating an unbroken sense of grounded calm."] }
      }
    ]
  },
  'botany': {
    title: 'FOREST BOTANY',
    subtitle: 'Flora of Ancient Woodland Realms',
    color: '#14532d',
    author: 'Dr. Clara Thorne',
    pages: [
      {
        left: { header: 'HERBARIUM // CANOPY & ROOTS', lines: ["Deep in the temperate woods, moss blankets fallen", "trunks while ferns unfurl in morning dew.", "", "Living plants purify our atmosphere and steady our", "thoughts, bringing woodland vitality into quiet rooms."] },
        right: { header: 'INDIGENOUS FLORA // MOSSES & FERNS', lines: ["The trailing Ivy and hearty Succulent thrive", "even with simple sunlight and gentle care.", "", "Their verdant green balances the warm timber of", "bookshelves, completing the living bedroom tableau."] }
      }
    ]
  },
  'voyages': {
    title: 'ANCIENT VOYAGES',
    subtitle: 'Navigating Uncharted Seas & Skies',
    color: '#78350f',
    author: 'Capt. Jonathan Grey',
    pages: [
      {
        left: { header: 'LOGBOOK // BEYOND THE HORIZON', lines: ["With only the North Star and a brass astrolabe,", "we charted island archipelagos shrouded in mist.", "", "Every explorer knows that the true discovery", "is the courage to leave familiar shores behind."] },
        right: { header: 'CHARTS & WINDS // TRADE CURRENTS', lines: ["The trade winds carried our galleon swiftly past", "coral reefs into sapphire lagoons where silence", "reigned supreme under infinite constellations."] }
      }
    ]
  },
  'quantum': {
    title: 'QUANTUM UNIVERSE',
    subtitle: 'From Microscopic Particles to Boundless Cosmos',
    color: '#312e81',
    author: 'Prof. Julian Krell',
    pages: [
      {
        left: { header: 'THEORY // THE DUALITY OF LIGHT', lines: ["Is light a particle or a wave? The answer is", "both and neither—a mystery that reminds us how", "vast and wondrous reality remains beyond our sight."] },
        right: { header: 'COSMOS // THE DANCE OF ATOMS', lines: ["Every atom in our bodies was forged in the hearts", "of collapsing stars billions of years ago.", "", "We are the universe contemplating its own beauty."] }
      }
    ]
  },
  'solitude': {
    title: 'DESERT SOLITUDE',
    subtitle: 'Meditations Under Starlit Dunes',
    color: '#7c2d12',
    author: 'Aria Sandford',
    pages: [
      {
        left: { header: 'DAWN // THE RED CANYONS', lines: ["At first light, the sandstone glowed like molten", "ember. The stillness of the desert is not emptiness,", "but a fullness so vast that words fall away."] },
        right: { header: 'DUSK // THE COOL WINDS', lines: ["As night descends, the desert sky ignites with", "millions of diamond stars. Here, one finds the", "peace that bustling cities cannot provide."] }
      }
    ]
  },
  'navigation': {
    title: 'COASTAL PILOT',
    subtitle: 'Harbors, Lighthouses & Tides',
    color: '#0f766e',
    author: 'H. R. Sterling',
    pages: [
      {
        left: { header: 'LIGHTHOUSES // BEACONS IN THE FOG', lines: ["The revolving beacon cuts through thick brine,", "guiding weary sailors home to safe anchorage."] },
        right: { header: 'TIDES // THE LUNAR RHYTHM', lines: ["Twice each day the sea rushes in, washing clean", "the sandy shores and renewing coastal tide pools."] }
      }
    ]
  },
  'modernism': {
    title: 'MODERNIST SPACES',
    subtitle: 'Form Follows Human Feeling',
    color: '#334155',
    author: 'Ludwig Meier',
    pages: [
      {
        left: { header: 'ESSAY // MINIMALIST BALANCE', lines: ["Eliminate the superfluous so that the essential", "may speak with crystalline clarity and grace."] },
        right: { header: 'MATERIALITY // STEEL & WOOD', lines: ["Contrast the sleek industrial precision of steel", "with the rich warmth of aged oak and soft fabrics."] }
      }
    ]
  },
  'typography': {
    title: 'TYPOGRAPHY',
    subtitle: 'The Architecture of Letters',
    color: '#991b1b',
    author: 'Emil Ruder',
    pages: [
      {
        left: { header: 'FONTS // THE SPOKEN SHAPE', lines: ["Type is visible speech. The serif carries tradition,", "while the clean sans-serif speaks of modernity."] },
        right: { header: 'KERNING & RHYTHM // THE GRID', lines: ["The space between letters is as important as", "the ink itself, creating harmony across the page."] }
      }
    ]
  },
  'biophilic': {
    title: 'BIOPHILIC LIVING',
    subtitle: 'Designing with Nature Indoors',
    color: '#065f46',
    author: 'Dr. Oliver Green',
    pages: [
      {
        left: { header: 'HUMAN & NATURE // DEEP CONNECTION', lines: ["We thrive when surrounded by natural daylight,", "living foliage, and organic non-toxic materials."] },
        right: { header: 'INDOOR OASIS // BOTANICAL SPACES', lines: ["Potted succulents and cascading vines breathe life", "into study corners and reading nooks."] }
      }
    ]
  },
  'minimalism': {
    title: 'JAPANESE MINIMALISM',
    subtitle: 'Wabi-Sabi & The Art of Imperfection',
    color: '#d97706',
    author: 'Kenji Takahashi',
    pages: [
      {
        left: { header: 'WABI-SABI // THE BEAUTY OF AGE', lines: ["Nothing lasts, nothing is finished, and nothing is", "perfect. In the crack of glazed pottery lies beauty."] },
        right: { header: 'MA // THE SACRED VOID', lines: ["Embrace empty space in your room and in your day.", "In the silence, true peace is discovered."] }
      }
    ]
  },
  'astronomy': {
    title: 'ASTRONOMY',
    subtitle: 'Wonders of the Night Sky',
    color: '#0369a1',
    author: 'Arthur Pendelton',
    pages: [
      {
        left: { header: 'NEBULAE // STELLAR NURSERIES', lines: ["Glowing gas clouds drift across interstellar space,", "birthing new planetary systems and distant suns."] },
        right: { header: 'GALAXIES // ISLAND UNIVERSES', lines: ["Billions of spiral galaxies swirl in the cosmic", "web, each holding hundreds of billions of worlds."] }
      }
    ]
  },
  'time': {
    title: 'CHRONICLES OF TIME',
    subtitle: 'A History of Human Ideas',
    color: '#b45309',
    author: 'S. T. Holbrook',
    pages: [
      {
        left: { header: 'ERAS // THE MARCH OF THOUGHT', lines: ["From ancient papyrus scrolls to digital screens,", "humanity has always sought to record its dreams."] },
        right: { header: 'FUTURE // THE NEXT HORIZON', lines: ["Each new generation writes upon the foundation", "laid down by those who came before."] }
      }
    ]
  },
  'poetry': {
    title: 'POETRY IN SILENCE',
    subtitle: 'Verses for Quiet Evenings',
    color: '#be123c',
    author: 'Lydia Winters',
    pages: [
      {
        left: { header: 'EVENING // THE GOLDEN HOUR', lines: ["The sun dips low beyond the glass,", "The amber shadows softly pass.", "A cup of tea, a quiet mind,", "The sweetest peace on earth we find."] },
        right: { header: 'NIGHT // THE CANDLE FLAME', lines: ["Stars awaken one by one,", "The day’s good work is gently done.", "Rest now, traveler of the sphere,", "Tomorrow brings a bright frontier."] }
      }
    ]
  },
  'coding': {
    title: 'CODING THE WEB',
    subtitle: 'Modern WebGL & Interactive 3D',
    color: '#1e3a8a',
    author: 'Antigravity Studio',
    pages: [
      {
        left: { header: 'GRAPHICS // WEBGL & SHADERS', lines: ["With WebGL and Three.js, the browser transforms", "into a canvas for rich, interactive virtual spaces."] },
        right: { header: 'INTERACTION // TACTILE FEEDBACK', lines: ["Dynamic camera movement, procedural textures, and", "procedural audio create a truly responsive world."] }
      }
    ]
  }
};

export class InteractiveManager {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.interactiveMeshes = [];
    this.currentBookData = BOOK_CATALOG['storytelling'];

    this.buildStorytellingBook();
    this.buildRetroWallFan();
    this.buildClothesRack();
    this.buildCeilingRoomLight();
    this.buildSwitchBoard();
    this.buildBedsideSwitchBoard();
    this.buildDeskSwitchBoard();
  }

  // =========================================================================
  // 1. DYNAMIC INTERACTIVE 3D BOOK (READ ANY BOOK WITH X / C / O)
  // =========================================================================
  buildStorytellingBook() {
    this.bookGroup = new THREE.Group();
    // Default rest position on top surface of the Right Wall Shelf (x ≈ 3.08, y ≈ 0.995, z ≈ -0.35)
    this.shelfPos = new THREE.Vector3(3.08, 0.995, -0.35);
    this.shelfRot = new THREE.Euler(-Math.PI / 2, 0, -Math.PI / 2);

    this.bookGroup.position.copy(this.shelfPos);
    this.bookGroup.rotation.copy(this.shelfRot);

    this.isBookOpen = false;
    this.coverAngle = 0; // 0 = closed, Math.PI = fully open
    this.currentPage = 1;
    this.maxPages = 8;
    this.isPageTurning = false;
    this.pageTurnProgress = 0;
    this.pageTurnDirection = 1;

    const pageW = 0.20;
    const pageH = 0.29;
    const bookThick = 0.022;

    const leatherMat = new THREE.MeshStandardMaterial({
      color: '#422006',
      roughness: 0.6,
      metalness: 0.1
    });
    const paperEdgeMat = new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      roughness: 0.95
    });

    // 1. Bottom Cover
    const bottomCover = new THREE.Mesh(
      new THREE.BoxGeometry(pageW * 2 + 0.03, pageH + 0.02, 0.005),
      leatherMat
    );
    bottomCover.position.set(0, 0, 0.0025);
    bottomCover.castShadow = true;
    bottomCover.receiveShadow = true;
    this.bookGroup.add(bottomCover);

    // 2. Closed Book Pages Block (visible when closed)
    this.closedBlock = new THREE.Mesh(
      new THREE.BoxGeometry(pageW, pageH - 0.008, bookThick),
      paperEdgeMat
    );
    this.closedBlock.position.set(pageW * 0.5 + 0.005, 0, bookThick * 0.5 + 0.004);
    this.bookGroup.add(this.closedBlock);

    // 3. Open Spreads Group (Left Page, Right Page, & Animated Leaf)
    this.openPagesGroup = new THREE.Group();
    this.openPagesGroup.position.set(0, 0, bookThick * 0.5 + 0.004);

    // Left Page Mesh
    this.leftPageMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createStorytellingPageTexture(1, true, this.currentBookData),
      roughness: 0.85
    });
    this.leftPage = new THREE.Mesh(new THREE.PlaneGeometry(pageW, pageH), this.leftPageMat);
    this.leftPage.position.set(-pageW * 0.5 - 0.005, 0, 0.002);
    this.openPagesGroup.add(this.leftPage);

    // Right Page Mesh
    this.rightPageMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createStorytellingPageTexture(2, false, this.currentBookData),
      roughness: 0.85
    });
    this.rightPage = new THREE.Mesh(new THREE.PlaneGeometry(pageW, pageH), this.rightPageMat);
    this.rightPage.position.set(pageW * 0.5 + 0.005, 0, 0.002);
    this.openPagesGroup.add(this.rightPage);

    // Turning Page Leaf (Hinged at center spine x = 0)
    this.turningPivot = new THREE.Group();
    this.turningPivot.position.set(0, 0, 0.005);

    this.turningFrontMat = new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.FrontSide });
    this.turningBackMat = new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.BackSide });

    const leafGeom = new THREE.PlaneGeometry(pageW * 0.98, pageH * 0.98);
    this.leafFront = new THREE.Mesh(leafGeom, this.turningFrontMat);
    this.leafFront.position.x = pageW * 0.49;
    this.turningPivot.add(this.leafFront);

    this.leafBack = new THREE.Mesh(leafGeom, this.turningBackMat);
    this.leafBack.position.x = pageW * 0.49;
    this.turningPivot.add(this.leafBack);

    this.turningPivot.visible = false;
    this.openPagesGroup.add(this.turningPivot);

    this.openPagesGroup.visible = false; // Starts closed
    this.bookGroup.add(this.openPagesGroup);

    // 4. Front Cover Pivot (Hinged at spine x = 0, z = bookThick)
    this.frontCoverPivot = new THREE.Group();
    this.frontCoverPivot.position.set(0, 0, bookThick + 0.005);

    // Front Cover Plate
    const frontCoverGeom = new THREE.BoxGeometry(pageW + 0.015, pageH + 0.02, 0.004);
    this.frontCoverPlateMat = new THREE.MeshStandardMaterial({
      map: TextureFactory.createBookCoverTexture(this.currentBookData.title, this.currentBookData.color, this.currentBookData.subtitle),
      roughness: 0.4,
      metalness: 0.1
    });

    const coverMaterials = [
      leatherMat,
      leatherMat,
      leatherMat,
      leatherMat,
      this.frontCoverPlateMat,
      new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.9 })
    ];
    this.frontCoverMesh = new THREE.Mesh(frontCoverGeom, coverMaterials);
    this.frontCoverMesh.position.set(pageW * 0.5 + 0.0075, 0, 0.002);
    this.frontCoverMesh.castShadow = true;
    this.frontCoverPivot.add(this.frontCoverMesh);

    this.bookGroup.add(this.frontCoverPivot);

    // 5. Click Targets for Raycasting
    // Closed book click target
    this.closedClickTarget = new THREE.Mesh(
      new THREE.BoxGeometry(pageW + 0.03, pageH + 0.04, bookThick + 0.02),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.closedClickTarget.position.set(pageW * 0.5, 0, bookThick * 0.5);
    this.closedClickTarget.userData = { type: 'BOOK_OPEN', instance: this };
    this.bookGroup.add(this.closedClickTarget);

    // Left Page Click Target (When Open: Flip Left / Prev)
    this.leftClickTarget = new THREE.Mesh(
      new THREE.PlaneGeometry(pageW, pageH),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.leftClickTarget.position.set(-pageW * 0.5, 0, bookThick + 0.02);
    this.leftClickTarget.userData = { type: 'BOOK_PAGE_LEFT', instance: this };
    this.bookGroup.add(this.leftClickTarget);

    // Right Page Click Target (When Open: Flip Right / Next)
    this.rightClickTarget = new THREE.Mesh(
      new THREE.PlaneGeometry(pageW, pageH),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.rightClickTarget.position.set(pageW * 0.5, 0, bookThick + 0.02);
    this.rightClickTarget.userData = { type: 'BOOK_PAGE_RIGHT', instance: this };
    this.bookGroup.add(this.rightClickTarget);

    this.interactiveMeshes.push(
      this.closedClickTarget,
      this.leftClickTarget,
      this.rightClickTarget
    );
    this.bookGroup.visible = false; // Hidden until a book is picked up
    this.activeSourceMesh = null;
    this.isGlidingBack = false;
    this.scene.add(this.bookGroup);
  }

  // Toggle Open / Close
  toggleBook() {
    if (this.isBookOpen) {
      this.closeBook();
    } else {
      this.openBook();
    }
  }

  openBook(bookData = null, originWorldPos = null, originWorldRot = null, sourceMesh = null) {
    // Restore previous source mesh if switching books directly
    if (this.activeSourceMesh && this.activeSourceMesh !== sourceMesh) {
      this.activeSourceMesh.visible = true;
    }

    if (bookData) {
      this.currentBookData = bookData;
    } else if (!this.currentBookData) {
      this.currentBookData = BOOK_CATALOG['storytelling'];
    }

    this.activeSourceMesh = sourceMesh || null;
    if (this.activeSourceMesh) {
      this.activeSourceMesh.visible = false;
    }

    if (originWorldPos) {
      this.shelfPos.copy(originWorldPos);
      this.bookGroup.position.copy(originWorldPos);
    }
    if (originWorldRot) {
      this.shelfRot.copy(originWorldRot);
      this.bookGroup.rotation.copy(originWorldRot);
    }

    // Update Cover Plate Texture
    if (this.frontCoverPlateMat) {
      this.frontCoverPlateMat.map = TextureFactory.createBookCoverTexture(
        this.currentBookData.title,
        this.currentBookData.color,
        this.currentBookData.subtitle
      );
      this.frontCoverPlateMat.needsUpdate = true;
    }

    // Reset to page 1 & update page textures
    this.currentPage = 1;
    this.leftPageMat.map = TextureFactory.createStorytellingPageTexture(1, true, this.currentBookData);
    this.rightPageMat.map = TextureFactory.createStorytellingPageTexture(2, false, this.currentBookData);
    this.leftPageMat.needsUpdate = true;
    this.rightPageMat.needsUpdate = true;

    this.isBookOpen = true;
    this.isGlidingBack = false;
    this.bookGroup.visible = true;
    this.openPagesGroup.visible = true;
    soundManager.playPageTurn();

    const bookBadge = document.getElementById('badge-book');
    if (bookBadge) {
      const textEl = bookBadge.querySelector('.badge-text');
      if (textEl) textEl.textContent = `[${this.currentBookData.title}: ◀ X | C ▶ (O: PUT BACK)]`;
    }

    const hint = document.getElementById('book-navigation-hint');
    if (hint) hint.classList.add('active');
  }

  closeBook() {
    this.isBookOpen = false;
    this.isGlidingBack = true;
    soundManager.playPageTurn();

    const bookBadge = document.getElementById('badge-book');
    if (bookBadge) {
      const textEl = bookBadge.querySelector('.badge-text');
      if (textEl) textEl.textContent = '[📚 BROWSE SHELF BOOKS (15 VOLUMES)]';
    }

    const hint = document.getElementById('book-navigation-hint');
    if (hint) hint.classList.remove('active');
  }

  nextBook(furnitureMeshes = null) {
    const keys = Object.keys(BOOK_CATALOG);
    const currentIndex = keys.findIndex(k => BOOK_CATALOG[k].title === this.currentBookData?.title);
    const nextIndex = (currentIndex + 1) % keys.length;
    const nextId = keys[nextIndex];
    const nextBookData = BOOK_CATALOG[nextId];

    let nextSourceMesh = null;
    if (furnitureMeshes) {
      nextSourceMesh = furnitureMeshes.find(m => m.userData?.bookId === nextId) || null;
    }
    const originPos = nextSourceMesh ? nextSourceMesh.getWorldPosition(new THREE.Vector3()) : null;
    const originRot = nextSourceMesh ? new THREE.Euler().setFromQuaternion(nextSourceMesh.getWorldQuaternion(new THREE.Quaternion())) : null;

    this.openBook(nextBookData, originPos, originRot, nextSourceMesh);
  }

  prevBook(furnitureMeshes = null) {
    const keys = Object.keys(BOOK_CATALOG);
    const currentIndex = keys.findIndex(k => BOOK_CATALOG[k].title === this.currentBookData?.title);
    const prevIndex = (currentIndex - 1 + keys.length) % keys.length;
    const prevId = keys[prevIndex];
    const prevBookData = BOOK_CATALOG[prevId];

    let prevSourceMesh = null;
    if (furnitureMeshes) {
      prevSourceMesh = furnitureMeshes.find(m => m.userData?.bookId === prevId) || null;
    }
    const originPos = prevSourceMesh ? prevSourceMesh.getWorldPosition(new THREE.Vector3()) : null;
    const originRot = prevSourceMesh ? new THREE.Euler().setFromQuaternion(prevSourceMesh.getWorldQuaternion(new THREE.Quaternion())) : null;

    this.openBook(prevBookData, originPos, originRot, prevSourceMesh);
  }

  // Turn page forward (Key 'C', ArrowRight, or clicking right page)
  flipPageRight() {
    if (!this.isBookOpen) {
      this.openBook();
      return;
    }
    if (this.isPageTurning || this.currentPage >= this.maxPages) return;
    this.isPageTurning = true;
    this.pageTurnDirection = 1;
    this.pageTurnProgress = 0;

    this.turningFrontMat.map = this.rightPageMat.map;
    this.turningFrontMat.needsUpdate = true;
    this.turningBackMat.map = TextureFactory.createStorytellingPageTexture(this.currentPage + 1, true, this.currentBookData);
    this.turningBackMat.needsUpdate = true;

    this.turningPivot.visible = true;
    this.turningPivot.rotation.y = 0;
    soundManager.playPageTurn();
  }

  // Turn page backward (Key 'X', ArrowLeft, or clicking left page)
  flipPageLeft() {
    if (!this.isBookOpen) {
      this.openBook();
      return;
    }
    if (this.isPageTurning || this.currentPage <= 1) return;
    this.isPageTurning = true;
    this.pageTurnDirection = -1;
    this.pageTurnProgress = 0;

    this.turningBackMat.map = this.leftPageMat.map;
    this.turningBackMat.needsUpdate = true;
    this.turningFrontMat.map = TextureFactory.createStorytellingPageTexture(this.currentPage - 2, false, this.currentBookData);
    this.turningFrontMat.needsUpdate = true;

    this.turningPivot.visible = true;
    this.turningPivot.rotation.y = -Math.PI;
    soundManager.playPageTurn();
  }

  updateBook(delta) {
    // 0. Smoothly glide position and orientation between Shelf Rest Position and Camera Reading View
    if (this.isBookOpen && this.camera) {
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion);

      const targetPos = this.camera.position.clone()
        .addScaledVector(forward, 0.58)
        .addScaledVector(up, -0.15);

      // Facing the camera with a comfortable natural reading tilt
      const targetQuat = this.camera.quaternion.clone();
      const tiltQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.32);
      targetQuat.multiply(tiltQuat);

      this.bookGroup.position.lerp(targetPos, Math.min(1, 8.5 * delta));
      this.bookGroup.quaternion.slerp(targetQuat, Math.min(1, 8.5 * delta));
    } else {
      this.bookGroup.position.lerp(this.shelfPos, Math.min(1, 8.5 * delta));
      const shelfQuat = new THREE.Quaternion().setFromEuler(this.shelfRot);
      this.bookGroup.quaternion.slerp(shelfQuat, Math.min(1, 8.5 * delta));

      if (this.isGlidingBack && this.bookGroup.position.distanceTo(this.shelfPos) < 0.06 && Math.abs(this.coverAngle) < 0.1) {
        this.bookGroup.visible = false;
        this.isGlidingBack = false;
        if (this.activeSourceMesh) {
          this.activeSourceMesh.visible = true;
          this.activeSourceMesh = null;
        }
      }
    }

    // 1. Smoothly animate cover opening / closing
    const targetAngle = this.isBookOpen ? -Math.PI : 0;
    this.coverAngle = THREE.MathUtils.damp(this.coverAngle, targetAngle, 9, delta);
    this.frontCoverPivot.rotation.y = this.coverAngle;

    // Adjust visibility & active click targets
    const isMostlyOpen = this.coverAngle < -Math.PI * 0.45;
    this.openPagesGroup.visible = isMostlyOpen;
    this.closedBlock.visible = !isMostlyOpen;

    if (this.closedClickTarget) this.closedClickTarget.visible = !this.isBookOpen;
    if (this.leftClickTarget) this.leftClickTarget.visible = this.isBookOpen;
    if (this.rightClickTarget) this.rightClickTarget.visible = this.isBookOpen;

    // 2. Animated Page Turning inside open book
    if (this.isPageTurning) {
      this.pageTurnProgress += delta * 2.8;
      const t = THREE.MathUtils.clamp(this.pageTurnProgress, 0, 1);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      if (this.pageTurnDirection === 1) {
        this.turningPivot.rotation.y = -eased * Math.PI;
        if (t >= 1.0) {
          this.isPageTurning = false;
          this.turningPivot.visible = false;
          this.currentPage += 2;
          this.leftPageMat.map = TextureFactory.createStorytellingPageTexture(this.currentPage - 1, true, this.currentBookData);
          this.rightPageMat.map = TextureFactory.createStorytellingPageTexture(this.currentPage, false, this.currentBookData);
          this.leftPageMat.needsUpdate = true;
          this.rightPageMat.needsUpdate = true;

          const bookBadge = document.getElementById('badge-book');
          if (bookBadge && this.isBookOpen) {
            const textEl = bookBadge.querySelector('.badge-text');
            if (textEl) textEl.textContent = `[${this.currentBookData.title}: ◀ X | C ▶ (O: PUT BACK)]`;
          }
        }
      } else {
        this.turningPivot.rotation.y = -Math.PI + (eased * Math.PI);
        if (t >= 1.0) {
          this.isPageTurning = false;
          this.turningPivot.visible = false;
          this.currentPage -= 2;
          this.leftPageMat.map = TextureFactory.createStorytellingPageTexture(this.currentPage - 1, true, this.currentBookData);
          this.rightPageMat.map = TextureFactory.createStorytellingPageTexture(this.currentPage, false, this.currentBookData);
          this.leftPageMat.needsUpdate = true;
          this.rightPageMat.needsUpdate = true;

          const bookBadge = document.getElementById('badge-book');
          if (bookBadge && this.isBookOpen) {
            const textEl = bookBadge.querySelector('.badge-text');
            if (textEl) textEl.textContent = `[${this.currentBookData.title}: ◀ X | C ▶ (O: PUT BACK)]`;
          }
        }
      }
    }
  }

  // =========================================================================
  // 2. RETRO WALL-MOUNTED CAGE FAN & SCONCE (Matching Reference Image)
  // =========================================================================
  buildRetroWallFan() {
    this.fanGroup = new THREE.Group();
    // Mounted on center wall to right of closet (x: 0.35, y: 2.1, z: -3.36)
    this.fanGroup.position.set(0.35, 2.05, -3.35);

    this.isFanOn = true;
    this.fanSpeed = 10.0;
    this.fanTargetSpeed = 10.0;
    this.fanRotation = 0;
    this.oscillationAngle = 0;

    const brassMat = new THREE.MeshStandardMaterial({ color: '#cca03b', metalness: 0.85, roughness: 0.25 });
    const darkCageMat = new THREE.MeshStandardMaterial({ color: '#2b2f3a', metalness: 0.8, roughness: 0.3 });
    const bladeMetalMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.75, roughness: 0.35 });

    // 1. Wall Mount Bracket
    const wallPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 16), brassMat);
    wallPlate.rotation.x = Math.PI / 2;
    this.fanGroup.add(wallPlate);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.18, 12), brassMat);
    arm.position.set(0, 0, 0.09);
    arm.rotation.x = Math.PI / 2;
    this.fanGroup.add(arm);

    // Oscillating Head Pivot Group
    this.fanHead = new THREE.Group();
    this.fanHead.position.set(0, 0, 0.18);
    this.fanGroup.add(this.fanHead);

    // Motor Housing
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.12, 24), darkCageMat);
    motor.rotation.x = Math.PI / 2;
    this.fanHead.add(motor);

    // 2. Wire Mesh Fan Cage
    const cageRadius = 0.28;
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(cageRadius, 0.008, 12, 32), darkCageMat);
    outerRing.position.z = 0.08;
    this.fanHead.add(outerRing);

    const middleRing = new THREE.Mesh(new THREE.TorusGeometry(cageRadius * 0.55, 0.006, 8, 24), darkCageMat);
    middleRing.position.z = 0.08;
    this.fanHead.add(middleRing);

    // Radial cage spokes
    for (let s = 0; s < 12; s++) {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(0.005, cageRadius * 2, 0.005), darkCageMat);
      spk.position.z = 0.08;
      spk.rotation.z = (s * Math.PI) / 6;
      this.fanHead.add(spk);
    }

    // 3. Rotating 3-Blade Rotor
    this.rotor = new THREE.Group();
    this.rotor.position.z = 0.07;
    this.fanHead.add(this.rotor);

    const centerCap = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 16), brassMat);
    this.rotor.add(centerCap);

    for (let b = 0; b < 3; b++) {
      const bladePivot = new THREE.Group();
      bladePivot.rotation.z = (b * Math.PI * 2) / 3;

      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.006), bladeMetalMat);
      blade.position.y = 0.11;
      blade.rotation.x = 0.22; // Aerodynamic tilt
      bladePivot.add(blade);

      this.rotor.add(bladePivot);
    }

    // Interactive Target for Fan
    this.fanClickTarget = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.fanClickTarget.position.set(0, 0, 0.18);
    this.fanClickTarget.userData = { type: 'FAN_TOGGLE', instance: this };
    this.fanGroup.add(this.fanClickTarget);

    this.interactiveMeshes.push(this.fanClickTarget);
    this.scene.add(this.fanGroup);
  }

  toggleFan() {
    this.isFanOn = !this.isFanOn;
    this.fanTargetSpeed = this.isFanOn ? 10.0 : 0.0;

    // Synchronize switchboard rocker & LED indicator
    if (this.fanRocker) {
      this.fanRocker.rotation.x = this.isFanOn ? -0.25 : 0.25;
    }
    if (this.fanLedMat) {
      this.fanLedMat.emissiveIntensity = this.isFanOn ? 1.4 : 0.1;
      this.fanLedMat.color.set(this.isFanOn ? '#38bdf8' : '#334155');
    }

    soundManager.playSwitchClick(this.isFanOn);

    const fanBadge = document.getElementById('badge-fan');
    if (fanBadge) {
      fanBadge.querySelector('.badge-text').textContent = this.isFanOn ? '[FAN: ON]' : '[FAN: OFF]';
    }
  }

  updateFan(delta) {
    this.fanSpeed = THREE.MathUtils.lerp(this.fanSpeed, this.fanTargetSpeed, delta * 1.5);
    this.fanRotation += this.fanSpeed * delta;
    this.rotor.rotation.z = this.fanRotation;

    // Gentle head oscillation
    if (this.fanSpeed > 0.5) {
      this.oscillationAngle += delta * 0.85;
      this.fanHead.rotation.y = Math.sin(this.oscillationAngle) * 0.38;
    }

    soundManager.setFanSpeed(this.fanSpeed / 10.0);
  }

  // =========================================================================
  // 3. WALL CLOTHES RACK & OUTFIT SELECTOR (Matching Reference Image)
  // =========================================================================
  buildClothesRack() {
    this.rackGroup = new THREE.Group();
    // Mounted on wall between closet and fan (x: -0.15, y: 1.85, z: -3.36)
    this.rackGroup.position.set(-0.15, 1.85, -3.36);

    const woodMat = new THREE.MeshStandardMaterial({ color: '#9a6b43', roughness: 0.5 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#cca03b', metalness: 0.85, roughness: 0.25 });

    // Wooden wall plate
    const rackPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.024), woodMat);
    this.rackGroup.add(rackPlate);

    // Brass Wall Hook in center
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.007, 6, 14, Math.PI), brassMat);
    hook.position.set(0, -0.02, 0.025);
    hook.rotation.x = Math.PI / 2;
    this.rackGroup.add(hook);

    // 1. Photorealistic Black Leather Jacket 3D Model (MakeIt3D 9mpcg399)
    this.jacketGroup = new THREE.Group();
    this.jacketGroup.position.set(0, -0.42, 0.16);

    // Contoured wooden hanger for jacket
    const jacketHanger = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.38, 12), woodMat);
    jacketHanger.position.y = 0.36;
    jacketHanger.rotation.z = Math.PI / 2;
    this.jacketGroup.add(jacketHanger);

    // Jacket Leather Color Palette
    this.jacketColors = [
      { name: 'MIDNIGHT ONYX BLACK', hex: 0xffffff },
      { name: 'VINTAGE COGNAC BROWN', hex: 0xb46a3b },
      { name: 'OXBLOOD BURGUNDY', hex: 0x881337 },
      { name: 'DESERT CAMEL TAN', hex: 0xd97706 },
      { name: 'HUNTER FOREST GREEN', hex: 0x2d6a4f },
      { name: 'MIDNIGHT NAVY BLUE', hex: 0x1e3a8a },
      { name: 'CHARCOAL GRAPHITE', hex: 0x64748b }
    ];
    this.currentJacketColorIdx = 0;
    this.jacketMaterials = [];

    modelLoader.load('/models/makeit3d/black_leather_jacket_9mpcg399.glb', {
      name: 'makeit3d_black_leather_jacket',
      position: [0, -0.05, 0],
      rotation: [0, 0, 0],
      scale: 0.88,
      castShadow: true,
      receiveShadow: true
    }).then((model) => {
      if (model) {
        this.jacketGroup.add(model);
        this.jacketModel = model;
        this.jacketMaterials = [];
        model.traverse((child) => {
          if (child.isMesh && child.material) {
            if (Array.isArray(child.material)) {
              this.jacketMaterials.push(...child.material);
            } else {
              this.jacketMaterials.push(child.material);
            }
          }
        });
        console.log('[Interactive] Black Leather Jacket (MakeIt3D 9mpcg399) loaded near fan section.');
      }
    });
    this.rackGroup.add(this.jacketGroup);

    // Click target for [CHANGE JACKET COLOR]
    this.clothesClickTarget = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.85, 0.35),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.clothesClickTarget.position.set(0, -0.4, 0.15);
    this.clothesClickTarget.userData = { type: 'SELECT_CLOTHES', instance: this };
    this.rackGroup.add(this.clothesClickTarget);

    this.interactiveMeshes.push(this.clothesClickTarget);
    this.scene.add(this.rackGroup);
  }

  setJacketColor(colorHexOrName) {
    let colorObj = null;
    if (typeof colorHexOrName === 'number') {
      colorObj = { name: 'CUSTOM', hex: colorHexOrName };
    } else if (typeof colorHexOrName === 'string') {
      colorObj = this.jacketColors.find(c => c.name.toLowerCase().includes(colorHexOrName.toLowerCase()));
      if (!colorObj) {
        colorObj = { name: colorHexOrName, hex: new THREE.Color(colorHexOrName).getHex() };
      }
    }

    if (colorObj && this.jacketMaterials.length > 0) {
      this.jacketMaterials.forEach((mat) => {
        if (mat.color) mat.color.setHex(colorObj.hex);
      });
      return colorObj;
    }
    return null;
  }

  cycleClothes() {
    this.currentJacketColorIdx = (this.currentJacketColorIdx + 1) % this.jacketColors.length;
    const color = this.jacketColors[this.currentJacketColorIdx];

    this.jacketMaterials.forEach((mat) => {
      if (mat.color) mat.color.setHex(color.hex);
    });

    // Gentle clothing sway animation when interacted with
    if (this.jacketGroup) {
      this.jacketGroup.rotation.z = (Math.random() > 0.5 ? 1 : -1) * 0.16;
    }
    soundManager.playClothRustle();
    console.log(`[Interactive] Jacket color changed to: ${color.name}`);
  }

  updateClothes(delta) {
    // Fan breeze sway physics when wall fan is active
    let breezeSway = 0;
    if (this.isFanOn && this.fanSpeed > 1.5) {
      this.breezeTime = (this.breezeTime || 0) + delta * 3.5;
      breezeSway = Math.sin(this.breezeTime) * 0.035 * (this.fanSpeed / 10.0);
    }

    // Return sway smoothly with gentle breeze flutter
    if (this.jacketGroup) {
      this.jacketGroup.rotation.z = THREE.MathUtils.lerp(this.jacketGroup.rotation.z, breezeSway, delta * 3.5);
    }
  }

  // =========================================================================
  // =========================================================================
  // 4. DESIGNER NORDIC BRUSHED-BRASS & MULTI-ORB CHANDELIER
  // =========================================================================
  buildCeilingRoomLight() {
    this.lightModes = [
      { name: 'WARM GOLDEN COZY', color: 0xffedd5, hemiInt: 0.75, ambInt: 0.65, lightInt: 1.8, coveCol: 0xffb74d, coveInt: 1.6 },
      { name: 'SUNSET TWILIGHT', color: 0xfed7aa, hemiInt: 0.52, ambInt: 0.42, lightInt: 1.3, coveCol: 0xf43f5e, coveInt: 1.8 },
      { name: 'NORDIC DAYLIGHT', color: 0xf0f9ff, hemiInt: 0.85, ambInt: 0.75, lightInt: 2.0, coveCol: 0x38bdf8, coveInt: 1.4 },
      { name: 'MIDNIGHT CHILL', color: 0x6366f1, hemiInt: 0.22, ambInt: 0.18, lightInt: 0.25, coveCol: 0x4f46e5, coveInt: 0.6 }
    ];
    this.currentLightModeIndex = 0;
    this.isRoomLightOn = true;

    this.ceilingLightGroup = new THREE.Group();
    // Mounted in center of ceiling (x: 0, y: 3.42, z: -0.25)
    this.ceilingLightGroup.position.set(0, 3.42, -0.25);

    const brassMat = new THREE.MeshStandardMaterial({
      color: '#cca03b', // Polished architectural brushed brass
      metalness: 0.90,
      roughness: 0.20
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: '#0f172a', // Matte midnight slate accent
      roughness: 0.4,
      metalness: 0.8
    });

    // 1. Ceiling Canopy (Knurled Brass Base Disc)
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.035, 32), brassMat);
    this.ceilingLightGroup.add(canopy);

    const canopyRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 12, 32), darkMat);
    canopyRing.rotation.x = Math.PI / 2;
    canopyRing.position.y = -0.018;
    this.ceilingLightGroup.add(canopyRing);

    // 2. Dual-Tone Suspension Stem Rod
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 16), darkMat);
    stem.position.y = -0.16;
    this.ceilingLightGroup.add(stem);

    const stemCoupler = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.04, 16), brassMat);
    stemCoupler.position.y = -0.16;
    this.ceilingLightGroup.add(stemCoupler);

    // 3. Central Chandelier Hub & Geometric Outer Brass Ring
    const hubY = -0.32;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.045, 24), brassMat);
    hub.position.y = hubY;
    this.ceilingLightGroup.add(hub);

    const outerRingRadius = 0.46;
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(outerRingRadius, 0.012, 16, 48), brassMat);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = hubY;
    this.ceilingLightGroup.add(outerRing);

    // 4. Six Radial Arms & Handcrafted Frosted Opal/Smoked Glass Orb Diffusers
    this.ceilingDiffusers = [];
    this.ceilingDiffuserMat = new THREE.MeshStandardMaterial({
      color: '#fffbf0',
      emissive: new THREE.Color(0xffedd5),
      emissiveIntensity: 1.1,
      roughness: 0.25,
      transparent: true,
      opacity: 0.92
    });

    const filamentMat = new THREE.MeshBasicMaterial({ color: 0xffedd5 });

    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI * 2) / 6;
      const ox = Math.cos(angle) * outerRingRadius;
      const oz = Math.sin(angle) * outerRingRadius;

      // Radial arm connecting hub to globe socket
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, outerRingRadius, 12), brassMat);
      arm.rotation.z = Math.PI / 2;
      arm.rotation.y = -angle;
      arm.position.set(ox / 2, hubY, oz / 2);
      this.ceilingLightGroup.add(arm);

      // Brass globe collar socket
      const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.038, 16), brassMat);
      socket.position.set(ox, hubY, oz);
      this.ceilingLightGroup.add(socket);

      // Glowing Frosted Glass Globe
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.082, 24, 20), this.ceilingDiffuserMat);
      globe.position.set(ox, hubY - 0.045, oz);
      globe.castShadow = false;
      this.ceilingLightGroup.add(globe);
      this.ceilingDiffusers.push(globe);

      // Micro glowing filament core inside globe
      const filament = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 12), filamentMat);
      filament.position.set(ox, hubY - 0.045, oz);
      this.ceilingLightGroup.add(filament);
    }

    // 5. Central High-CRI Ambience Downward PointLight
    this.ceilingRoomLight = new THREE.PointLight(0xffedd8, 1.8, 9.5, 2.0);
    this.ceilingRoomLight.position.set(0, hubY - 0.10, 0);
    this.ceilingRoomLight.castShadow = true;
    this.ceilingRoomLight.shadow.mapSize.width = 1024;
    this.ceilingRoomLight.shadow.mapSize.height = 1024;
    this.ceilingRoomLight.shadow.bias = -0.0008;
    this.ceilingLightGroup.add(this.ceilingRoomLight);

    // 6. Interactive Raycast Click Target (Click chandelier to cycle ambiance)
    const clickTarget = new THREE.Mesh(
      new THREE.CylinderGeometry(outerRingRadius + 0.12, outerRingRadius + 0.12, 0.55, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    clickTarget.position.y = hubY - 0.05;
    clickTarget.userData = { type: 'CEILING_LIGHT', instance: this };
    this.ceilingLightGroup.add(clickTarget);
    this.interactiveMeshes.push(clickTarget);

    this.scene.add(this.ceilingLightGroup);
  }

  // =========================================================================
  // 5. FOUR-GANG MASTER WALL SWITCHBOARD (LIGHTS, LAMPS, FAN, ALL-OFF)
  // =========================================================================
  buildSwitchBoard() {
    this.switchBoardGroup = new THREE.Group();
    // Mounted on back wall at natural eye/switch level directly under the fan
    this.switchBoardGroup.position.set(0.35, 1.58, -3.38);

    const plateW = 0.36;
    const plateH = 0.14;

    // 1. Gang Faceplate (glossy modular architectural plate)
    const plateMat = new THREE.MeshStandardMaterial({
      color: '#f8fafc',
      roughness: 0.25,
      metalness: 0.05
    });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(plateW, plateH, 0.016), plateMat);
    plate.castShadow = true;
    this.switchBoardGroup.add(plate);

    const borderMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.4 });
    const border = new THREE.Mesh(new THREE.BoxGeometry(plateW + 0.008, plateH + 0.008, 0.01), borderMat);
    border.position.z = -0.005;
    this.switchBoardGroup.add(border);

    // Screws at 4 corners
    const screwMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.8, roughness: 0.3 });
    [ [-plateW / 2 + 0.018, -0.055], [plateW / 2 - 0.018, -0.055], [-plateW / 2 + 0.018, 0.055], [plateW / 2 - 0.018, 0.055] ].forEach(([sx, sy]) => {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.018, 8), screwMat);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(sx, sy, 0.005);
      this.switchBoardGroup.add(screw);
    });

    const slotBezelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.5 });
    const rockerMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.3 });
    const masterRockerMat = new THREE.MeshStandardMaterial({ color: '#fee2e2', roughness: 0.3 });
    const ledGeom = new THREE.CylinderGeometry(0.0035, 0.0035, 0.008, 12);
    const labelMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 });

    const switchConfigs = [
      { x: -0.12, type: 'SWITCH_ROOM_LIGHT', label: 'CEILING', ledCol: '#22c55e', isMaster: false },
      { x: -0.04, type: 'SWITCH_NIGHTSTAND_LAMP', label: 'BED LAMP', ledCol: '#f59e0b', isMaster: false },
      { x: 0.04, type: 'SWITCH_FAN', label: 'FAN', ledCol: '#38bdf8', isMaster: false },
      { x: 0.12, type: 'SWITCH_ALL_LIGHTS', label: 'ALL OFF', ledCol: '#ef4444', isMaster: true }
    ];

    this.switchRockers = {};
    this.switchLeds = {};

    switchConfigs.forEach(cfg => {
      // Bezel Slot
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.078, 0.014), slotBezelMat);
      slot.position.set(cfg.x, 0.005, 0.005);
      this.switchBoardGroup.add(slot);

      // Rocker Switch
      const rocker = new THREE.Mesh(
        new THREE.BoxGeometry(0.040, 0.068, 0.018),
        cfg.isMaster ? masterRockerMat : rockerMat
      );
      rocker.position.set(cfg.x, 0.005, 0.011);
      rocker.rotation.x = -0.25;
      this.switchBoardGroup.add(rocker);
      this.switchRockers[cfg.type] = rocker;

      // Status LED
      const ledMat = new THREE.MeshStandardMaterial({
        color: cfg.ledCol,
        emissive: new THREE.Color(cfg.ledCol),
        emissiveIntensity: 1.4
      });
      const led = new THREE.Mesh(ledGeom, ledMat);
      led.rotation.x = Math.PI / 2;
      led.position.set(cfg.x, 0.052, 0.009);
      this.switchBoardGroup.add(led);
      this.switchLeds[cfg.type] = ledMat;

      // Click Target
      const clickTarget = new THREE.Mesh(
        new THREE.BoxGeometry(0.065, 0.088, 0.04),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      clickTarget.position.set(cfg.x, 0.005, 0.02);
      clickTarget.userData = { type: cfg.type, instance: this };
      this.switchBoardGroup.add(clickTarget);
      this.interactiveMeshes.push(clickTarget);

      // Label Plate
      const namePlate = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.011, 0.003), labelMat);
      namePlate.position.set(cfg.x, -0.044, 0.009);
      this.switchBoardGroup.add(namePlate);
    });

    this.roomLightRocker = this.switchRockers['SWITCH_ROOM_LIGHT'];
    this.fanRocker = this.switchRockers['SWITCH_FAN'];
    this.roomLightLedMat = this.switchLeds['SWITCH_ROOM_LIGHT'];
    this.fanLedMat = this.switchLeds['SWITCH_FAN'];

    this.scene.add(this.switchBoardGroup);
  }

  // =========================================================================
  // 6. BEDSIDE DUAL SWITCHBOARD (BEDSIDE LAMP + MASTER ALL LIGHTS OFF)
  // =========================================================================
  buildBedsideSwitchBoard() {
    const bedsideGroup = new THREE.Group();
    // Mounted on wall directly beside bed headboard & nightstand (x: -1.55, y: 1.05, z: -3.38)
    bedsideGroup.position.set(-1.55, 1.05, -3.38);

    const plateW = 0.20;
    const plateH = 0.12;

    const plateMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(plateW, plateH, 0.014), plateMat);
    plate.castShadow = true;
    bedsideGroup.add(plate);

    const slotBezelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.5 });
    const rockerMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.3 });
    const masterRockerMat = new THREE.MeshStandardMaterial({ color: '#fee2e2', roughness: 0.3 });

    [
      { x: -0.045, type: 'SWITCH_NIGHTSTAND_LAMP', label: 'BED LAMP', isMaster: false },
      { x: 0.045, type: 'SWITCH_ALL_LIGHTS', label: 'ALL OFF', isMaster: true }
    ].forEach(cfg => {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.072, 0.012), slotBezelMat);
      slot.position.set(cfg.x, 0, 0.005);
      bedsideGroup.add(slot);

      const rocker = new THREE.Mesh(
        new THREE.BoxGeometry(0.038, 0.064, 0.016),
        cfg.isMaster ? masterRockerMat : rockerMat
      );
      rocker.position.set(cfg.x, 0, 0.011);
      rocker.rotation.x = -0.25;
      bedsideGroup.add(rocker);

      const clickTarget = new THREE.Mesh(
        new THREE.BoxGeometry(0.065, 0.085, 0.04),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      clickTarget.position.set(cfg.x, 0, 0.02);
      clickTarget.userData = { type: cfg.type, instance: this };
      bedsideGroup.add(clickTarget);
      this.interactiveMeshes.push(clickTarget);
    });

    this.scene.add(bedsideGroup);
    this.bedsideSwitchGroup = bedsideGroup;
  }

  // =========================================================================
  // 7. DESK DUAL SWITCHBOARD (DESK/CEILING AMBIENCE + MASTER ALL LIGHTS OFF)
  // =========================================================================
  buildDeskSwitchBoard() {
    const deskSwGroup = new THREE.Group();
    // Positioned conveniently on study desk surface (x: 0.52, y: 0.77, z: -2.85)
    deskSwGroup.position.set(0.52, 0.775, -2.85);

    const baseMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35, metalness: 0.8 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.018, 0.09), baseMat);
    base.position.y = 0.009;
    base.castShadow = true;
    deskSwGroup.add(base);

    const buttonMat1 = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.3 });
    const buttonMat2 = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.3 });

    [
      { x: -0.038, type: 'SWITCH_ROOM_LIGHT', mat: buttonMat1 },
      { x: 0.038, type: 'SWITCH_ALL_LIGHTS', mat: buttonMat2 }
    ].forEach(btn => {
      const btnMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.014, 16), btn.mat);
      btnMesh.position.set(btn.x, 0.022, 0);
      deskSwGroup.add(btnMesh);

      const target = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.05, 0.05),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      target.position.set(btn.x, 0.025, 0);
      target.userData = { type: btn.type, instance: this };
      deskSwGroup.add(target);
      this.interactiveMeshes.push(target);
    });

    this.scene.add(deskSwGroup);
    this.deskSwitchGroup = deskSwGroup;
  }

  toggleRoomLight(environment, hemiLight, ambientLight) {
    this.currentLightModeIndex = (this.currentLightModeIndex + 1) % this.lightModes.length;
    const mode = this.lightModes[this.currentLightModeIndex];
    this.isRoomLightOn = mode.lightInt > 0;

    // Update Chandelier Core Point Light
    if (this.ceilingRoomLight) {
      this.ceilingRoomLight.color.setHex(mode.color);
      this.ceilingRoomLight.intensity = mode.lightInt;
      this.ceilingRoomLight.visible = mode.lightInt > 0.05;
    }

    // Update Chandelier Orb Glass Emissives
    if (this.ceilingDiffuserMat) {
      this.ceilingDiffuserMat.emissive.setHex(mode.color);
      this.ceilingDiffuserMat.emissiveIntensity = mode.lightInt > 0 ? 1.2 : 0.08;
    }

    // Update Environment Tray Ceiling & Cove LED Strip
    if (environment && environment.setCoveLightingMode) {
      environment.setCoveLightingMode(mode);
    }

    // Update Global Bounce Lights
    if (hemiLight) {
      hemiLight.intensity = mode.hemiInt;
    }
    if (ambientLight) {
      ambientLight.intensity = mode.ambInt;
    }

    // Update Wall Switchboard Rocker & LED
    if (this.roomLightRocker) {
      this.roomLightRocker.rotation.x = this.isRoomLightOn ? -0.25 : 0.25;
    }
    if (this.roomLightLedMat) {
      this.roomLightLedMat.emissiveIntensity = this.isRoomLightOn ? 1.4 : 0.1;
      this.roomLightLedMat.color.setHex(mode.coveCol);
    }

    soundManager.playSwitchClick(this.isRoomLightOn);

    const lightBadge = document.getElementById('badge-room-light');
    if (lightBadge) {
      lightBadge.querySelector('.badge-text').textContent = `[AMBIENCE: ${mode.name}]`;
    }
  }

  setLightsOff(environment, hemiLight, ambientLight) {
    this.currentLightModeIndex = this.lightModes.length - 1; // Midnight / Off mode
    this.isRoomLightOn = false;

    if (this.ceilingRoomLight) {
      this.ceilingRoomLight.intensity = 0;
      this.ceilingRoomLight.visible = false;
    }
    if (this.ceilingDiffuserMat) {
      this.ceilingDiffuserMat.emissiveIntensity = 0.04;
    }
    if (environment && environment.setCoveLightingMode) {
      environment.setCoveLightingMode({ coveCol: 0x1e1b4b, coveInt: 0.12, lightInt: 0 });
    }
    if (hemiLight) hemiLight.intensity = 0.18;
    if (ambientLight) ambientLight.intensity = 0.12;

    if (this.roomLightRocker) this.roomLightRocker.rotation.x = 0.25;
    if (this.roomLightLedMat) {
      this.roomLightLedMat.emissiveIntensity = 0.1;
      this.roomLightLedMat.color.setHex(0x334155);
    }
    if (this.switchLeds && this.switchLeds['SWITCH_ALL_LIGHTS']) {
      this.switchLeds['SWITCH_ALL_LIGHTS'].color.setHex(0xef4444);
      this.switchLeds['SWITCH_ALL_LIGHTS'].emissiveIntensity = 2.0;
    }

    const lightBadge = document.getElementById('badge-room-light');
    if (lightBadge) {
      lightBadge.querySelector('.badge-text').textContent = '[ALL LIGHTS: OFF]';
    }
  }

  setLightsOn(environment, hemiLight, ambientLight) {
    this.currentLightModeIndex = 0; // Default cozy warmth
    const mode = this.lightModes[0];
    this.isRoomLightOn = true;

    if (this.ceilingRoomLight) {
      this.ceilingRoomLight.color.setHex(mode.color);
      this.ceilingRoomLight.intensity = mode.lightInt;
      this.ceilingRoomLight.visible = true;
    }
    if (this.ceilingDiffuserMat) {
      this.ceilingDiffuserMat.emissive.setHex(mode.color);
      this.ceilingDiffuserMat.emissiveIntensity = 1.2;
    }
    if (environment && environment.setCoveLightingMode) {
      environment.setCoveLightingMode(mode);
    }
    if (hemiLight) hemiLight.intensity = mode.hemiInt;
    if (ambientLight) ambientLight.intensity = mode.ambInt;

    if (this.roomLightRocker) this.roomLightRocker.rotation.x = -0.25;
    if (this.roomLightLedMat) {
      this.roomLightLedMat.emissiveIntensity = 1.4;
      this.roomLightLedMat.color.setHex(mode.coveCol);
    }
    if (this.switchLeds && this.switchLeds['SWITCH_ALL_LIGHTS']) {
      this.switchLeds['SWITCH_ALL_LIGHTS'].color.setHex(0x22c55e);
      this.switchLeds['SWITCH_ALL_LIGHTS'].emissiveIntensity = 1.4;
    }

    const lightBadge = document.getElementById('badge-room-light');
    if (lightBadge) {
      lightBadge.querySelector('.badge-text').textContent = `[AMBIENCE: ${mode.name}]`;
    }
  }

  update(delta) {
    this.updateBook(delta);
    this.updateFan(delta);
    this.updateClothes(delta);
  }
}
