import * as THREE from 'three';

/**
 * Procedural Texture Factory
 * Generates photorealistic high-res procedural 2D canvas textures
 * with zero external asset dependencies.
 */
export class TextureFactory {
  static _makeTexture(canvas) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }

  // Rich dark oak hardwood planks
  static createHardwoodFloorTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#4a2f1b';
    ctx.fillRect(0, 0, 1024, 1024);

    const plankCount = 10;
    const plankH = 1024 / plankCount;

    for (let i = 0; i < plankCount; i++) {
      const y = i * plankH;
      const baseTone = (i % 2 === 0) ? '#54361f' : '#452b17';
      ctx.fillStyle = baseTone;
      ctx.fillRect(0, y, 1024, plankH);

      // Fine wood fibers
      ctx.lineWidth = 1;
      for (let g = 0; g < 50; g++) {
        const gy = y + Math.random() * plankH;
        ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(35, 20, 10, 0.22)' : 'rgba(125, 85, 50, 0.16)';
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(340, gy + (Math.random() * 6 - 3), 680, gy + (Math.random() * 6 - 3), 1024, gy);
        ctx.stroke();
      }

      // Seams
      ctx.fillStyle = '#1e1107';
      ctx.fillRect(0, y + plankH - 2.5, 1024, 2.5);

      const seamX = ((i * 370) + 180) % 1024;
      ctx.fillRect(seamX, y, 2.5, plankH);
    }

    const tex = TextureFactory._makeTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  // Circular braided jute rope rug
  static createBraidedJuteRugTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1c150e';
    ctx.fillRect(0, 0, 1024, 1024);

    const cx = 512;
    const cy = 512;
    const maxR = 490;

    // Concentric braided rope loops
    const ropeWidth = 14;
    for (let r = 20; r <= maxR; r += ropeWidth) {
      const circumference = 2 * Math.PI * r;
      const segCount = Math.floor(circumference / 16);
      const angleStep = (2 * Math.PI) / segCount;

      for (let i = 0; i < segCount; i++) {
        const a = i * angleStep;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;

        // Alternating rope strand tones
        const tone = (i % 2 === 0) ? '#a88960' : '#8c704b';
        ctx.fillStyle = tone;
        ctx.beginPath();
        ctx.arc(px, py, ropeWidth * 0.58, 0, Math.PI * 2);
        ctx.fill();

        // Strand highlight
        ctx.strokeStyle = 'rgba(230, 205, 165, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(px, py, ropeWidth * 0.45, a, a + Math.PI);
        ctx.stroke();
      }

      // Shadow between concentric loops
      ctx.strokeStyle = 'rgba(40, 28, 16, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r + ropeWidth * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Outer edge braided border
    ctx.strokeStyle = '#6e5436';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
    ctx.stroke();

    const tex = TextureFactory._makeTexture(canvas);
    return tex;
  }

  // Ultrawide Computer Monitor Screen displaying PHP 8.3 Code in Dark IDE
  static createPhpCodeMonitorTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // 1. Dark IDE Background (One Dark / Catppuccin Mocha theme)
    ctx.fillStyle = '#1e1e2e';
    ctx.fillRect(0, 0, 1024, 512);

    // 2. Left Activity Bar & Explorer Sidebar
    ctx.fillStyle = '#181825';
    ctx.fillRect(0, 0, 160, 512);

    // Activity bar slim strip
    ctx.fillStyle = '#11111b';
    ctx.fillRect(0, 0, 32, 512);

    // Activity icons (Explorer, Search, Git, Debug, Extensions)
    const iconColors = ['#cba6f7', '#6c7086', '#6c7086', '#6c7086', '#6c7086'];
    iconColors.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.fillRect(8, 16 + idx * 30, 16, 16);
    });

    // Explorer Tree
    ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#a6adc8';
    ctx.textAlign = 'left';
    ctx.fillText('EXPLORER', 42, 24);

    ctx.font = '10px "JetBrains Mono", Consolas, monospace';
    const files = [
      { name: '▼ src', col: '#9399b2', indent: 42 },
      { name: '▼ Controllers', col: '#9399b2', indent: 50 },
      { name: '  RoomController.php', col: '#89b4fa', indent: 50 },
      { name: '  FanController.php', col: '#cdd6f4', indent: 50 },
      { name: '▼ Models', col: '#9399b2', indent: 50 },
      { name: '  RoomState.php', col: '#cdd6f4', indent: 50 },
      { name: '  Lighting.php', col: '#cdd6f4', indent: 50 },
      { name: '▶ routes', col: '#9399b2', indent: 42 },
      { name: '  api.php', col: '#cdd6f4', indent: 50 },
      { name: '  composer.json', col: '#fab387', indent: 42 },
    ];
    files.forEach((f, i) => {
      ctx.fillStyle = f.col;
      ctx.fillText(f.name, f.indent, 46 + i * 18);
    });

    // 3. Tab Bar
    ctx.fillStyle = '#181825';
    ctx.fillRect(160, 0, 864, 32);

    // Active Tab: RoomController.php
    ctx.fillStyle = '#1e1e2e';
    ctx.fillRect(160, 0, 190, 32);
    ctx.fillStyle = '#89b4fa';
    ctx.fillRect(160, 0, 190, 2); // Blue top tab highlight

    // Tab PHP Elephant Icon / Text
    ctx.fillStyle = '#89b4fa';
    ctx.font = 'bold 11px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('🐘 RoomController.php', 172, 20);

    // Inactive Tab: api.php
    ctx.fillStyle = '#6c7086';
    ctx.fillText('api.php', 370, 20);

    // Breadcrumbs
    ctx.fillStyle = '#181825';
    ctx.fillRect(160, 32, 864, 20);
    ctx.font = '10px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#6c7086';
    ctx.fillText('src > Controllers > RoomController.php > getRoomState()', 175, 46);

    // 4. Line Numbers Gutter
    ctx.fillStyle = '#1e1e2e';
    ctx.fillRect(160, 52, 40, 460);
    ctx.font = '11px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#585b70';
    ctx.textAlign = 'right';
    for (let l = 1; l <= 22; l++) {
      ctx.fillText(l.toString(), 192, 54 + l * 18);
    }

    // 5. Code Lines with PHP 8.3 Syntax Highlighting
    ctx.textAlign = 'left';
    const codeLines = [
      [ { t: '<?php', c: '#f38ba8' }, { t: '  declare', c: '#cba6f7' }, { t: '(strict_types=1);', c: '#9399b2' } ],
      [ { t: 'namespace', c: '#cba6f7' }, { t: ' App\\Http\\Controllers\\Api;', c: '#cdd6f4' } ],
      [],
      [ { t: 'use', c: '#cba6f7' }, { t: ' App\\Services\\CozyRoomService;', c: '#cdd6f4' } ],
      [ { t: 'use', c: '#cba6f7' }, { t: ' Illuminate\\Http\\JsonResponse;', c: '#cdd6f4' } ],
      [],
      [ { t: 'class', c: '#cba6f7' }, { t: ' RoomController', c: '#f9e2af' }, { t: ' extends', c: '#cba6f7' }, { t: ' Controller', c: '#f9e2af' } ],
      [ { t: '{' } ],
      [ { t: '    public function', c: '#cba6f7' }, { t: ' __construct(', c: '#89b4fa' } ],
      [ { t: '        private readonly', c: '#cba6f7' }, { t: ' CozyRoomService', c: '#f9e2af' }, { t: ' $room', c: '#eba0ac' } ],
      [ { t: '    ) {}' } ],
      [],
      [ { t: '    #[HttpGet(\'/api/room/state\')]', c: '#fab387' } ],
      [ { t: '    public function', c: '#cba6f7' }, { t: ' getRoomState():', c: '#89b4fa' }, { t: ' JsonResponse', c: '#f9e2af' } ],
      [ { t: '    {' } ],
      [ { t: '        $state', c: '#eba0ac' }, { t: ' = ', c: '#89dceb' }, { t: '$this', c: '#f38ba8' }, { t: '->room->getActiveConfig();', c: '#89b4fa' } ],
      [ { t: '        return', c: '#cba6f7' }, { t: ' response()->json([', c: '#89dceb' } ],
      [ { t: '            \'status\'', c: '#a6e3a1' }, { t: ' => ', c: '#89dceb' }, { t: '\'active_online\'', c: '#a6e3a1' }, { t: ',', c: '#cdd6f4' } ],
      [ { t: '            \'desk_finish\'', c: '#a6e3a1' }, { t: ' => ', c: '#89dceb' }, { t: '\'Nordic White Birch\'', c: '#a6e3a1' }, { t: ',', c: '#cdd6f4' } ],
      [ { t: '            \'php_version\'', c: '#a6e3a1' }, { t: ' => ', c: '#89dceb' }, { t: 'PHP_VERSION', c: '#fab387' }, { t: ',', c: '#cdd6f4' } ],
      [ { t: '            \'light_ambience\'', c: '#a6e3a1' }, { t: ' => ', c: '#89dceb' }, { t: '\'Warm Cozy Sunset\'', c: '#a6e3a1' } ],
      [ { t: '        ]);' } ],
      [ { t: '    }' } ],
      [ { t: '}' } ]
    ];

    codeLines.forEach((tokens, lineIdx) => {
      let xOffset = 210;
      const yOffset = 54 + (lineIdx + 1) * 18;
      tokens.forEach(tok => {
        ctx.fillStyle = tok.c || '#cdd6f4';
        ctx.fillText(tok.t, xOffset, yOffset);
        xOffset += ctx.measureText(tok.t).width;
      });
    });

    // 6. Right Minimap overview
    ctx.fillStyle = 'rgba(17, 17, 27, 0.6)';
    ctx.fillRect(940, 52, 84, 436);
    ctx.fillStyle = 'rgba(137, 180, 250, 0.15)';
    for (let m = 0; m < 24; m++) {
      ctx.fillRect(948, 60 + m * 8, 40 + (m % 5) * 6, 4);
    }

    // 7. Bottom Integrated Terminal / Artisan Console Panel
    ctx.fillStyle = '#11111b';
    ctx.fillRect(540, 310, 395, 178);
    ctx.fillStyle = '#181825';
    ctx.fillRect(540, 310, 395, 22);

    ctx.font = 'bold 9px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#cdd6f4';
    ctx.fillText('TERMINAL (bash) — php artisan serve', 550, 325);

    ctx.font = '10px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#a6e3a1';
    ctx.fillText('$ php artisan serve --port=8000', 550, 350);
    ctx.fillStyle = '#89b4fa';
    ctx.fillText('   INFO  Server running on [http://127.0.0.1:8000].', 550, 370);
    ctx.fillStyle = '#9399b2';
    ctx.fillText('   PHP 8.3.10 Development Server (v8.3)', 550, 390);
    ctx.fillStyle = '#a6e3a1';
    ctx.fillText('   200 OK  GET /api/room/state  (1.2ms)', 550, 410);
    ctx.fillStyle = '#f9e2af';
    ctx.fillText('   [PHP Worker] 8 threads active', 550, 430);

    // 8. Bottom Status Bar (VS Code style)
    ctx.fillStyle = '#89b4fa';
    ctx.fillRect(0, 492, 1024, 20);

    ctx.font = 'bold 10px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#11111b';
    ctx.fillText('  ⎇ main*  ⟳ 0 ↓ 1 ↑   |   🐘 PHP 8.3.10   |   UTF-8   |   Spaces: 4   |   Laravel 11   |   API Online', 10, 506);

    const tex = TextureFactory._makeTexture(canvas);
    return tex;
  }

  // Handwritten Parchment Note Texture ("Thanks for visiting this room, by Siva , @roystek")
  static createHandwrittenPaperNoteTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Warm ivory / parchment background with slight gradient
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#fef9ee');
    grad.addColorStop(0.5, '#fbf2dd');
    grad.addColorStop(1, '#f7e8c8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle paper edge border
    ctx.strokeStyle = 'rgba(180, 140, 90, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 496, 496);

    // Faint notebook lined ruling
    ctx.strokeStyle = 'rgba(100, 149, 237, 0.18)';
    ctx.lineWidth = 1.2;
    for (let y = 90; y < 460; y += 38) {
      ctx.beginPath();
      ctx.moveTo(30, y);
      ctx.lineTo(482, y);
      ctx.stroke();
    }

    // Left red margin line
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(70, 20);
    ctx.lineTo(70, 492);
    ctx.stroke();

    // Coffee ring watermark in the corner
    ctx.strokeStyle = 'rgba(139, 90, 43, 0.12)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(420, 110, 48, 0, Math.PI * 2);
    ctx.stroke();

    // Handwritten Ink Text (Dark Navy fountain pen ink)
    ctx.fillStyle = '#1e293b';
    ctx.textAlign = 'left';

    // Title / Greeting
    ctx.font = 'italic bold 26px "Segoe Script", "Brush Script MT", "Caveat", cursive, sans-serif';
    ctx.fillText('Thanks for visiting', 90, 155);
    ctx.fillText('this room,', 90, 205);

    // Signature
    ctx.font = 'italic bold 28px "Segoe Script", "Brush Script MT", "Caveat", cursive, sans-serif';
    ctx.fillStyle = '#0f172a';
    ctx.fillText('— by Siva', 130, 290);

    // Social / Tag
    ctx.font = 'bold 22px "Segoe Script", "Brush Script MT", "Caveat", cursive, sans-serif';
    ctx.fillStyle = '#2563eb';
    ctx.fillText('@roystek', 165, 345);

    // Small hand-drawn heart
    ctx.font = '24px sans-serif';
    ctx.fillStyle = '#ef4444';
    ctx.fillText('♥ ✨', 320, 345);

    const tex = TextureFactory._makeTexture(canvas);
    return tex;
  }

  static createBlueprintMonitorTexture() {
    return TextureFactory.createPhpCodeMonitorTexture();
  }

  // Terracotta Quilted Duvet Bedspread Texture
  static createTerracottaQuiltTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Rich terracotta base
    ctx.fillStyle = '#b85435';
    ctx.fillRect(0, 0, 512, 512);

    // Stitched diamond quilt pattern
    ctx.strokeStyle = 'rgba(60, 20, 10, 0.35)';
    ctx.lineWidth = 2.5;

    const gridSize = 64;
    for (let x = -512; x <= 1024; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 512, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, 512);
      ctx.lineTo(x + 512, 0);
      ctx.stroke();
    }

    // Subtle highlight on stitched centers
    ctx.fillStyle = 'rgba(240, 140, 105, 0.12)';
    for (let x = 32; x < 512; x += gridSize) {
      for (let y = 32; y < 512; y += gridSize) {
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = TextureFactory._makeTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
  }

  // Southwestern / Boho Geometric Throw Blanket
  static createBohoThrowBlanketTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Cream woven wool background
    ctx.fillStyle = '#efe7db';
    ctx.fillRect(0, 0, 512, 512);

    // Geometric pattern bands
    const bandH = 64;
    for (let y = 0; y < 512; y += bandH * 2) {
      // Navy band
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, y, 512, 14);

      // Terracotta band
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(0, y + 14, 512, 18);

      // Mustard zigzags
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 16) {
        const zy = y + 42 + ((x / 16) % 2 === 0 ? -8 : 8);
        if (x === 0) ctx.moveTo(x, zy);
        else ctx.lineTo(x, zy);
      }
      ctx.stroke();
    }

    const tex = TextureFactory._makeTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }


  // "STORYTELLING" Desk Book Page Texture
  static createStorytellingPageTexture(pageNum = 1, isLeft = false, bookData = null) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');

    // Warm vintage parchment
    ctx.fillStyle = '#fbf7ee';
    ctx.fillRect(0, 0, 512, 720);

    // Soft parchment edge vignette
    const grad = ctx.createRadialGradient(256, 360, 200, 256, 360, 440);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    grad.addColorStop(1, 'rgba(185, 160, 125, 0.42)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 720);

    // Margin rule line
    ctx.strokeStyle = 'rgba(180, 145, 110, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(36, 42, 440, 636);

    const title = bookData ? bookData.title : 'STORYTELLING';
    const subtitle = bookData ? bookData.subtitle : 'A Journey Through Virtual Spaces';
    const author = bookData ? bookData.author : 'Elena Rostova';
    const spreadIndex = Math.floor((pageNum - 1) / 2);
    const pages = bookData?.pages;
    const pageContent = (pages && pages[spreadIndex]) ? (isLeft ? pages[spreadIndex].left : pages[spreadIndex].right) : null;

    if (pageNum === 1 && isLeft) {
      ctx.font = 'italic 15px "Playfair Display", serif';
      ctx.fillStyle = '#451a03';
      ctx.textAlign = 'left';
      ctx.fillText(pageContent?.header || `INTRODUCTION // ${title}`, 52, 80);

      ctx.font = '14px "Playfair Display", serif';
      ctx.fillStyle = '#291809';
      const lines = pageContent?.lines || [
        `In this volume, "${title}", the author explores`,
        "the intimate relationship between space, craft, and reflection.",
        "",
        "Every page offers a window into design, craft,",
        "and human contemplation.",
        "",
        "Press [C] to turn forward, or [X] to turn backward.",
        "Press [O] or click Put Back to return book to shelf."
      ];
      lines.forEach((line, idx) => {
        ctx.fillText(line, 55, 130 + idx * 26);
      });

      // Botanical / Emblem sketch
      ctx.strokeStyle = 'rgba(90, 45, 20, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(256, 520, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(256, 520, 58, 20, Math.PI / 4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = 'italic 11px "Playfair Display", serif';
      ctx.fillStyle = '#6b4522';
      ctx.textAlign = 'center';
      ctx.fillText(pageContent?.caption || `Ex Libris — ${author}`, 256, 595);
      ctx.fillText('— 1 —', 256, 655);

    } else if (pageNum === 2 && !isLeft) {
      // Right Page of Opening Spread with Big Title
      ctx.font = 'bold 30px "Playfair Display", serif';
      ctx.fillStyle = '#2c1505';
      ctx.textAlign = 'center';
      ctx.fillText(title, 256, 170);

      ctx.font = 'italic 15px "Playfair Display", serif';
      ctx.fillStyle = '#78350f';
      ctx.fillText(subtitle, 256, 210);

      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(140, 230);
      ctx.lineTo(372, 230);
      ctx.stroke();

      ctx.font = '14px "Playfair Display", serif';
      ctx.fillStyle = '#291809';
      ctx.textAlign = 'left';
      const lines = pageContent?.lines || [
        `By ${author}`,
        "",
        "First Edition • Private Library Collection",
        "",
        "\"To open a book is to step into a new room",
        "of the mind, crafted with intent and imagination.\"",
        "",
        "Read on to discover the chapters ahead."
      ];
      lines.forEach((line, idx) => {
        ctx.fillText(line, 65, 275 + idx * 26);
      });

      // Bottom-right curled turn icon
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(430, 630, 20, Math.PI, Math.PI * 1.5);
      ctx.stroke();

      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.fillStyle = '#92400e';
      ctx.textAlign = 'right';
      ctx.fillText('[C] TURN PAGE ↷', 450, 660);
      ctx.fillText('— 2 —', 256, 655);

    } else {
      ctx.font = 'bold 20px "Playfair Display", serif';
      ctx.fillStyle = '#3f1f0a';
      ctx.textAlign = 'center';
      ctx.fillText(pageContent?.header || `CHAPTER ${Math.ceil(pageNum / 2)}`, 256, 110);

      ctx.font = '14px "Playfair Display", serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#2b190c';
      const lines = pageContent?.lines || [
        "Light defines the geometry of existence.",
        "From the subtle falloff of the lampshade to the sharp",
        "highlights on polished oak, the digital canvas reflects",
        "the warmth of human design.",
        "",
        "Every texture is generated dynamically through code,",
        "blending mathematics and art into a seamless atmosphere.",
        "",
        "Press [X] for previous page, [C] for next page."
      ];
      lines.forEach((l, i) => ctx.fillText(l, 58, 170 + i * 28));

      ctx.textAlign = 'center';
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.fillText(`— ${pageNum} —`, 256, 655);
    }

    const tex = TextureFactory._makeTexture(canvas);
    return tex;
  }

  // Leather Book Cover with Gold Foil & Custom Title / Color
  static createBookCoverTexture(title = 'STORYTELLING', colorHex = '#422006', subtitle = 'A Journey Through Virtual Spaces') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = colorHex || '#422006';
    ctx.fillRect(0, 0, 512, 720);

    // Leather texture grain
    const img = ctx.getImageData(0, 0, 512, 720);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 18;
      img.data[i] = Math.min(255, Math.max(0, img.data[i] + n));
      img.data[i+1] = Math.min(255, Math.max(0, img.data[i+1] + n));
      img.data[i+2] = Math.min(255, Math.max(0, img.data[i+2] + n));
    }
    ctx.putImageData(img, 0, 0);

    // Gold foil borders
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(36, 36, 440, 648);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(48, 48, 416, 624);

    // Title
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 30px "Playfair Display", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const safeTitle = (title && typeof title === 'string') ? title : 'STORYTELLING';
    const words = safeTitle.split(' ');
    let y = 250;
    words.forEach(w => {
      ctx.fillText(w.toUpperCase(), 256, y);
      y += 38;
    });

    ctx.font = 'italic 14px "Playfair Display", serif';
    ctx.fillStyle = '#fde68a';
    ctx.fillText(subtitle || 'Private Library Collection', 256, y + 10);

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(140, y + 34);
    ctx.lineTo(372, y + 34);
    ctx.stroke();

    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('[ CLICK TO READ ]', 256, 560);

    return TextureFactory._makeTexture(canvas);
  }

  // Elegant Wall Clock Dial Face Texture with clean Arabic numerals & tick indices
  static createClockDialTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Warm ivory / parchment dial face
    ctx.fillStyle = '#faf6eb';
    ctx.fillRect(0, 0, 512, 512);

    // Soft radial shading from center
    const grad = ctx.createRadialGradient(256, 256, 120, 256, 256, 250);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.85, 'rgba(245, 238, 222, 1)');
    grad.addColorStop(1, 'rgba(215, 200, 175, 1)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Outer decorative gold circle
    ctx.strokeStyle = '#cca03b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 256, 246, 0, Math.PI * 2);
    ctx.stroke();

    // Secondary inner minute track ring
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(256, 256, 232, 0, Math.PI * 2);
    ctx.stroke();

    // 60 Minute & 12 Hour Ticks
    for (let i = 0; i < 60; i++) {
      const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const isHour = i % 5 === 0;
      const r1 = isHour ? 212 : 224;
      const r2 = 232;

      ctx.strokeStyle = isHour ? '#0f172a' : 'rgba(71, 85, 105, 0.6)';
      ctx.lineWidth = isHour ? 4.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(angle) * r1, 256 + Math.sin(angle) * r1);
      ctx.lineTo(256 + Math.cos(angle) * r2, 256 + Math.sin(angle) * r2);
      ctx.stroke();
    }

    // 12 Numerals
    ctx.font = 'bold 38px "Outfit", "Playfair Display", serif';
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const numbers = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    numbers.forEach((num, idx) => {
      const angle = (idx / 12) * Math.PI * 2 - Math.PI / 2;
      const r = 175;
      const x = 256 + Math.cos(angle) * r;
      const y = 256 + Math.sin(angle) * r;
      ctx.fillText(num.toString(), x, y);
    });

    // Brand / Chronometer text
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('COZY STUDIO', 256, 125);

    ctx.font = 'italic 11px "Playfair Display", serif';
    ctx.fillStyle = '#b45309';
    ctx.fillText('AUTOMATIC • LIVE TIME', 256, 360);

    return TextureFactory._makeTexture(canvas);
  }

  // Digital Ice-Cyan LED Temperature Matrix Display for Split Air Conditioner
  static createAcDisplayTexture(temp = 21, isOn = true) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    // Glossy dark smoked acrylic display panel background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 128);

    if (isOn) {
      // Glowing Ice Cyan Digital Numbers
      ctx.font = 'bold 64px "Outfit", "Inter", sans-serif';
      ctx.fillStyle = '#38bdf8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${temp}°`, 110, 64);

      // Snowflake Cool Icon & Mode
      ctx.font = 'bold 24px "Inter", sans-serif';
      ctx.fillStyle = '#06b6d4';
      ctx.fillText('❄ COOL', 200, 48);

      ctx.font = '600 16px "Inter", sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('AUTO', 200, 80);
    } else {
      ctx.font = 'bold 28px "Inter", sans-serif';
      ctx.fillStyle = 'rgba(100, 116, 139, 0.4)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('STANDBY', 128, 64);
    }

    return TextureFactory._makeTexture(canvas);
  }

  // Dynamic Real-Time Sky Backdrop with Sun/Clouds (Day) or Moon/Stars (Night)
  static createSkyBackdropTexture(hour = new Date().getHours()) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');

    const isNight = hour < 6 || hour >= 19;
    const isSunset = (hour >= 17 && hour < 19) || (hour >= 5 && hour < 6);

    if (isNight) {
      // 1. Deep Midnight Velvet Sky
      const grad = ctx.createLinearGradient(0, 0, 0, 640);
      grad.addColorStop(0, '#030712');
      grad.addColorStop(0.5, '#0b1329');
      grad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 640);

      // Stars
      ctx.fillStyle = '#ffffff';
      for (let s = 0; s < 120; s++) {
        const sx = (Math.sin(s * 99) * 0.5 + 0.5) * 512;
        const sy = (Math.cos(s * 77) * 0.5 + 0.5) * 450;
        const r = (s % 5 === 0) ? 2.0 : (s % 2 === 0 ? 1.4 : 0.8);
        ctx.globalAlpha = 0.4 + (s % 6) * 0.1;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1.0;

      // Glowing Moon
      const mx = 360;
      const my = 150;
      const mr = 52;

      // Moon soft outer aura
      const aura = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 2.8);
      aura.addColorStop(0, 'rgba(224, 242, 254, 0.45)');
      aura.addColorStop(0.5, 'rgba(186, 230, 253, 0.15)');
      aura.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(mx, my, mr * 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Moon disc
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();

      // Moon craters
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(mx - 15, my - 10, 12, 0, Math.PI * 2);
      ctx.arc(mx + 18, my + 14, 16, 0, Math.PI * 2);
      ctx.arc(mx + 8, my - 20, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (isSunset) {
      // 2. Sunset Twilight
      const grad = ctx.createLinearGradient(0, 0, 0, 640);
      grad.addColorStop(0, '#312e81');
      grad.addColorStop(0.35, '#be185d');
      grad.addColorStop(0.7, '#f97316');
      grad.addColorStop(1, '#fde047');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 640);

      // Glowing Dusk Sun
      const sx = 256;
      const sy = 380;
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(sx, sy, 55, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 3. Clear Radiant Daytime Azure Sky
      const grad = ctx.createLinearGradient(0, 0, 0, 640);
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(0.55, '#7dd3fc');
      grad.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 640);

      // Glowing Golden Sun
      const sx = 380;
      const sy = 130;
      const sunAura = ctx.createRadialGradient(sx, sy, 30, sx, sy, 140);
      sunAura.addColorStop(0, 'rgba(254, 240, 138, 0.8)');
      sunAura.addColorStop(0.5, 'rgba(253, 224, 71, 0.25)');
      sunAura.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = sunAura;
      ctx.beginPath();
      ctx.arc(sx, sy, 140, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, 40, 0, Math.PI * 2);
      ctx.fill();

      // Soft Fluffy White Clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      const drawCloud = (cx, cy, s) => {
        ctx.beginPath();
        ctx.arc(cx, cy, 28 * s, 0, Math.PI * 2);
        ctx.arc(cx + 25 * s, cy - 10 * s, 32 * s, 0, Math.PI * 2);
        ctx.arc(cx + 60 * s, cy, 26 * s, 0, Math.PI * 2);
        ctx.arc(cx + 30 * s, cy + 10 * s, 25 * s, 0, Math.PI * 2);
        ctx.fill();
      };
      drawCloud(110, 220, 1.1);
      drawCloud(320, 310, 0.85);
      drawCloud(80, 420, 0.75);
    }

    return TextureFactory._makeTexture(canvas);
  }

  // Curated Procedural Fine-Art Gallery Canvas Prints for Wall Frames
  static createArtworkTexture(themeIndex = 0) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 700;
    const ctx = canvas.getContext('2d');

    // Default fine textured museum paper
    ctx.fillStyle = '#f8f5ee';
    ctx.fillRect(0, 0, 512, 700);

    const theme = themeIndex % 8;

    if (theme === 0) {
      // 0. Bauhaus Minimalist Geometric (Terracotta, Ochre, Navy)
      ctx.fillStyle = '#eddcd2';
      ctx.fillRect(0, 0, 512, 700);

      ctx.fillStyle = '#c2410c'; // Terracotta arch
      ctx.beginPath();
      ctx.arc(256, 360, 160, Math.PI, 0);
      ctx.rect(96, 360, 320, 220);
      ctx.fill();

      ctx.fillStyle = '#d97706'; // Mustard circle
      ctx.beginPath();
      ctx.arc(256, 260, 90, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1e293b'; // Navy disc
      ctx.beginPath();
      ctx.arc(320, 440, 70, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(96, 590);
      ctx.lineTo(416, 590);
      ctx.stroke();

      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.fillText('NO. 01 — BAUHAUS GEOMETRIE', 256, 640);
    } else if (theme === 1) {
      // 1. Botanical Ginkgo Leaf Gold Foil on Sage
      ctx.fillStyle = '#3f4f44'; // Rich Sage Green
      ctx.fillRect(0, 0, 512, 700);

      ctx.strokeStyle = '#cca03b'; // Gold leaf veins
      ctx.lineWidth = 3;
      ctx.fillStyle = 'rgba(204, 160, 59, 0.25)';

      // Fan leaves
      for (let f = 0; f < 3; f++) {
        const cx = 256 + (f - 1) * 70;
        const cy = 340 + f * 50;
        ctx.beginPath();
        ctx.arc(cx, cy, 110, Math.PI * 1.1, Math.PI * 1.9);
        ctx.lineTo(cx, cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, cy + 180);
        ctx.stroke();
      }

      ctx.font = 'italic 16px "Playfair Display", serif';
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'center';
      ctx.fillText('Folium Botanica', 256, 630);
    } else if (theme === 2) {
      // 2. Japanese Fuji Sunrise (Indigo & Rose)
      const grad = ctx.createLinearGradient(0, 0, 0, 700);
      grad.addColorStop(0, '#fbcfe8');
      grad.addColorStop(0.5, '#fde047');
      grad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 700);

      // Crimson Sun
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(256, 260, 95, 0, Math.PI * 2);
      ctx.fill();

      // Fuji Peak
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(256, 220);
      ctx.lineTo(430, 580);
      ctx.lineTo(82, 580);
      ctx.closePath();
      ctx.fill();

      // Snow cap
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(256, 220);
      ctx.lineTo(315, 330);
      ctx.lineTo(285, 310);
      ctx.lineTo(256, 335);
      ctx.lineTo(225, 310);
      ctx.lineTo(197, 330);
      ctx.closePath();
      ctx.fill();

      ctx.font = 'bold 22px "Inter", sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.fillText('富士山 • SUNRISE', 256, 640);
    } else if (theme === 3) {
      // 3. Mid-Century Modernist Archway & Shadows
      ctx.fillStyle = '#f5f0e6';
      ctx.fillRect(0, 0, 512, 700);

      ctx.fillStyle = '#d4a373';
      ctx.beginPath();
      ctx.arc(256, 280, 140, Math.PI, 0);
      ctx.rect(116, 280, 280, 260);
      ctx.fill();

      ctx.fillStyle = '#ccd5ae';
      ctx.beginPath();
      ctx.arc(256, 310, 100, Math.PI, 0);
      ctx.rect(156, 310, 200, 230);
      ctx.fill();

      ctx.fillStyle = '#faedcd';
      ctx.beginPath();
      ctx.arc(256, 340, 60, Math.PI, 0);
      ctx.rect(196, 340, 120, 200);
      ctx.fill();

      ctx.font = '500 13px "JetBrains Mono", monospace';
      ctx.fillStyle = '#8b5a2b';
      ctx.textAlign = 'center';
      ctx.fillText('ARCHITECTURAL FORMS • COPENHAGEN', 256, 630);
    } else if (theme === 4) {
      // 4. Celestial Midnight Constellations
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, 512, 700);

      // Gold Moon Phase
      ctx.fillStyle = '#cca03b';
      ctx.beginPath();
      ctx.arc(256, 260, 80, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(295, 260, 75, 0, Math.PI * 2);
      ctx.fill();

      // Constellation nodes
      const stars = [
        [160, 200], [210, 150], [310, 180], [380, 240],
        [180, 420], [256, 460], [340, 410], [270, 370]
      ];
      ctx.strokeStyle = 'rgba(204, 160, 59, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      stars.forEach(([sx, sy], i) => {
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      stars.forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.font = '600 14px "Inter", sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText('CELESTIAL MAP • URSA MAJOR', 256, 630);
    } else if (theme === 5) {
      // 5. Boho Desert Dunes & Warm Rising Sun
      ctx.fillStyle = '#fae1dd';
      ctx.fillRect(0, 0, 512, 700);

      // Sun
      ctx.fillStyle = '#f4a261';
      ctx.beginPath();
      ctx.arc(256, 290, 110, 0, Math.PI * 2);
      ctx.fill();

      // Dune 1
      ctx.fillStyle = '#e76f51';
      ctx.beginPath();
      ctx.moveTo(0, 420);
      ctx.bezierCurveTo(140, 360, 320, 460, 512, 380);
      ctx.lineTo(512, 700);
      ctx.lineTo(0, 700);
      ctx.closePath();
      ctx.fill();

      // Dune 2
      ctx.fillStyle = '#264653';
      ctx.beginPath();
      ctx.moveTo(0, 500);
      ctx.bezierCurveTo(180, 560, 360, 440, 512, 530);
      ctx.lineTo(512, 700);
      ctx.lineTo(0, 700);
      ctx.closePath();
      ctx.fill();

      ctx.font = 'italic 16px "Playfair Display", serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText('Desert Mirage • Solitude', 256, 640);
    } else if (theme === 6) {
      // 6. Typographic Art "STAY CURIOUS"
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, 512, 700);

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.strokeRect(48, 48, 416, 604);

      ctx.font = '900 48px "Outfit", "Inter", sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.fillText('STAY', 256, 290);
      ctx.fillStyle = '#f59e0b';
      ctx.fillText('CURIOUS', 256, 360);

      ctx.font = '400 14px "JetBrains Mono", monospace';
      ctx.fillStyle = '#a1a1aa';
      ctx.fillText('DESIGN & CODE STUDIO', 256, 440);
      ctx.fillText('EST. 2026', 256, 470);
    } else {
      // 7. Coastal Ocean Mist
      const grad = ctx.createLinearGradient(0, 0, 0, 700);
      grad.addColorStop(0, '#e0f2fe');
      grad.addColorStop(0.4, '#bae6fd');
      grad.addColorStop(0.7, '#0284c7');
      grad.addColorStop(1, '#0369a1');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 700);

      // Waves
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      for (let w = 0; w < 5; w++) {
        ctx.beginPath();
        const wy = 430 + w * 45;
        ctx.moveTo(0, wy);
        ctx.bezierCurveTo(120, wy - 15, 360, wy + 20, 512, wy);
        ctx.lineTo(512, 700);
        ctx.lineTo(0, 700);
        ctx.closePath();
        ctx.fill();
      }

      ctx.font = 'italic 16px "Playfair Display", serif';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.fillText('Ocean Breeze • Pacific Coast', 256, 640);
    }

    return TextureFactory._makeTexture(canvas);
  }

  // Knitted Wool Sweater Texture (Matching reference image beige sweater)
  static createSweaterTexture(color = '#d4c5a9') {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 256, 256);

    // Vertical knit ribs
    ctx.strokeStyle = 'rgba(70, 50, 30, 0.18)';
    ctx.lineWidth = 2;
    for (let x = 0; x < 256; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }

    const tex = TextureFactory._makeTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
  }

  // Detailed studio monitor speaker cone texture with woven Kevlar/composite ridges
  static createSpeakerConeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 512, 512);

    const cx = 256;
    const cy = 256;

    // Radial gradient
    const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 250);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.3, '#334155');
    grad.addColorStop(0.7, '#1e293b');
    grad.addColorStop(0.95, '#090d16');
    grad.addColorStop(1, '#020617');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 250, 0, Math.PI * 2);
    ctx.fill();

    // Concentric embossed acoustic ridges
    for (let r = 35; r <= 230; r += 12) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Woven Kevlar cross-hatch fibers
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.045)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 512; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0); ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i); ctx.lineTo(512, i);
      ctx.stroke();
    }

    const tex = TextureFactory._makeTexture(canvas);
    return tex;
  }

  // Handcrafted Vintage Old Book Page Note inside Bedside Drawer
  static createPaperNoteTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 700;
    const ctx = canvas.getContext('2d');

    // 1. Aged Vintage Book Page Sepia Gradient & Tea-Stain Wash
    const bgGrad = ctx.createRadialGradient(256, 350, 80, 256, 350, 380);
    bgGrad.addColorStop(0, '#fbf5e6'); // Warm creamy aged paper center
    bgGrad.addColorStop(0.65, '#f4ecd0'); // Subtle yellowing
    bgGrad.addColorStop(0.88, '#e5d1a8'); // Amber paper aging
    bgGrad.addColorStop(1, '#cbb382'); // Darkened antique book edges & vignette
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 512, 700);

    // 2. Vintage Paper Grain & Foxing Stains
    ctx.fillStyle = 'rgba(120, 75, 25, 0.04)';
    for (let i = 0; i < 400; i++) {
      const rx = Math.random() * 512;
      const ry = Math.random() * 700;
      const rs = Math.random() * 3 + 1;
      ctx.beginPath();
      ctx.arc(rx, ry, rs, 0, Math.PI * 2);
      ctx.fill();
    }

    // Occasional aged tea/coffee foxing spots
    [ [110, 180, 14], [410, 520, 18], [80, 620, 10], [440, 120, 12], [220, 640, 16] ].forEach(([fx, fy, fr]) => {
      const spotGrad = ctx.createRadialGradient(fx, fy, 2, fx, fy, fr);
      spotGrad.addColorStop(0, 'rgba(160, 100, 40, 0.18)');
      spotGrad.addColorStop(0.7, 'rgba(180, 120, 50, 0.08)');
      spotGrad.addColorStop(1, 'rgba(180, 120, 50, 0)');
      ctx.fillStyle = spotGrad;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Faint Vintage Fountain Pen Lined Rules
    ctx.strokeStyle = 'rgba(180, 140, 95, 0.28)';
    ctx.lineWidth = 1.2;
    for (let y = 160; y < 640; y += 36) {
      ctx.beginPath();
      ctx.moveTo(48, y);
      ctx.lineTo(464, y);
      ctx.stroke();
    }

    // Left Margin Red Ink Vertical Guide (Classic antique manuscript rule)
    ctx.strokeStyle = 'rgba(190, 50, 40, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(85, 40);
    ctx.lineTo(85, 660);
    ctx.stroke();

    // 4. Antique Crimson Wax Seal / Crest Emblem
    const sealX = 256;
    const sealY = 90;
    const sealR = 32;

    const sealGrad = ctx.createRadialGradient(sealX - 8, sealY - 8, 4, sealX, sealY, sealR);
    sealGrad.addColorStop(0, '#dc2626');
    sealGrad.addColorStop(0.7, '#991b1b');
    sealGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = sealGrad;
    ctx.beginPath();
    ctx.arc(sealX, sealY, sealR, 0, Math.PI * 2);
    ctx.fill();

    // Inner embossed stamp ring
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sealX, sealY, sealR - 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#fee2e2';
    ctx.font = 'bold 22px "Cinzel", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', sealX, sealY);

    // 5. Bold Fountain Pen Handcrafted Calligraphy
    // Deep Indian Ink / Midnight Sepia with subtle ink bleed
    ctx.shadowColor = 'rgba(15, 23, 42, 0.4)';
    ctx.shadowBlur = 1.5;

    // Line 1 & 2: “Thank you for visiting my website”
    ctx.fillStyle = '#090d16'; // Deep bold black fountain pen ink
    ctx.font = 'bold 36px "Caveat", "Dancing Script", "Playfair Display", cursive, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    ctx.fillText('“Thank you for visiting', 256, 235);
    ctx.fillText('my website”', 256, 285);

    // Vintage Quill Flourish Divider
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(170, 340);
    ctx.bezierCurveTo(220, 330, 292, 350, 342, 340);
    ctx.stroke();

    // Line 3: "by Sivaprasad" (Bold Calligraphic signature)
    ctx.fillStyle = '#1e1b4b'; // Deep royal fountain pen blue/black
    ctx.font = 'bold 38px "Caveat", "Dancing Script", cursive, serif';
    ctx.fillText('by Sivaprasad', 256, 420);

    // Line 4: "@roystek" (Modernist bold author stamp)
    ctx.fillStyle = '#1d4ed8'; // Vintage Indigo ink
    ctx.font = '700 28px "Outfit", "JetBrains Mono", sans-serif';
    ctx.fillText('@roystek', 256, 495);

    // Decorative Book Page Number at Bottom
    ctx.fillStyle = '#78350f';
    ctx.font = 'italic 16px "Crimson Pro", "Playfair Display", serif';
    ctx.fillText('— page 248 —', 256, 655);

    const tex = TextureFactory._makeTexture(canvas);
    return tex;
  }

  // =========================================================================
  // ADVANCED BLENDER-QUALITY PBR NORMAL & DISPLACEMENT MAP GENERATORS
  // =========================================================================

  // Photorealistic Woven Textile Normal Map (RGB Tangent Space)
  static createFabricNormalMap() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.createImageData(512, 512);
    const data = imgData.data;

    // Cross-weave thread frequency
    const freq = 0.35;
    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 512; x++) {
        const idx = (y * 512 + x) * 4;
        // Woven cross threads height perturbation
        const warp = Math.sin(x * freq) * Math.cos(y * freq * 0.5);
        const weft = Math.sin(y * freq) * Math.cos(x * freq * 0.5);
        const height = warp - weft;

        // Compute slope gradients dx and dy
        const dx = (Math.cos(x * freq) * freq * Math.cos(y * freq * 0.5)) * 0.45;
        const dy = (Math.cos(y * freq) * freq * Math.cos(x * freq * 0.5)) * 0.45;

        // Normalize tangent space normal vector (nx, ny, nz)
        const nz = 1.0;
        const len = Math.sqrt(dx * dx + dy * dy + nz * nz);
        const nx = (-dx / len);
        const ny = (-dy / len);
        const nNormZ = (nz / len);

        // Map from [-1, 1] to [0, 255] RGB normal map encoding
        data[idx] = Math.floor((nx * 0.5 + 0.5) * 255);     // Red (X)
        data[idx + 1] = Math.floor((ny * 0.5 + 0.5) * 255); // Green (Y)
        data[idx + 2] = Math.floor((nNormZ * 0.5 + 0.5) * 255); // Blue (Z)
        data[idx + 3] = 255; // Alpha
      }
    }
    ctx.putImageData(imgData, 0, 0);

    const tex = TextureFactory._makeTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    return tex;
  }

  // Organic Wood Grain PBR Normal Map
  static createWoodNormalMap() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const imgData = ctx.createImageData(512, 512);
    const data = imgData.data;

    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 512; x++) {
        const idx = (y * 512 + x) * 4;
        // Directional wood fiber ripples
        const fiber = Math.sin(x * 0.08 + Math.sin(y * 0.015) * 4.0) * 0.6;
        const grain = Math.sin(x * 0.25) * 0.2;
        const dx = (Math.cos(x * 0.08) * 0.08 + Math.cos(x * 0.25) * 0.05) * 0.8;
        const dy = (Math.cos(y * 0.015) * 0.015) * 0.3;

        const nz = 1.0;
        const len = Math.sqrt(dx * dx + dy * dy + nz * nz);
        data[idx] = Math.floor(((-dx / len) * 0.5 + 0.5) * 255);
        data[idx + 1] = Math.floor(((-dy / len) * 0.5 + 0.5) * 255);
        data[idx + 2] = Math.floor(((nz / len) * 0.5 + 0.5) * 255);
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);

    const tex = TextureFactory._makeTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
  }

  // Diamond Tufted Upholstery Headboard Texture (with deep fold shadows & ambient occlusion)
  static createTuftedHeadboardTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Base warm cream fabric
    ctx.fillStyle = '#e8dfcd';
    ctx.fillRect(0, 0, 1024, 1024);

    // Diamond grid seams and deep shadows
    const stepX = 128;
    const stepY = 128;

    // Diamond diagonal shadow creases
    ctx.lineWidth = 4;
    for (let x = -1024; x <= 2048; x += stepX) {
      // Diagonal down-right
      ctx.strokeStyle = 'rgba(70, 50, 30, 0.22)';
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 1024, 1024);
      ctx.stroke();

      // Diagonal down-left
      ctx.strokeStyle = 'rgba(70, 50, 30, 0.22)';
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - 1024, 1024);
      ctx.stroke();
    }

    // Tufting button depressions & radial ambient occlusion gradients
    for (let y = 0; y <= 1024; y += stepY) {
      for (let x = 0; x <= 1024; x += stepX) {
        const offset = ((y / stepY) % 2 === 1) ? stepX / 2 : 0;
        const bx = (x + offset) % 1024;
        const by = y;

        // Soft radial shadow depression
        const grad = ctx.createRadialGradient(bx, by, 4, bx, by, 48);
        grad.addColorStop(0, 'rgba(50, 30, 10, 0.45)');
        grad.addColorStop(0.3, 'rgba(80, 55, 25, 0.25)');
        grad.addColorStop(0.7, 'rgba(120, 90, 45, 0.08)');
        grad.addColorStop(1, 'rgba(120, 90, 45, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(bx, by, 48, 0, Math.PI * 2);
        ctx.fill();

        // Button center button highlight
        const btnGrad = ctx.createRadialGradient(bx - 2, by - 2, 1, bx, by, 8);
        btnGrad.addColorStop(0, '#f5efe0');
        btnGrad.addColorStop(0.8, '#b8a688');
        btnGrad.addColorStop(1, '#685038');
        ctx.fillStyle = btnGrad;
        ctx.beginPath();
        ctx.arc(bx, by, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Micro fabric noise
    ctx.fillStyle = 'rgba(0, 0, 0, 0.03)';
    for (let i = 0; i < 20000; i++) {
      ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 1.5, 1.5);
    }

    const tex = TextureFactory._makeTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  // Realistic Cable-Knit Sweater Pattern Texture
  static createKnitSweaterTexture(baseColor = '#9a3412') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 512, 512);

    // Ribbed vertical knit columns
    const colW = 16;
    for (let x = 0; x < 512; x += colW) {
      // Column shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      ctx.fillRect(x, 0, colW * 0.45, 512);

      // Column highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(x + colW * 0.45, 0, colW * 0.55, 512);

      // Interlocking knit V-stitches
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.lineWidth = 1.5;
      for (let y = 0; y < 512; y += 12) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + colW / 2, y + 6);
        ctx.lineTo(x + colW, y);
        ctx.stroke();
      }
    }

    const tex = TextureFactory._makeTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  // Realistic Denim Twill Weave Texture
  static createDenimFabricTexture(color = '#1e3a8a') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 512, 512);

    // Diagonal twill white warp threads
    ctx.strokeStyle = 'rgba(230, 240, 255, 0.22)';
    ctx.lineWidth = 1.2;
    for (let d = -512; d <= 1024; d += 6) {
      ctx.beginPath();
      ctx.moveTo(d, 0);
      ctx.lineTo(d + 512, 512);
      ctx.stroke();
    }

    // Subtle stone-washed fading gradient
    const washGrad = ctx.createRadialGradient(256, 256, 40, 256, 256, 280);
    washGrad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
    washGrad.addColorStop(1, 'rgba(0, 0, 0, 0.15)');
    ctx.fillStyle = washGrad;
    ctx.fillRect(0, 0, 512, 512);

    const tex = TextureFactory._makeTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
  }
}
