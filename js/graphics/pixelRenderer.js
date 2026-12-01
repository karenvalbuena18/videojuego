window.Tejedora = window.Tejedora || {};

Tejedora.PixelRenderer = {
  createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { canvas: c, ctx };
  },

  drawMatrix(ctx, matrix, palette, ox = 0, oy = 0) {
    for (let y = 0; y < matrix.length; y++) {
      const row = matrix[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        const col = palette[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  },

  px(ctx, x, y, color, w = 1, h = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
  },

  // Cache for 16x16 item icons
  _iconCache: {},

  getItemIconCanvas(itemId, size = 32) {
    const cacheKey = `${itemId}_${size}`;
    if (this._iconCache[cacheKey]) return this._iconCache[cacheKey];

    const { canvas: c16, ctx } = this.createCanvas(16, 16);
    this._paintItemIcon16(ctx, itemId);

    const { canvas: out, ctx: octx } = this.createCanvas(size, size);
    octx.drawImage(c16, 0, 0, size, size);
    this._iconCache[cacheKey] = out;
    return out;
  },

  createItemIconElement(itemId, size = 32) {
    const src = this.getItemIconCanvas(itemId, size);
    const el = document.createElement('canvas');
    el.width = size;
    el.height = size;
    el.style.imageRendering = 'pixelated';
    el.getContext('2d').drawImage(src, 0, 0);
    return el;
  },

  _paintItemIcon16(ctx, id) {
    const p = (x, y, c, w = 1, h = 1) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    };
    const outline = '#2c1a10';

    switch (id) {
      case 'lana': {
        const m = [
          '................',
          '.....oooooo.....',
          '...oowwwwwwwo...',
          '..owwwwwwwwwwo..',
          '.owwwswwwwswwwo.',
          '.owwwwwwwwwwwwo.',
          '.owwswwwwwwswwo.',
          '..owwwwwwwwwwo..',
          '..owwsswwwsswo..',
          '...oowwwwwwoo...',
          '.....oooooo.....',
          '................'
        ];
        this.drawMatrix(ctx, m, { o: outline, w: '#f7f3e8', s: '#d7cfc0' }, 0, 2);
        break;
      }
      case 'ovillo': {
        const m = [
          '....ooooooo.....',
          '..oowwllllwoo...',
          '.owllwwwwllwwo..',
          '.owwllwwllwwwo..',
          'owwwwllllwwwwo..',
          'owllwwwwwwllwo..',
          'owwllwwwwllwwo..',
          '.owwwllllwwwo...',
          '..oowwwwwwoo....',
          '....oooooo..oo..',
          '...........o..o.',
          '............oo..'
        ];
        this.drawMatrix(ctx, m, { o: outline, w: '#f0dfd1', l: '#d6a488' }, 0, 2);
        break;
      }
      case 'bufanda': {
        const m = [
          '....oooooo......',
          '..oorrrrrroo....',
          '.orrrrddrrrro...',
          '.orrrddddrrro...',
          '..oorrrrrroo....',
          '....orrrroorrr..',
          '....orrrroorrd..',
          '....orrddo.ord..',
          '....orrrro..oo..',
          '....orrddo......',
          '....o.o.oo......',
          '................'
        ];
        this.drawMatrix(ctx, m, { o: outline, r: '#c94c4c', d: '#f0b86e' }, 0, 2);
        break;
      }
      case 'gorro': {
        const m = [
          '......oooo......',
          '.....oWWWWo.....',
          '....oobbbboo....',
          '...obbbllbbbo...',
          '..obbbllllbbbo..',
          '..obbbbbbbbbbo..',
          '.oWWWWWWWWWWWWo.',
          '.oWssWWssWWssWo.',
          '..oooooooooooo..',
          '................'
        ];
        this.drawMatrix(ctx, m, { o: outline, W: '#f5efe0', s: '#c9bfa8', b: '#497a9c', l: '#73a7cc' }, 0, 3);
        break;
      }
      case 'manta': {
        const m = [
          '..oooooooooooo..',
          '.oaaaaaaaaaaaao.',
          '.oabbbbaabbbbao.',
          '.oabccbaabccbao.',
          '.oabbbbaabbbbao.',
          '.oaaaaaaaaaaaao.',
          '.oabbbbaabbbbao.',
          '.oabccbaabccbao.',
          '.oaaaaaaaaaaaao.',
          '..o.o.o..o.o.o..',
          '................'
        ];
        this.drawMatrix(ctx, m, { o: outline, a: '#d98a4a', b: '#5f8a52', c: '#f2d98d' }, 0, 3);
        break;
      }
      case 'chal_floral': {
        const m = [
          '....oooooooo....',
          '..ooppppppppoo..',
          '.opppffppffpppo.',
          '.oppppppppppppo.',
          '..opppffppffpo..',
          '...oppppppppo...',
          '....opppffpo....',
          '.....oppppo.....',
          '......oooo......'
        ];
        this.drawMatrix(ctx, m, { o: outline, p: '#8f5fa3', f: '#f5c756' }, 0, 3);
        break;
      }
      case 'tapiz_villa': {
        const m = [
          '.oooooooooooooo.',
          '.obbbbbbbbbbbbo.',
          '..oooooooooooo..',
          '..oWWWWggWWWWo..',
          '..oWrrrggSSWWo..',
          '..oWrrrggggWWo..',
          '..oWggddddggWo..',
          '..oWWWWggWWWWo..',
          '..oooooooooooo..',
          '...o..o..o..o...'
        ];
        this.drawMatrix(ctx, m, { o: outline, b: '#784828', W: '#f2e4c7', g: '#5c8f4b', r: '#bf4b3f', S: '#f2ca52', d: '#8a6242' }, 0, 3);
        break;
      }
      case 'manzana': {
        const m = [
          '.......oo.......',
          '......oGGo......',
          '....oo.oo.oo....',
          '..oorrrlrrrrro..',
          '.orrrllrrrrrrro.',
          '.orrrrrrrrrddro.',
          '.orrrrrrrrrddro.',
          '..orrrrrrdddso..',
          '...orrrrrddso...',
          '....ooo..ooo....'
        ];
        this.drawMatrix(ctx, m, { o: outline, G: '#5ca342', r: '#d13b36', l: '#ff8278', d: '#9e211d', s: '#7d1714' }, 0, 3);
        break;
      }
      case 'pera': {
        const m = [
          '.......oo.......',
          '......oBGo......',
          '.....oGGGGoo....',
          '.....ogllggo....',
          '....ogggggggo...',
          '...ogggggddggo..',
          '...ogggggdddgo..',
          '....ogggdddgo...',
          '.....ooooooo....'
        ];
        this.drawMatrix(ctx, m, { o: outline, B: '#6b4226', G: '#72a83b', g: '#c8cf44', l: '#eef28a', d: '#9ea628' }, 0, 3);
        break;
      }
      case 'ciruela': {
        const m = [
          '.......oo.......',
          '......oGGo......',
          '....oooooooo....',
          '..ooppllpppppo..',
          '.opplppppppddpo.',
          '.opppppppppddpo.',
          '..opppppddddpo..',
          '...oopppdddoo...',
          '.....ooooooo....'
        ];
        this.drawMatrix(ctx, m, { o: outline, G: '#4d913e', p: '#794394', l: '#b17bd1', d: '#4f2466' }, 0, 3);
        break;
      }
      case 'pan': {
        const m = [
          '....oooooooo....',
          '..oobllllllboo..',
          '.obllbbbbbbllbo.',
          '.obbbccbbccbbbo.',
          '.obbbbbbbbbbbbo.',
          '.oddddddddddddo.',
          '..oooooooooooo..'
        ];
        this.drawMatrix(ctx, m, { o: outline, b: '#cf8c44', l: '#f0bb73', c: '#fae1ad', d: '#995c24' }, 0, 4);
        break;
      }
      case 'queso': {
        const m = [
          '......oooooo....',
          '....ooyyyyyyo...',
          '..ooyyyhhhyyyo..',
          '.oyyyhyyyhyyyyo.',
          '.oyyyyyyyyyddyo.',
          '.oyyhyyydddyddo.',
          '.oddddddddddddo.',
          '..oooooooooooo..'
        ];
        this.drawMatrix(ctx, m, { o: outline, y: '#f2c641', h: '#fff099', d: '#c99322' }, 0, 4);
        break;
      }
      case 'sopa_calabaza': {
        const m = [
          '.....s....s.....',
          '....s......s....',
          '..oooooooooooo..',
          '.obbbbbbbbbbbbo.',
          '.obssssssssssbo.',
          '..owwwwwwwwwwo..',
          '...owwwddwwwo...',
          '....oooooooo....'
        ];
        this.drawMatrix(ctx, m, { o: outline, s: '#e8ebe6', b: '#e37e32', w: '#8a5233', d: '#5e341c' }, 0, 4);
        break;
      }
      case 'miel_valle': {
        const m = [
          '.....oooooo.....',
          '....occwwcco....',
          '.....oooooo.....',
          '...ooyyyyyyoo...',
          '..oyyyhhyyyyddo.',
          '..oyyyyyyyyyddo.',
          '..oyyhhhyyyyddo.',
          '..oyyyyyyyyyddo.',
          '...oodddddddo...',
          '.....oooooo.....'
        ];
        this.drawMatrix(ctx, m, { o: outline, c: '#d94c4c', w: '#fff4de', y: '#f5b82e', h: '#ffeb85', d: '#cc8814' }, 0, 3);
        break;
      }
      case 'galleta_avena': {
        const m = [
          '....oooooooo....',
          '..oobbcccbbboo..',
          '.obbccbbbbccboo.',
          '.obbbbbccbbbbbo.',
          '.obccbbbbbbccbo.',
          '..obbbddddbbbo..',
          '....oooooooo....'
        ];
        this.drawMatrix(ctx, m, { o: outline, b: '#d49450', c: '#703d1f', d: '#ad6d2d' }, 0, 4);
        break;
      }
      case 'heno': {
        const m = [
          '...oooooooooo...',
          '..oYYYYddYYYYo..',
          '.oYYddYYYYddYYo.',
          '.oYYrrrrrrrrYYo.',
          '.oYYddYYYYddYYo.',
          '..oYYYYddYYYYo..',
          '...oooooooooo...'
        ];
        this.drawMatrix(ctx, m, { o: outline, Y: '#e3bf49', d: '#b88f27', r: '#b53f34' }, 0, 4);
        break;
      }
      case 'flor_silvestre': {
        const m = [
          '.....oo..oo.....',
          '....oYYooYYo....',
          '...oYYCCCCYYo...',
          '....oYYCCYYo....',
          '.....ooGGoo.....',
          '.......GG.......',
          '.....oGGGG......',
          '.......GG.......'
        ];
        this.drawMatrix(ctx, m, { o: outline, Y: '#e87fa4', C: '#ffe366', G: '#4b8f44' }, 0, 4);
        break;
      }
      case 'anillo_compromiso': {
        const m = [
          '......oooo......',
          '.....oCCCCo.....',
          '.....oCllCo.....',
          '....ooSSSSoo....',
          '...oSSssssSSo...',
          '...oSs....sSo...',
          '...oSSssssSSo...',
          '....ooSSSSoo....',
          '......oooo......'
        ];
        this.drawMatrix(ctx, m, { o: outline, C: '#67d4f2', l: '#d6f9ff', S: '#d4dce6', s: '#8f9bb0' }, 0, 3);
        break;
      }
      default: {
        p(3, 3, outline, 10, 10);
        p(4, 4, '#d9b57e', 8, 8);
      }
    }
  }
};
