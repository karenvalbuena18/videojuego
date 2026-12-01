window.Tejedora = window.Tejedora || {};

Tejedora.Maps = {
  maps: {},

  init() {
    this.maps.world = this._buildExteriorMap();
    this.maps.cottage = this._buildCottageInterior();
    this.maps.shop_interior = this._buildShopInterior();
    this.maps.house_elena_mateo = this._buildElenaMateoInterior();
    this.maps.house_ernesto_julian = this._buildErnestoJulianInterior();
    this.maps.house_clara = this._buildClaraInterior();
    this.maps.house_sofia = this._buildSofiaInterior();
    this.maps.house_elder = this._buildElderInterior();
  },

  getMap(id) {
    return this.maps[id];
  },

  getZoneName(mapId, tileX) {
    const names = {
      cottage: 'Casa de Lina (Dinemelly)',
      shop_interior: 'Tienda La Espiga Dorada',
      house_elena_mateo: 'Casa de Elena y Mateo',
      house_ernesto_julian: 'Casa de Ernesto y Julián',
      house_clara: 'Panadería de Clara',
      house_sofia: 'Taller de Sofía',
      house_elder: 'Casa de Aurelio y Beatriz'
    };
    if (names[mapId]) return names[mapId];
    return tileX >= 25 ? 'Villa Brisaverde' : 'Granja Dinemelly';
  },

  isSolid(mapId, px, py, halfW = 5, halfH = 4) {
    const map = this.maps[mapId];
    if (!map) return true;
    const T = Tejedora.CONFIG.TILE_SIZE;
    const corners = [
      [px - halfW, py - halfH],
      [px + halfW, py - halfH],
      [px - halfW, py + halfH],
      [px + halfW, py + halfH]
    ];
    for (const [cx, cy] of corners) {
      const tx = Math.floor(cx / T);
      const ty = Math.floor(cy / T);
      if (tx < 0 || ty < 0 || tx >= map.cols || ty >= map.rows) return true;
      if (map.solid[ty][tx]) return true;
    }
    return false;
  },

  _buildExteriorMap() {
    const cols = 52;
    const rows = 36;
    const tiles = [];
    const solid = [];
    const props = []; // { key, tx, ty, wTiles, hTiles, dynamicKeyFn? }

    // Deterministic grass variation
    for (let y = 0; y < rows; y++) {
      const rowT = [];
      const rowS = [];
      for (let x = 0; x < cols; x++) {
        const hash = (x * 17 + y * 31 + x * y) % 13;
        let t = `grass_${hash % 4}`;
        if (hash === 7) t = 'grass_flower';
        rowT.push(t);
        rowS.push(false);
      }
      tiles.push(rowT);
      solid.push(rowS);
    }

    const paintTile = (x1, y1, x2, y2, tileKey, isSol = false) => {
      for (let y = y1; y <= y2; y++) {
        for (let x = x1; x <= x2; x++) {
          if (x >= 0 && y >= 0 && x < cols && y < rows) {
            tiles[y][x] = tileKey;
            solid[y][x] = isSol;
          }
        }
      }
    };

    const setSolidRect = (x, y, w, h, val = true) => {
      for (let j = y; j < y + h; j++) {
        for (let i = x; i < x + w; i++) {
          if (i >= 0 && j >= 0 && i < cols && j < rows) solid[j][i] = val;
        }
      }
    };

    // River North-South (Cols 24-25)
    paintTile(24, 0, 25, rows - 1, 'water', true);
    // Wooden Bridge across river (Rows 15-17)
    paintTile(24, 15, 25, 17, 'bridge', false);

    // Farm Dirt Paths
    paintTile(6, 8, 6, 15, 'dirt_0', false);
    paintTile(7, 8, 15, 9, 'dirt_1', false);
    paintTile(6, 15, 23, 17, 'dirt_0', false);
    paintTile(9, 17, 10, 20, 'dirt_1', false); // down to corral gate
    paintTile(9, 11, 9, 14, 'dirt_0', false);  // well path

    // Village Cobblestone Streets & Plaza
    paintTile(26, 15, 32, 17, 'dirt_0', false);
    paintTile(33, 13, 41, 19, 'cobble', false); // Plaza Central
    paintTile(36, 10, 37, 13, 'cobble', false); // Up to Shop
    paintTile(30, 10, 36, 11, 'dirt_1', false); // Elena & Mateo house
    paintTile(41, 12, 46, 13, 'dirt_0', false); // Ernesto & Julian house
    paintTile(31, 19, 34, 28, 'dirt_1', false); // Clara bakery & Sofia lane
    paintTile(28, 28, 32, 33, 'dirt_0', false); // Riverbank & Sofia studio
    paintTile(41, 19, 44, 29, 'dirt_0', false); // Elder house lane

    // Soil patches near gardens
    paintTile(44, 11, 46, 12, 'soil', false);
    paintTile(43, 29, 45, 30, 'soil', false);

    // Corral Fences (Cols 3..15, Rows 20..29, open gate at 9..10 row 20)
    for (let x = 3; x <= 15; x++) {
      if (x !== 9 && x !== 10) {
        props.push({ key: 'fence_h', tx: x, ty: 20 });
        solid[20][x] = true;
      }
      props.push({ key: 'fence_h', tx: x, ty: 29 });
      solid[29][x] = true;
    }
    for (let y = 21; y <= 28; y++) {
      props.push({ key: 'fence_h', tx: 3, ty: y });
      solid[y][3] = true;
      props.push({ key: 'fence_h', tx: 15, ty: y });
      solid[y][15] = true;
    }

    // Perimeter bushes / rocks for natural boundary framing
    for (let x = 0; x < cols; x++) {
      if (x !== 24 && x !== 25) {
        if (x % 2 === 0) {
          props.push({ key: 'bush', tx: x, ty: 0 });
          props.push({ key: 'bush', tx: x, ty: rows - 1 });
        } else {
          props.push({ key: 'rock', tx: x, ty: 0 });
          props.push({ key: 'rock', tx: x, ty: rows - 1 });
        }
        solid[0][x] = true;
        solid[rows - 1][x] = true;
      }
    }
    for (let y = 1; y < rows - 1; y++) {
      props.push({ key: y % 3 === 0 ? 'rock' : 'bush', tx: 0, ty: y });
      props.push({ key: y % 3 === 0 ? 'rock' : 'bush', tx: cols - 1, ty: y });
      solid[y][0] = true;
      solid[y][cols - 1] = true;
    }

    // Decorative Village & Farm Bushes, Rocks, Lampposts, Benches
    const bushes = [
      [3, 5], [9, 5], [15, 6], [21, 13], [21, 19],
      [27, 9], [27, 20], [33, 21], [41, 6], [48, 15], [47, 26], [37, 23]
    ];
    bushes.forEach(([bx, by]) => {
      props.push({ key: 'bush', tx: bx, ty: by });
      solid[by][bx] = true;
    });

    const rocks = [[2, 11], [19, 32], [27, 4], [48, 31]];
    rocks.forEach(([rx, ry]) => {
      props.push({ key: 'rock', tx: rx, ty: ry });
      solid[ry][rx] = true;
    });

    const lamps = [[8, 9], [22, 14], [32, 13], [41, 13], [32, 19], [41, 19], [35, 10]];
    lamps.forEach(([lx, ly]) => {
      props.push({ key: 'lamp', tx: lx, ty: ly - 1, wTiles: 1, hTiles: 2 });
      solid[ly][lx] = true;
    });

    // Benches in Plaza
    props.push({ key: 'bench', tx: 34, ty: 18, wTiles: 2, hTiles: 1 });
    setSolidRect(34, 18, 2, 1);
    props.push({ key: 'bench', tx: 39, ty: 18, wTiles: 2, hTiles: 1 });
    setSolidRect(39, 18, 2, 1);
    // Plaza Central Planter/Bush cluster
    props.push({ key: 'bush', tx: 37, ty: 16 });
    solid[16][37] = true;

    // Buildings (visual + solid footprint)
    // 1. Protagonist Cottage (cols 4..8, rows 4..7)
    props.push({ key: 'cottage', tx: 4, ty: 4, wTiles: 5, hTiles: 4 });
    setSolidRect(4, 4, 5, 4);
    // Keep front door entrance (6, 8) walkable!

    // 2. Barn (cols 3..8, rows 15..19) - dynamically reflects upgrade level
    props.push({
      key: 'barn',
      tx: 3,
      ty: 14,
      wTiles: 6,
      hTiles: 5,
      dynamicKeyFn: () => `barn_lv${Tejedora.State ? Tejedora.State.barnLevel : 1}`
    });
    setSolidRect(3, 15, 6, 4);

    // 3. Village Shop "La Espiga Dorada" (cols 34..39, rows 5..9)
    props.push({ key: 'shop_building', tx: 34, ty: 5, wTiles: 6, hTiles: 5 });
    setSolidRect(34, 6, 6, 4);

    // 4. Casa de Elena y Mateo (cols 29..32, rows 5..8)
    props.push({ key: 'house_blue', tx: 29, ty: 5, wTiles: 4, hTiles: 4 });
    setSolidRect(29, 6, 4, 3);

    // 5. Casa de Ernesto y Julián (cols 43..46, rows 6..9)
    props.push({ key: 'house_green', tx: 43, ty: 6, wTiles: 4, hTiles: 4 });
    setSolidRect(43, 7, 4, 3);

    // 6. Panadería de Clara (cols 29..33, rows 22..25)
    props.push({ key: 'house_bakery', tx: 29, ty: 22, wTiles: 5, hTiles: 4 });
    setSolidRect(29, 23, 5, 3);

    // 7. Taller de Pintura de Sofía (cols 29..32, rows 29..32)
    props.push({ key: 'house_blue', tx: 29, ty: 29, wTiles: 4, hTiles: 4 });
    setSolidRect(29, 30, 4, 3);

    // 8. Casa de Don Aurelio y Doña Beatriz (cols 42..46, rows 23..26)
    props.push({ key: 'house_elder', tx: 42, ty: 23, wTiles: 5, hTiles: 4 });
    setSolidRect(42, 24, 5, 3);

    // Interactive farm & village stations (visuals + collision)
    // Well (9, 12..13)
    props.push({ key: 'well', tx: 9, ty: 12, wTiles: 2, hTiles: 2 });
    setSolidRect(9, 13, 2, 1);

    // Loom (10..11, 7..8)
    props.push({ key: 'loom', tx: 10, ty: 7, wTiles: 2, hTiles: 2 });
    setSolidRect(10, 7, 2, 1);

    // Chest (12, 7)
    props.push({ key: 'chest', tx: 12, ty: 7, wTiles: 1, hTiles: 1 });
    solid[7][12] = true;

    // Farm Sale Stall (14..15, 7..8)
    props.push({ key: 'sale_stall', tx: 14, ty: 7, wTiles: 2, hTiles: 2 });
    setSolidRect(14, 7, 2, 1);

    // Corral Comedero (5..6, 22) & Bebedero (12..13, 22)
    props.push({
      key: 'comedero',
      tx: 5,
      ty: 22,
      wTiles: 2,
      hTiles: 1,
      dynamicKeyFn: () => `comedero_${(Tejedora.State && Tejedora.State.corralFeed > 0) ? 'full' : 'empty'}`
    });
    setSolidRect(5, 22, 2, 1);

    props.push({
      key: 'bebedero',
      tx: 12,
      ty: 22,
      wTiles: 2,
      hTiles: 1,
      dynamicKeyFn: () => `bebedero_${(Tejedora.State && Tejedora.State.corralWater > 0) ? 'full' : 'empty'}`
    });
    setSolidRect(12, 22, 2, 1);

    // Village Order Board (33..34, 13..14)
    props.push({ key: 'order_board', tx: 33, ty: 13, wTiles: 2, hTiles: 2 });
    setSolidRect(33, 14, 2, 1);

    // Village Market Stall (39..40, 13..14)
    props.push({ key: 'sale_stall', tx: 39, ty: 13, wTiles: 2, hTiles: 2 });
    setSolidRect(39, 14, 2, 1);

    // Granja Dinemelly entrance signpost (21, 14)
    props.push({ key: 'signpost', tx: 21, ty: 14, wTiles: 1, hTiles: 1.25 });
    solid[14][21] = true;

    return {
      id: 'world',
      cols,
      rows,
      tiles,
      solid,
      props,
      corralBounds: { minX: 4 * 16 + 8, maxX: 14 * 16 + 8, minY: 21 * 16 + 8, maxY: 28 * 16 + 8 }
    };
  },

  _buildCottageInterior() {
    const cols = 14;
    const rows = 11;
    const tiles = [];
    const solid = [];
    const props = [];

    for (let y = 0; y < rows; y++) {
      const rowT = [];
      const rowS = [];
      for (let x = 0; x < cols; x++) {
        if (y <= 1) {
          rowT.push('wall_interior');
          rowS.push(true);
        } else {
          rowT.push('floor_wood');
          rowS.push(x === 0 || x === cols - 1 || y === rows - 1);
        }
      }
      tiles.push(rowT);
      solid.push(rowS);
    }

    // Cozy woven rug in middle
    for (let y = 5; y <= 7; y++) {
      for (let x = 5; x <= 8; x++) {
        tiles[y][x] = 'rug';
      }
    }

    // Exit door mat at (6..7, 10)
    tiles[10][6] = 'rug';
    tiles[10][7] = 'rug';
    solid[10][6] = false;
    solid[10][7] = false;

    // Sunny Window (col 3)
    props.push({ key: 'window_sunny', tx: 3, ty: 0, wTiles: 1.25, hTiles: 1.5 });
    // Yarn & Book Shelf (cols 5..6)
    props.push({ key: 'shelf', tx: 5, ty: 0, wTiles: 2, hTiles: 1.75 });
    // Brick Fireplace with animated flame (cols 9..10)
    props.push({
      key: 'fireplace',
      tx: 9,
      ty: 0,
      wTiles: 2,
      hTiles: 2.5,
      dynamicKeyFn: (timeSec) => `fireplace_${Math.floor(timeSec * 4) % 2}`
    });
    solid[2][9] = true;
    solid[2][10] = true;

    // Cozy Quilt Bed (cols 11..12, rows 3..4)
    props.push({ key: 'bed', tx: 11, ty: 2.5, wTiles: 1.5, hTiles: 2 });
    solid[3][11] = true;
    solid[4][11] = true;

    // Dining Table (cols 3..4, rows 4..5)
    props.push({ key: 'table_food', tx: 3, ty: 3.5, wTiles: 2, hTiles: 1.5 });
    solid[4][3] = true;
    solid[4][4] = true;

    // Storage Chest (col 2, row 8)
    props.push({ key: 'chest', tx: 2, ty: 8, wTiles: 1, hTiles: 1 });
    solid[8][2] = true;

    // Potted Plants
    props.push({ key: 'potted_plant', tx: 1, ty: 2, wTiles: 1, hTiles: 1.5 });
    solid[2][1] = true;
    props.push({ key: 'potted_plant', tx: 12, ty: 8, wTiles: 1, hTiles: 1.5 });
    solid[8][12] = true;

    return {
      id: 'cottage',
      cols,
      rows,
      tiles,
      solid,
      props
    };
  },

  _buildInteriorShell(id, cols = 14, rows = 11, rug = { x1: 5, y1: 5, x2: 8, y2: 7 }) {
    const tiles = [];
    const solid = [];
    for (let y = 0; y < rows; y++) {
      const rowT = [];
      const rowS = [];
      for (let x = 0; x < cols; x++) {
        if (y <= 1) {
          rowT.push('wall_interior');
          rowS.push(true);
        } else {
          rowT.push('floor_wood');
          rowS.push(x === 0 || x === cols - 1 || y === rows - 1);
        }
      }
      tiles.push(rowT);
      solid.push(rowS);
    }
    if (rug) {
      for (let y = rug.y1; y <= rug.y2; y++) {
        for (let x = rug.x1; x <= rug.x2; x++) {
          tiles[y][x] = 'rug';
        }
      }
    }
    // Exit mat at bottom center (6..7, rows-1)
    const mid = Math.floor(cols / 2) - 1;
    tiles[rows - 1][mid] = 'rug';
    tiles[rows - 1][mid + 1] = 'rug';
    solid[rows - 1][mid] = false;
    solid[rows - 1][mid + 1] = false;

    return { id, cols, rows, tiles, solid, props: [] };
  },

  _buildShopInterior() {
    const m = this._buildInteriorShell('shop_interior', 14, 11, { x1: 5, y1: 6, x2: 8, y2: 8 });
    const { props, solid } = m;
    props.push({ key: 'window_sunny', tx: 2, ty: 0, wTiles: 1.25, hTiles: 1.5 });
    props.push({ key: 'window_sunny', tx: 10, ty: 0, wTiles: 1.25, hTiles: 1.5 });
    props.push({ key: 'shelf', tx: 4, ty: 0, wTiles: 2, hTiles: 1.75 });
    props.push({ key: 'shelf', tx: 7, ty: 0, wTiles: 2, hTiles: 1.75 });
    // Shop counter (cols 5..7, row 4..5)
    props.push({ key: 'shop_counter', tx: 5, ty: 4, wTiles: 3, hTiles: 1.5 });
    solid[5][5] = true; solid[5][6] = true; solid[5][7] = true;
    // Supply barrels & crates
    props.push({ key: 'barrel_crate', tx: 1, ty: 3, wTiles: 1.5, hTiles: 1.5 });
    solid[3][1] = true; solid[4][1] = true;
    props.push({ key: 'barrel_crate', tx: 11, ty: 3, wTiles: 1.5, hTiles: 1.5 });
    solid[3][11] = true; solid[4][11] = true;
    props.push({ key: 'barrel_crate', tx: 2, ty: 7, wTiles: 1.5, hTiles: 1.5 });
    solid[7][2] = true; solid[8][2] = true;
    props.push({ key: 'potted_plant', tx: 12, ty: 8, wTiles: 1, hTiles: 1.5 });
    solid[8][12] = true;
    return m;
  },

  _buildElenaMateoInterior() {
    const m = this._buildInteriorShell('house_elena_mateo', 14, 11, { x1: 5, y1: 5, x2: 8, y2: 7 });
    const { props, solid } = m;
    props.push({ key: 'window_sunny', tx: 3, ty: 0, wTiles: 1.25, hTiles: 1.5 });
    props.push({ key: 'shelf', tx: 5, ty: 0, wTiles: 2, hTiles: 1.75 });
    props.push({ key: 'fireplace', tx: 9, ty: 0, wTiles: 2, hTiles: 2.5, dynamicKeyFn: (t) => `fireplace_${Math.floor(t * 4) % 2}` });
    solid[2][9] = true; solid[2][10] = true;
    props.push({ key: 'workbench', tx: 1, ty: 3, wTiles: 2, hTiles: 1.5 });
    solid[3][1] = true; solid[3][2] = true;
    props.push({ key: 'table_food', tx: 6, ty: 5, wTiles: 2, hTiles: 1.5 });
    solid[6][6] = true; solid[6][7] = true;
    props.push({ key: 'bed', tx: 11, ty: 3, wTiles: 1.5, hTiles: 2 });
    solid[3][11] = true; solid[4][11] = true;
    props.push({ key: 'bed', tx: 11, ty: 7, wTiles: 1.5, hTiles: 2 });
    solid[7][11] = true; solid[8][11] = true;
    props.push({ key: 'potted_plant', tx: 1, ty: 8, wTiles: 1, hTiles: 1.5 });
    solid[8][1] = true;
    return m;
  },

  _buildErnestoJulianInterior() {
    const m = this._buildInteriorShell('house_ernesto_julian', 14, 11, { x1: 5, y1: 5, x2: 8, y2: 7 });
    const { props, solid } = m;
    props.push({ key: 'window_sunny', tx: 2, ty: 0, wTiles: 1.25, hTiles: 1.5 });
    props.push({ key: 'shelf', tx: 4, ty: 0, wTiles: 2, hTiles: 1.75 });
    props.push({ key: 'shelf', tx: 7, ty: 0, wTiles: 2, hTiles: 1.75 });
    props.push({ key: 'fireplace', tx: 10, ty: 0, wTiles: 2, hTiles: 2.5, dynamicKeyFn: (t) => `fireplace_${Math.floor(t * 4) % 2}` });
    solid[2][10] = true; solid[2][11] = true;
    props.push({ key: 'table_food', tx: 2, ty: 4, wTiles: 2, hTiles: 1.5 });
    solid[4][2] = true; solid[4][3] = true;
    props.push({ key: 'chair', tx: 4, ty: 4, wTiles: 1, hTiles: 1.25 });
    solid[4][4] = true;
    props.push({ key: 'bed', tx: 11, ty: 4, wTiles: 1.5, hTiles: 2 });
    solid[4][11] = true; solid[5][11] = true;
    props.push({ key: 'potted_plant', tx: 1, ty: 2, wTiles: 1, hTiles: 1.5 });
    solid[2][1] = true;
    props.push({ key: 'potted_plant', tx: 12, ty: 8, wTiles: 1, hTiles: 1.5 });
    solid[8][12] = true;
    return m;
  },

  _buildClaraInterior() {
    const m = this._buildInteriorShell('house_clara', 14, 11, { x1: 5, y1: 6, x2: 8, y2: 8 });
    const { props, solid } = m;
    props.push({ key: 'window_sunny', tx: 2, ty: 0, wTiles: 1.25, hTiles: 1.5 });
    props.push({ key: 'bakery_oven', tx: 4, ty: 0, wTiles: 2, hTiles: 2.25 });
    solid[2][4] = true; solid[2][5] = true;
    props.push({ key: 'shelf', tx: 8, ty: 0, wTiles: 2, hTiles: 1.75 });
    props.push({ key: 'barrel_crate', tx: 1, ty: 3, wTiles: 1.5, hTiles: 1.5 });
    solid[3][1] = true; solid[4][1] = true;
    props.push({ key: 'table_food', tx: 4, ty: 4, wTiles: 2, hTiles: 1.5 });
    solid[4][4] = true; solid[4][5] = true;
    props.push({ key: 'bed', tx: 11, ty: 3, wTiles: 1.5, hTiles: 2 });
    solid[3][11] = true; solid[4][11] = true;
    props.push({ key: 'potted_plant', tx: 12, ty: 8, wTiles: 1, hTiles: 1.5 });
    solid[8][12] = true;
    return m;
  },

  _buildSofiaInterior() {
    const m = this._buildInteriorShell('house_sofia', 14, 11, { x1: 4, y1: 5, x2: 8, y2: 7 });
    const { props, solid } = m;
    props.push({ key: 'window_sunny', tx: 3, ty: 0, wTiles: 1.25, hTiles: 1.5 });
    props.push({ key: 'window_sunny', tx: 9, ty: 0, wTiles: 1.25, hTiles: 1.5 });
    props.push({ key: 'shelf', tx: 5, ty: 0, wTiles: 2, hTiles: 1.75 });
    props.push({ key: 'easel', tx: 3, ty: 3, wTiles: 1.25, hTiles: 1.75 });
    solid[4][3] = true;
    props.push({ key: 'table_food', tx: 7, ty: 4, wTiles: 2, hTiles: 1.5 });
    solid[4][7] = true; solid[4][8] = true;
    props.push({ key: 'bed', tx: 11, ty: 3, wTiles: 1.5, hTiles: 2 });
    solid[3][11] = true; solid[4][11] = true;
    props.push({ key: 'potted_plant', tx: 1, ty: 3, wTiles: 1, hTiles: 1.5 });
    solid[3][1] = true;
    props.push({ key: 'potted_plant', tx: 1, ty: 8, wTiles: 1, hTiles: 1.5 });
    solid[8][1] = true;
    return m;
  },

  _buildElderInterior() {
    const m = this._buildInteriorShell('house_elder', 14, 11, { x1: 5, y1: 5, x2: 8, y2: 7 });
    const { props, solid } = m;
    props.push({ key: 'window_sunny', tx: 2, ty: 0, wTiles: 1.25, hTiles: 1.5 });
    props.push({ key: 'shelf', tx: 4, ty: 0, wTiles: 2, hTiles: 1.75 });
    props.push({ key: 'fireplace', tx: 9, ty: 0, wTiles: 2, hTiles: 2.5, dynamicKeyFn: (t) => `fireplace_${Math.floor(t * 4) % 2}` });
    solid[2][9] = true; solid[2][10] = true;
    props.push({ key: 'loom', tx: 1, ty: 3, wTiles: 2, hTiles: 2 });
    solid[3][1] = true; solid[3][2] = true;
    props.push({ key: 'table_food', tx: 5, ty: 4, wTiles: 2, hTiles: 1.5 });
    solid[4][5] = true; solid[4][6] = true;
    props.push({ key: 'bed', tx: 11, ty: 3, wTiles: 1.5, hTiles: 2 });
    solid[3][11] = true; solid[4][11] = true;
    props.push({ key: 'potted_plant', tx: 12, ty: 8, wTiles: 1, hTiles: 1.5 });
    solid[8][12] = true;
    return m;
  }
};
