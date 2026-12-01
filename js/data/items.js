window.Tejedora = window.Tejedora || {};

Tejedora.ITEMS = {
  // Materias primas y materiales
  lana: {
    id: 'lana',
    name: 'Lana de Oveja',
    category: 'material',
    sellPrice: 14,
    description: 'Lana suave y esponjosa recién esquilada. Se hila en ovillos en el telar.',
    giftable: true
  },
  ovillo: {
    id: 'ovillo',
    name: 'Ovillo de Lana',
    category: 'material',
    sellPrice: 24,
    description: 'Lana hilada cuidadosamente, lista para tejer prendas cálidas.',
    giftable: true
  },
  flor_silvestre: {
    id: 'flor_silvestre',
    name: 'Flor del Valle',
    category: 'material',
    sellPrice: 12,
    buyPrice: 20,
    description: 'Flor silvestre aromática usada para tintes naturales o como lindo regalo.',
    giftable: true
  },

  // Productos tejidos
  bufanda: {
    id: 'bufanda',
    name: 'Bufanda Cálida',
    category: 'tejido',
    sellPrice: 58,
    description: 'Bufanda tejida a mano con lana suave. Muy apreciada en las mañanas frescas.',
    giftable: true
  },
  gorro: {
    id: 'gorro',
    name: 'Gorro de Punto',
    category: 'tejido',
    sellPrice: 74,
    description: 'Gorro abrigador con patrón artesanal tradicional de Villa Brisaverde.',
    giftable: true
  },
  manta: {
    id: 'manta',
    name: 'Manta Pequeña',
    category: 'tejido',
    sellPrice: 105,
    description: 'Manta suave y tupida, perfecta para tardes junto a la chimenea.',
    giftable: true
  },
  chal_floral: {
    id: 'chal_floral',
    name: 'Chal con Tinte Floral',
    category: 'tejido',
    sellPrice: 128,
    description: 'Elegante chal teñido con flores silvestres del valle.',
    giftable: true
  },
  tapiz_villa: {
    id: 'tapiz_villa',
    name: 'Tapiz Artesanal',
    category: 'tejido',
    sellPrice: 175,
    description: 'Obra maestra tejida en el telar con detalles de la villa y tintes de ciruela.',
    giftable: true
  },

  // Frutos de árboles
  manzana: {
    id: 'manzana',
    name: 'Manzana Roja',
    category: 'fruto',
    sellPrice: 15,
    hungerRestore: 18,
    energyRestore: 8,
    description: 'Crujiente y dulce manzana recién caída del manzano.',
    giftable: true
  },
  pera: {
    id: 'pera',
    name: 'Pera Dorada',
    category: 'fruto',
    sellPrice: 17,
    hungerRestore: 20,
    energyRestore: 9,
    description: 'Pera jugosa y aromática cultivada en los huertos de la granja.',
    giftable: true
  },
  ciruela: {
    id: 'ciruela',
    name: 'Ciruela Silvestre',
    category: 'fruto',
    sellPrice: 19,
    hungerRestore: 16,
    energyRestore: 10,
    description: 'Ciruela dulce de color violáceo; sirve para comer o crear tintes.',
    giftable: true
  },

  // Alimentos para la protagonista
  pan: {
    id: 'pan',
    name: 'Pan de Masa Madre',
    category: 'alimento',
    sellPrice: 12,
    buyPrice: 24,
    hungerRestore: 34,
    energyRestore: 12,
    description: 'Hogaza tibia horneada cada mañana en la villa.',
    giftable: true
  },
  queso: {
    id: 'queso',
    name: 'Queso de Granja',
    category: 'alimento',
    sellPrice: 18,
    buyPrice: 34,
    hungerRestore: 42,
    energyRestore: 18,
    description: 'Queso curado suave y nutritivo.',
    giftable: true
  },
  sopa_calabaza: {
    id: 'sopa_calabaza',
    name: 'Sopa Campesina',
    category: 'alimento',
    sellPrice: 28,
    buyPrice: 52,
    hungerRestore: 65,
    energyRestore: 32,
    description: 'Plato reconfortante que recupera mucha hambre y energía.',
    giftable: true
  },
  miel_valle: {
    id: 'miel_valle',
    name: 'Tarro de Miel del Valle',
    category: 'alimento',
    sellPrice: 16,
    buyPrice: 30,
    hungerRestore: 28,
    energyRestore: 22,
    description: 'Miel dorada artesanal de flores silvestres; endulza el té y recupera energía.',
    giftable: true
  },
  galleta_avena: {
    id: 'galleta_avena',
    name: 'Galletas de Avena',
    category: 'alimento',
    sellPrice: 10,
    buyPrice: 18,
    hungerRestore: 24,
    energyRestore: 14,
    description: 'Galletas crujientes horneadas por Clara, ideales para llevar en la mochila.',
    giftable: true
  },

  // Suministros animales y especiales
  heno: {
    id: 'heno',
    name: 'Forraje de Heno',
    category: 'animal',
    sellPrice: 5,
    buyPrice: 12,
    description: 'Heno seco y nutritivo para llenar el comedero de tus ovejas.',
    giftable: false
  },
  anillo_compromiso: {
    id: 'anillo_compromiso',
    name: 'Alianza de Plata',
    category: 'especial',
    sellPrice: 120,
    buyPrice: 240,
    description: 'Anillo artesanal para proponer compromiso a quien haya conquistado tu corazón.',
    giftable: false
  }
};

Tejedora.SHOP_CATALOG = ['pan', 'galleta_avena', 'miel_valle', 'queso', 'sopa_calabaza', 'heno', 'flor_silvestre', 'anillo_compromiso'];

Tejedora.STARTING_INVENTORY = {
  lana: 2,
  heno: 5,
  pan: 2,
  manzana: 2,
  flor_silvestre: 1
};
