window.Tejedora = window.Tejedora || {};

Tejedora.Tileset = {
  _tileCache: {},
  _propCache: {},

  init() {
    this._buildBaseTiles();
    this._buildProps();
  },

  getTile(key) {
    return this._tileCache[key] || this._tileCache['grass_0'];
  },

  getProp(key) {
    return this._propCache[key];
  },

  _makeTile(key, fn) {
    const { canvas, ctx } = Tejedora.PixelRenderer.createCanvas(16, 16);
    fn(ctx);
    this._tileCache[key] = canvas;
  },

  _makeProp(key, w, h, fn) {
    const { canvas, ctx } = Tejedora.PixelRenderer.createCanvas(w, h);
    fn(ctx, w, h);
    this._propCache[key] = canvas;
  },

  _buildBaseTiles() {
    const px = (ctx, x, y, c, w = 1, h = 1) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };

    // 4 Grass variations (never flat!)
    for (let v = 0; v < 4; v++) {
      this._makeTile(`grass_${v}`, (ctx) => {
        px(ctx, 0, 0, '#629c44', 16, 16);
        // Subtle texture noise
        const patches = [
          [1, 2], [5, 0], [11, 3], [14, 7], [3, 9], [8, 12], [12, 14], [0, 14]
        ];
        patches.forEach(([bx, by], idx) => {
          const x = (bx + v * 3) % 15;
          const y = (by + v * 5) % 15;
          px(ctx, x, y, idx % 2 === 0 ? '#558c3a' : '#70ab50', 2, 1);
        });
        // Pixel grass tufts
        const tufts = v === 0 ? [[3, 4], [11, 10]]
          : v === 1 ? [[6, 3], [13, 13], [2, 12]]
          : v === 2 ? [[9, 6], [4, 13]]
          : [[2, 2], [12, 5], [7, 11]];
        tufts.forEach(([tx, ty]) => {
          px(ctx, tx, ty, '#46782e', 1, 2);
          px(ctx, tx + 1, ty - 1, '#82bf5c', 1, 2);
          px(ctx, tx + 2, ty, '#46782e', 1, 2);
        });
        // Occasional tiny wildflower on variant 3
        if (v === 3) {
          px(ctx, 10, 4, '#fff199', 1, 1);
          px(ctx, 9, 4, '#f79ab8', 1, 1);
          px(ctx, 11, 4, '#f79ab8', 1, 1);
          px(ctx, 10, 3, '#f79ab8', 1, 1);
          px(ctx, 10, 5, '#46782e', 1, 1);
        }
      });
    }

    // Lush Wildflower Meadow Tile
    this._makeTile('grass_flower', (ctx) => {
      ctx.drawImage(this._tileCache['grass_1'], 0, 0);
      const fl = [
        [3, 4, '#ff8aa8', '#ffe36b'],
        [11, 6, '#8ac7ff', '#ffffff'],
        [6, 12, '#ffe066', '#d97e26']
      ];
      fl.forEach(([fx, fy, petal, center]) => {
        px(ctx, fx, fy + 1, '#3d6e29', 1, 2);
        px(ctx, fx - 1, fy, petal, 1, 1);
        px(ctx, fx + 1, fy, petal, 1, 1);
        px(ctx, fx, fy - 1, petal, 1, 1);
        px(ctx, fx, fy + 1, petal, 1, 1);
        px(ctx, fx, fy, center, 1, 1);
      });
    });

    // Dirt Path (warm earthy path with pebbles & mottled shading)
    for (let v = 0; v < 2; v++) {
      this._makeTile(`dirt_${v}`, (ctx) => {
        px(ctx, 0, 0, '#cca166', 16, 16);
        px(ctx, 1, 1, '#bf9258', 3, 2);
        px(ctx, 9, 3, '#d9b177', 4, 2);
        px(ctx, 4, 9, '#d9b177', 3, 2);
        px(ctx, 11, 12, '#b88b51', 3, 2);
        if (v === 0) {
          px(ctx, 6, 5, '#9e7544', 2, 1);
          px(ctx, 13, 8, '#e3be86', 1, 1);
        } else {
          px(ctx, 3, 13, '#9e7544', 2, 1);
          px(ctx, 10, 6, '#8f693e', 1, 1);
        }
      });
    }

    // Cobblestone Plaza (detailed village paving)
    this._makeTile('cobble', (ctx) => {
      px(ctx, 0, 0, '#6e655d', 16, 16); // mortar
      const stones = [
        [1, 1, 6, 6, '#a3998e', '#bdb3a8', '#857b71'],
        [8, 1, 7, 5, '#998f84', '#b0a69b', '#7d7369'],
        [1, 8, 4, 7, '#948a7f', '#aba196', '#786e64'],
        [6, 7, 9, 4, '#aba196', '#c2b8ad', '#877e74'],
        [6, 12, 5, 3, '#9c9287', '#b3a99e', '#7d7369'],
        [12, 12, 3, 3, '#91877c', '#a89e93', '#756c62']
      ];
      stones.forEach(([x, y, w, h, body, hi, sh]) => {
        px(ctx, x, y, body, w, h);
        px(ctx, x, y, hi, w - 1, 1);
        px(ctx, x, y, hi, 1, h - 1);
        px(ctx, x + 1, y + h - 1, sh, w - 1, 1);
        px(ctx, x + w - 1, y + 1, sh, 1, h - 1);
      });
    });

    // Animated Water (2 frames)
    for (let f = 0; f < 2; f++) {
      this._makeTile(`water_${f}`, (ctx) => {
        px(ctx, 0, 0, '#3e84b5', 16, 16);
        px(ctx, 0, 3, '#4993c7', 16, 3);
        px(ctx, 0, 10, '#4993c7', 16, 3);
        const shift = f * 4;
        px(ctx, (2 + shift) % 14, 4, '#7ac2eb', 4, 1);
        px(ctx, (9 + shift) % 14, 11, '#7ac2eb', 4, 1);
        px(ctx, (4 + shift) % 14, 4, '#d9f3ff', 1, 1);
        px(ctx, (11 + shift) % 14, 11, '#d9f3ff', 1, 1);
        px(ctx, (6 - shift + 16) % 14, 8, '#326f9c', 3, 1);
      });
    }

    // Wooden Plank Bridge
    this._makeTile('bridge', (ctx) => {
      px(ctx, 0, 0, '#54331d', 16, 16);
      // Top & bottom rail
      px(ctx, 0, 0, '#784829', 16, 2);
      px(ctx, 0, 1, '#9c633b', 16, 1);
      px(ctx, 0, 14, '#784829', 16, 2);
      // Vertical planks
      for (let x = 0; x < 16; x += 4) {
        px(ctx, x, 2, '#996039', 3, 12);
        px(ctx, x + 1, 3, '#ad7045', 1, 10);
        px(ctx, x + 1, 3, '#3b2114', 1, 1);
        px(ctx, x + 1, 12, '#3b2114', 1, 1);
      }
    });

    // Garden Soil
    this._makeTile('soil', (ctx) => {
      px(ctx, 0, 0, '#784f32', 16, 16);
      for (let y = 2; y < 15; y += 4) {
        px(ctx, 1, y, '#593720', 14, 2);
        px(ctx, 2, y - 1, '#8c5f3e', 12, 1);
      }
    });

    // Interior Wood Plank Floor (cozy honey oak)
    this._makeTile('floor_wood', (ctx) => {
      px(ctx, 0, 0, '#824f29', 16, 16);
      for (let x = 0; x < 16; x += 4) {
        px(ctx, x, 0, '#c78548', 3, 16);
        px(ctx, x + 1, 1, '#d69758', 1, 14);
        // Horizontal board joints staggered
        const jointY = x % 8 === 0 ? 5 : 11;
        px(ctx, x, jointY, '#6e401e', 3, 1);
        px(ctx, x + 1, jointY + 2, '#b37137', 1, 2);
      }
    });

    // Interior Striped Wall
    this._makeTile('wall_interior', (ctx) => {
      px(ctx, 0, 0, '#f2cc79', 16, 16);
      for (let x = 0; x < 16; x += 4) {
        px(ctx, x, 0, '#dfb056', 2, 16);
      }
      // Top molding & bottom wooden trim
      px(ctx, 0, 0, '#6e3d21', 16, 2);
      px(ctx, 0, 2, '#9e5d34', 16, 1);
      px(ctx, 0, 13, '#824b28', 16, 3);
      px(ctx, 0, 13, '#b57245', 16, 1);
    });

    // Interior Ornate Woven Rug
    this._makeTile('rug', (ctx) => {
      px(ctx, 0, 0, '#a64138', 16, 16);
      px(ctx, 1, 1, '#d9a452', 14, 14);
      px(ctx, 2, 2, '#8c3028', 12, 12);
      px(ctx, 5, 5, '#d9a452', 6, 6);
      px(ctx, 6, 6, '#b84c42', 4, 4);
      px(ctx, 7, 7, '#f5d78c', 2, 2);
    });
  },

  _buildProps() {
    const px = (ctx, x, y, c, w = 1, h = 1) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };

    // Fence horizontal & vertical
    this._makeProp('fence_h', 16, 16, (ctx) => {
      px(ctx, 1, 5, '#3b2114', 14, 3);
      px(ctx, 1, 6, '#9e663b', 14, 2);
      px(ctx, 1, 10, '#3b2114', 14, 3);
      px(ctx, 1, 11, '#8a552e', 14, 2);
      px(ctx, 2, 2, '#3b2114', 4, 13);
      px(ctx, 3, 3, '#b57848', 2, 11);
      px(ctx, 10, 2, '#3b2114', 4, 13);
      px(ctx, 11, 3, '#b57848', 2, 11);
    });

    // Lush Bush (multi-shaded pixel foliage, NOT a plain circle)
    this._makeProp('bush', 16, 16, (ctx) => {
      px(ctx, 2, 12, 'rgba(20,35,15,0.35)', 12, 3);
      const m = [
        '....oooooooo....',
        '..oolllllllloo..',
        '.ollllGGGGllggo.',
        'olllGGGGGGGGgggo',
        'olGGGGGGGGddgggo',
        'ogGGGGGGddddddgo',
        'oggggddddddddggo',
        '.oggddddddddddo.',
        '..oooooooooooo..'
      ];
      Tejedora.PixelRenderer.drawMatrix(ctx, m, {
        o: '#223d1b', l: '#89c45a', G: '#5c9c3d', g: '#447a2d', d: '#315921'
      }, 0, 4);
      // Tiny berries/flowers
      px(ctx, 5, 7, '#f595b2', 1, 1);
      px(ctx, 10, 8, '#f595b2', 1, 1);
      px(ctx, 7, 10, '#ffe375', 1, 1);
    });

    // Decorative Rock
    this._makeProp('rock', 16, 16, (ctx) => {
      px(ctx, 2, 12, 'rgba(20,25,18,0.35)', 12, 3);
      const m = [
        '....ooooooo.....',
        '..oohhhhhlloo...',
        '.ohhhllllllggo..',
        '.ohllllllllggo..',
        'olllllgggggggdo.',
        'ogggggddddddddo.',
        '.ooooooooooooo..'
      ];
      Tejedora.PixelRenderer.drawMatrix(ctx, m, {
        o: '#2c2f36', h: '#cfd4db', l: '#a6adb8', g: '#7d8491', d: '#585e6b'
      }, 0, 6);
    });

    // Lamppost
    this._makeProp('lamp', 16, 32, (ctx) => {
      px(ctx, 5, 28, 'rgba(0,0,0,0.3)', 6, 3);
      px(ctx, 6, 24, '#363940', 4, 6);
      px(ctx, 7, 10, '#4f545e', 2, 15);
      px(ctx, 5, 4, '#2a2d33', 6, 7);
      px(ctx, 6, 5, '#ffe885', 4, 5);
      px(ctx, 7, 6, '#fff9d1', 2, 3);
      px(ctx, 4, 3, '#2a2d33', 8, 2);
      px(ctx, 6, 2, '#4f545e', 4, 1);
    });

    // Wooden Bench
    this._makeProp('bench', 32, 16, (ctx) => {
      px(ctx, 2, 13, 'rgba(0,0,0,0.3)', 28, 3);
      px(ctx, 3, 2, '#3b2114', 26, 5);
      px(ctx, 4, 3, '#a86c3e', 24, 3);
      px(ctx, 2, 8, '#3b2114', 28, 4);
      px(ctx, 3, 9, '#bd7c4a', 26, 2);
      px(ctx, 5, 11, '#3b2114', 3, 4);
      px(ctx, 24, 11, '#3b2114', 3, 4);
    });

    // Stone Well (Pozo) 32x32
    this._makeProp('well', 32, 32, (ctx) => {
      px(ctx, 4, 26, 'rgba(0,0,0,0.3)', 24, 5);
      // Posts
      px(ctx, 6, 7, '#4a2916', 3, 14);
      px(ctx, 23, 7, '#4a2916', 3, 14);
      px(ctx, 7, 8, '#8a522e', 1, 12);
      px(ctx, 24, 8, '#8a522e', 1, 12);
      // Stone base
      px(ctx, 5, 17, '#47433e', 22, 12);
      px(ctx, 6, 18, '#8c857b', 20, 10);
      px(ctx, 7, 17, '#4b92c2', 18, 4); // water surface inside
      px(ctx, 9, 18, '#8cd0f5', 6, 1);
      // Stone blocks
      for (let x = 7; x < 24; x += 5) {
        px(ctx, x, 22, '#aba398', 4, 3);
        px(ctx, x + 2, 25, '#736c63', 4, 2);
      }
      // Roof
      px(ctx, 3, 3, '#3b2114', 26, 6);
      px(ctx, 4, 4, '#a64d38', 24, 4);
      px(ctx, 6, 2, '#bd5c44', 20, 2);
      // Rope & Bucket
      px(ctx, 15, 9, '#c9a66b', 2, 6);
      px(ctx, 13, 14, '#6e4023', 6, 4);
      px(ctx, 14, 15, '#9e623a', 4, 2);
    });

    // Wooden Loom (Telar) 32x32
    this._makeProp('loom', 32, 32, (ctx) => {
      px(ctx, 3, 27, 'rgba(0,0,0,0.32)', 26, 4);
      // Main wooden frame
      px(ctx, 4, 6, '#3b2114', 24, 23);
      px(ctx, 5, 7, '#995c34', 3, 21);
      px(ctx, 24, 7, '#995c34', 3, 21);
      px(ctx, 5, 7, '#b57245', 22, 3);
      px(ctx, 5, 22, '#824b28', 22, 3);
      // Hollow middle
      px(ctx, 8, 10, '#f6e7c8', 16, 12); // clear background? wait - draw transparent inside!
      ctx.clearRect(8, 10, 16, 12);
      // Vertical warp threads
      for (let x = 9; x <= 22; x += 2) {
        px(ctx, x, 10, '#f5eedc', 1, 12);
      }
      // Half-woven colorful scarf band!
      px(ctx, 8, 15, '#c94c4c', 16, 6);
      px(ctx, 8, 17, '#f0b86e', 16, 2);
      // Wooden beater bar & shuttle
      px(ctx, 7, 13, '#6e3d21', 18, 2);
      px(ctx, 18, 14, '#d99e5b', 5, 2);
      // Yarn basket on side
      px(ctx, 25, 22, '#6b3e26', 6, 6);
      px(ctx, 26, 21, '#e87fa4', 3, 3);
      px(ctx, 28, 22, '#7ac2eb', 2, 2);
    });

    // Comedero (Empty & Full)
    ['empty', 'full'].forEach((st) => {
      this._makeProp(`comedero_${st}`, 32, 16, (ctx) => {
        px(ctx, 2, 13, 'rgba(0,0,0,0.3)', 28, 3);
        px(ctx, 2, 4, '#3b2114', 28, 10);
        px(ctx, 3, 5, '#8c5430', 26, 8);
        px(ctx, 5, 6, '#4f2c16', 22, 4);
        if (st === 'full') {
          px(ctx, 5, 4, '#e6c149', 22, 5);
          px(ctx, 7, 3, '#f7db72', 8, 2);
          px(ctx, 17, 3, '#f7db72', 7, 2);
          px(ctx, 9, 6, '#ba9325', 14, 2);
        }
      });
    });

    // Bebedero (Empty & Full)
    ['empty', 'full'].forEach((st) => {
      this._makeProp(`bebedero_${st}`, 32, 16, (ctx) => {
        px(ctx, 2, 13, 'rgba(0,0,0,0.3)', 28, 3);
        px(ctx, 2, 4, '#36383d', 28, 10);
        px(ctx, 3, 5, '#7a7e87', 26, 8);
        px(ctx, 5, 6, '#474a52', 22, 4);
        if (st === 'full') {
          px(ctx, 5, 6, '#3f8ec4', 22, 4);
          px(ctx, 7, 7, '#8ad5ff', 6, 1);
          px(ctx, 16, 8, '#d4f2ff', 5, 1);
        }
      });
    });

    // Order Board (Tablón de Pedidos)
    this._makeProp('order_board', 32, 32, (ctx) => {
      px(ctx, 4, 27, 'rgba(0,0,0,0.3)', 24, 4);
      px(ctx, 6, 18, '#4a2916', 4, 11);
      px(ctx, 22, 18, '#4a2916', 4, 11);
      px(ctx, 2, 4, '#3b2114', 28, 18);
      px(ctx, 4, 6, '#ad7242', 24, 14);
      // Pinned paper notices
      px(ctx, 6, 8, '#fff2d1', 6, 7);
      px(ctx, 8, 7, '#c94c4c', 2, 2);
      px(ctx, 14, 7, '#fff7e0', 6, 8);
      px(ctx, 16, 6, '#497a9c', 2, 2);
      px(ctx, 21, 9, '#f5e1b3', 5, 6);
      px(ctx, 23, 8, '#5ca342', 2, 2);
    });

    // Market Sale Stall (Puesto de Venta)
    this._makeProp('sale_stall', 32, 32, (ctx) => {
      px(ctx, 2, 28, 'rgba(0,0,0,0.3)', 28, 4);
      // Counter
      px(ctx, 3, 18, '#3b2114', 26, 11);
      px(ctx, 4, 19, '#a6683a', 24, 9);
      px(ctx, 4, 18, '#d49a61', 24, 2);
      // Displays on counter
      px(ctx, 6, 15, '#c94c4c', 5, 3);
      px(ctx, 13, 15, '#497a9c', 5, 3);
      px(ctx, 20, 15, '#f2c641', 5, 3);
      // Posts & Striped Awning
      px(ctx, 4, 7, '#4a2916', 2, 12);
      px(ctx, 26, 7, '#4a2916', 2, 12);
      for (let x = 2; x < 30; x += 4) {
        px(ctx, x, 3, (x / 4) % 2 === 0 ? '#c94c4c' : '#fff2d6', 4, 7);
      }
      px(ctx, 2, 2, '#3b2114', 28, 2);
    });

    // Storage Chest (Baúl)
    this._makeProp('chest', 16, 16, (ctx) => {
      px(ctx, 1, 13, 'rgba(0,0,0,0.3)', 14, 3);
      px(ctx, 1, 3, '#3b2114', 14, 11);
      px(ctx, 2, 4, '#a66535', 12, 9);
      px(ctx, 2, 8, '#3b2114', 12, 1);
      px(ctx, 6, 7, '#f2c641', 4, 3);
    });

    // Wooden Signpost (Letrero)
    this._makeProp('signpost', 16, 20, (ctx) => {
      px(ctx, 5, 16, 'rgba(0,0,0,0.3)', 6, 3);
      px(ctx, 6, 10, '#3b2114', 4, 8);
      px(ctx, 7, 11, '#8a522d', 2, 7);
      px(ctx, 1, 2, '#3b2114', 14, 9);
      px(ctx, 2, 3, '#c78c52', 12, 7);
      px(ctx, 4, 5, '#6e3d21', 8, 1);
      px(ctx, 4, 7, '#6e3d21', 6, 1);
    });

    // Exterior Buildings!
    this._buildBuildings();
    // Interior Furniture!
    this._buildInteriorFurniture();
  },

  _buildBuildings() {
    const drawHouse = (key, w, h, roofMain, roofHi, roofSh, wallMain, wallSh, signType) => {
      this._makeProp(key, w, h, (ctx) => {
        const px = (x, y, c, pw = 1, ph = 1) => {
          ctx.fillStyle = c;
          ctx.fillRect(x, y, pw, ph);
        };
        // Shadow
        px(3, h - 5, 'rgba(15, 10, 5, 0.35)', w - 6, 5);
        // Stone Foundation & Walls
        const wallY = Math.floor(h * 0.45);
        px(4, wallY, '#3b2114', w - 8, h - wallY - 3);
        px(5, wallY, wallMain, w - 10, h - wallY - 6);
        px(5, h - 9, '#7a756c', w - 10, 5); // stone base
        px(5, wallY, wallSh, w - 10, 4); // roof eave shadow
        // Timber vertical beams
        px(5, wallY, '#61381e', 3, h - wallY - 5);
        px(w - 8, wallY, '#61381e', 3, h - wallY - 5);

        // Chimney on right
        px(w - 18, 2, '#3b2114', 10, 20);
        px(w - 17, 3, '#8f4739', 8, 18);
        px(w - 17, 5, '#6b3227', 4, 2);
        px(w - 13, 9, '#6b3227', 4, 2);

        // Pitched Shingled Roof
        const roofH = wallY + 4;
        px(1, 10, '#3b2114', w - 2, roofH - 10);
        for (let y = 11; y < roofH - 1; y += 4) {
          px(2, y, roofMain, w - 4, 3);
          px(2, y, roofHi, w - 4, 1);
          px(2, y + 3, roofSh, w - 4, 1);
        }
        // Roof gable trim
        px(4, 6, roofMain, w - 8, 5);
        px(8, 4, roofHi, w - 16, 3);

        // Front Door (centered)
        const doorX = Math.floor(w / 2) - 7;
        const doorY = h - 22;
        px(doorX, doorY, '#3b2114', 14, 18);
        px(doorX + 1, doorY + 1, '#784624', 12, 16);
        px(doorX + 3, doorY + 3, '#8f552d', 8, 6);
        px(doorX + 10, doorY + 9, '#f2c641', 2, 2);

        // Warm Glowing Windows + Flower Boxes
        [10, w - 22].forEach((wx) => {
          if (Math.abs(wx - doorX) < 10) return;
          const wy = wallY + 7;
          px(wx, wy, '#3b2114', 12, 12);
          px(wx + 1, wy + 1, '#ffe38f', 10, 10);
          px(wx + 5, wy + 1, '#5e341c', 2, 10);
          px(wx + 1, wy + 5, '#5e341c', 10, 2);
          // Flower box
          px(wx - 1, wy + 11, '#5e341c', 14, 4);
          px(wx + 1, wy + 10, '#4f8f3d', 10, 2);
          px(wx + 2, wy + 9, '#f27999', 2, 2);
          px(wx + 7, wy + 9, '#ffe366', 2, 2);
        });

        // Shop Awning if store
        if (signType === 'shop') {
          for (let x = 6; x < w - 6; x += 6) {
            px(x, wallY + 3, ((x / 6) % 2 === 0) ? '#c94c4c' : '#fff3d6', 6, 7);
          }
          px(6, wallY + 2, '#3b2114', w - 12, 2);
        }
      });
    };

    // Protagonist Cottage (5 tiles wide x 4 tall = 80x64)
    drawHouse('cottage', 80, 64, '#b8543d', '#d66d54', '#853827', '#f0dec0', '#ccb48e', 'home');
    // Village Shop "La Espiga Dorada" (6 tiles x 5 tall = 96x80)
    drawHouse('shop_building', 96, 80, '#c4643b', '#e08053', '#914323', '#f5e6cb', '#d4be98', 'shop');
    // Neighbor houses (4 tiles x 4 tall = 64x64)
    drawHouse('house_blue', 64, 64, '#4b6c8f', '#658bb3', '#344c66', '#e8dfd1', '#c7bca9');
    drawHouse('house_green', 64, 64, '#4e7d4b', '#699e65', '#365934', '#eddab9', '#c9b38d');
    drawHouse('house_bakery', 80, 64, '#a64d59', '#c46874', '#78323c', '#f5e3c8', '#cfb896');
    drawHouse('house_elder', 80, 64, '#7d5b42', '#997254', '#573d2b', '#ebe0cc', '#c7b9a1');

    // Barn Lv1 (96x80) & Lv2/3 (with extended stone/timber annex)
    [1, 2, 3].forEach((lv) => {
      this._makeProp(`barn_lv${lv}`, 96, 80, (ctx) => {
        const px = (x, y, c, w = 1, h = 1) => {
          ctx.fillStyle = c;
          ctx.fillRect(x, y, w, h);
        };
        px(4, 74, 'rgba(0,0,0,0.35)', 88, 6);
        // Barn walls
        px(6, 32, '#3b2114', 84, 44);
        px(8, 34, lv >= 3 ? '#8c7d70' : '#9c4338', 80, 40);
        // Vertical planks
        for (let x = 12; x < 84; x += 6) {
          px(x, 34, lv >= 3 ? '#75685d' : '#803229', 1, 40);
        }
        // Barn Roof
        px(2, 10, '#3b2114', 92, 26);
        for (let y = 12; y < 34; y += 4) {
          px(4, y, lv >= 2 ? '#594233' : '#73442a', 88, 3);
          px(4, y, lv >= 2 ? '#785a47' : '#8f5839', 88, 1);
        }
        // Double Barn Doors
        px(32, 46, '#3b2114', 32, 30);
        px(34, 48, '#a66537', 13, 27);
        px(49, 48, '#a66537', 13, 27);
        px(35, 50, '#784421', 11, 2);
        px(35, 70, '#784421', 11, 2);
        px(50, 50, '#784421', 11, 2);
        px(50, 70, '#784421', 11, 2);
        // Hayloft window
        px(41, 20, '#3b2114', 14, 12);
        px(43, 22, '#e3be49', 10, 8);
        // Visual badge for upgraded barn
        if (lv >= 2) {
          px(10, 48, '#e3be49', 14, 8); // hay bale outside
          px(72, 48, '#e3be49', 14, 8);
        }
      });
    });
  },

  _buildInteriorFurniture() {
    const px = (ctx, x, y, c, w = 1, h = 1) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };

    // Cozy Quilt Bed (24x32)
    this._makeProp('bed', 24, 32, (ctx) => {
      px(ctx, 2, 28, 'rgba(0,0,0,0.28)', 20, 4);
      px(ctx, 2, 2, '#3b2114', 20, 28);
      px(ctx, 3, 3, '#8f522d', 18, 6); // headboard
      px(ctx, 4, 9, '#fff7e6', 16, 7); // pillow
      px(ctx, 5, 10, '#e8dcc5', 14, 4);
      px(ctx, 3, 15, '#b84942', 18, 13); // quilt
      px(ctx, 5, 17, '#e09d4a', 14, 9);
      px(ctx, 7, 19, '#b84942', 10, 5);
    });

    // Fireplace (32x40)
    [0, 1].forEach((f) => {
      this._makeProp(`fireplace_${f}`, 32, 40, (ctx) => {
        px(ctx, 2, 36, 'rgba(0,0,0,0.3)', 28, 4);
        px(ctx, 6, 0, '#3b2114', 20, 16); // chimney pipe
        px(ctx, 8, 0, '#8c4e3e', 16, 16);
        px(ctx, 2, 14, '#3b2114', 28, 24);
        px(ctx, 4, 16, '#9e5846', 24, 20);
        // Brick details
        px(ctx, 5, 18, '#b86e5a', 6, 3);
        px(ctx, 13, 18, '#b86e5a', 6, 3);
        px(ctx, 21, 18, '#b86e5a', 6, 3);
        // Hearth opening
        px(ctx, 8, 23, '#211510', 16, 13);
        // Animated fire
        px(ctx, 10, 32, '#593319', 12, 3); // logs
        px(ctx, 11, 27 + f, '#e8612c', 10, 6);
        px(ctx, 13, 25 - f, '#f7ae39', 6, 6);
        px(ctx, 14, 28, '#fff299', 4, 3);
      });
    });

    // Sunny Window (20x24)
    this._makeProp('window_sunny', 20, 24, (ctx) => {
      px(ctx, 2, 2, '#3b2114', 16, 20);
      px(ctx, 4, 4, '#fff8d4', 12, 16);
      px(ctx, 5, 5, '#b8e8ff', 10, 6);
      px(ctx, 9, 4, '#6e3d21', 2, 16);
      px(ctx, 4, 11, '#6e3d21', 12, 2);
    });

    // Dining Table with Food Bowl & Yarn (32x24)
    this._makeProp('table_food', 32, 24, (ctx) => {
      px(ctx, 2, 19, 'rgba(0,0,0,0.28)', 28, 4);
      px(ctx, 2, 3, '#3b2114', 28, 16);
      px(ctx, 3, 4, '#b87644', 26, 11);
      px(ctx, 4, 5, '#cc8952', 24, 8);
      px(ctx, 4, 15, '#824b28', 24, 4);
      // Legs
      px(ctx, 4, 18, '#4a2916', 3, 5);
      px(ctx, 25, 18, '#4a2916', 3, 5);
      // Ceramic bowl + teacup
      px(ctx, 9, 7, '#fff2d6', 7, 5);
      px(ctx, 10, 8, '#e37e32', 5, 2);
      px(ctx, 20, 8, '#6fa8cf', 4, 4);
    });

    // Potted Indoor Plant (16x24)
    this._makeProp('potted_plant', 16, 24, (ctx) => {
      px(ctx, 4, 13, '#3b2114', 8, 9);
      px(ctx, 5, 14, '#b55c3c', 6, 7);
      px(ctx, 3, 4, '#366b2b', 10, 10);
      px(ctx, 5, 3, '#5da644', 6, 8);
      px(ctx, 7, 5, '#8ad164', 3, 5);
    });

    // Yarn & Book Shelf (32x28)
    this._makeProp('shelf', 32, 28, (ctx) => {
      px(ctx, 2, 2, '#3b2114', 28, 25);
      px(ctx, 3, 3, '#8a522d', 26, 22);
      px(ctx, 4, 5, '#452613', 24, 7);
      px(ctx, 4, 15, '#452613', 24, 7);
      // Colored yarn balls & books
      px(ctx, 6, 7, '#c94c4c', 4, 5);
      px(ctx, 11, 7, '#f2c641', 4, 5);
      px(ctx, 16, 7, '#5a94bd', 4, 5);
      px(ctx, 22, 6, '#629c44', 3, 6);
      px(ctx, 6, 17, '#d98a4a', 5, 4);
      px(ctx, 13, 17, '#a365bd', 5, 4);
      px(ctx, 20, 16, '#fff2d6', 6, 5);
    });

    // Shop Counter (48x24)
    this._makeProp('shop_counter', 48, 24, (ctx) => {
      px(ctx, 2, 19, 'rgba(0,0,0,0.28)', 44, 4);
      px(ctx, 2, 5, '#3b2114', 44, 16);
      px(ctx, 3, 6, '#bd7b48', 42, 4);
      px(ctx, 3, 10, '#8f552d', 42, 10);
      // Display jars & register
      px(ctx, 6, 2, '#f5b82e', 5, 4);
      px(ctx, 13, 2, '#d13b36', 5, 4);
      px(ctx, 21, 3, '#e3bf49', 6, 3);
      px(ctx, 34, 1, '#5e4230', 8, 6);
      px(ctx, 36, 3, '#f2c641', 4, 2);
    });

    // Supply Barrel & Crate (24x24)
    this._makeProp('barrel_crate', 24, 24, (ctx) => {
      px(ctx, 2, 19, 'rgba(0,0,0,0.25)', 20, 4);
      px(ctx, 2, 5, '#3b2114', 10, 15);
      px(ctx, 3, 6, '#9e6238', 8, 13);
      px(ctx, 3, 9, '#575a61', 8, 2);
      px(ctx, 3, 15, '#575a61', 8, 2);
      px(ctx, 12, 9, '#3b2114', 10, 11);
      px(ctx, 13, 10, '#c4864f', 8, 9);
      px(ctx, 14, 7, '#e3bf49', 6, 3);
    });

    // Wooden Chair (16x20)
    this._makeProp('chair', 16, 20, (ctx) => {
      px(ctx, 4, 16, 'rgba(0,0,0,0.25)', 8, 3);
      px(ctx, 4, 3, '#3b2114', 8, 14);
      px(ctx, 5, 4, '#9e6238', 6, 6);
      px(ctx, 4, 10, '#bd7b48', 8, 4);
      px(ctx, 5, 14, '#6e3d21', 2, 3);
      px(ctx, 9, 14, '#6e3d21', 2, 3);
    });

    // Painter Easel (20x28)
    this._makeProp('easel', 20, 28, (ctx) => {
      px(ctx, 3, 24, 'rgba(0,0,0,0.25)', 14, 3);
      px(ctx, 9, 2, '#6e3d21', 2, 23);
      px(ctx, 5, 12, '#6e3d21', 2, 13);
      px(ctx, 13, 12, '#6e3d21', 2, 13);
      px(ctx, 3, 5, '#3b2114', 14, 11);
      px(ctx, 4, 6, '#fff7e3', 12, 9);
      px(ctx, 5, 7, '#64a3d4', 10, 4);
      px(ctx, 5, 11, '#5ca342', 10, 3);
      px(ctx, 11, 8, '#f2c641', 2, 2);
    });

    // Carpenter Workbench (32x24)
    this._makeProp('workbench', 32, 24, (ctx) => {
      px(ctx, 2, 19, 'rgba(0,0,0,0.28)', 28, 4);
      px(ctx, 2, 5, '#3b2114', 28, 15);
      px(ctx, 3, 6, '#b87644', 26, 6);
      px(ctx, 5, 12, '#784624', 22, 7);
      px(ctx, 6, 4, '#9ea6b3', 8, 2);
      px(ctx, 18, 4, '#c94c4c', 5, 2);
    });

    // Bakery Brick Oven (32x36)
    this._makeProp('bakery_oven', 32, 36, (ctx) => {
      px(ctx, 2, 32, 'rgba(0,0,0,0.3)', 28, 4);
      px(ctx, 3, 4, '#3b2114', 26, 29);
      px(ctx, 4, 5, '#a85a47', 24, 27);
      px(ctx, 8, 16, '#24140e', 16, 12);
      px(ctx, 10, 22, '#f07830', 12, 5);
      px(ctx, 12, 24, '#ffe175', 8, 3);
      px(ctx, 6, 28, '#cf8c44', 7, 3);
    });
  }
};
