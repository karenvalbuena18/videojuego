window.Tejedora = window.Tejedora || {};

Tejedora.RECIPES = [
  {
    id: 'rec_ovillo',
    outputId: 'ovillo',
    outputQty: 1,
    name: 'Ovillo de Lana',
    ingredients: { lana: 1 },
    unlockLevel: 1,
    energyCost: 3,
    xpReward: 12,
    description: 'Hila lana bruta para convertirla en un ovillo firme listo para tejer.'
  },
  {
    id: 'rec_bufanda',
    outputId: 'bufanda',
    outputQty: 1,
    name: 'Bufanda Cálida',
    ingredients: { ovillo: 2 },
    unlockLevel: 1,
    energyCost: 5,
    xpReward: 24,
    description: 'Prenda clásica tejida con dos ovillos suaves.'
  },
  {
    id: 'rec_gorro',
    outputId: 'gorro',
    outputQty: 1,
    name: 'Gorro de Punto',
    ingredients: { ovillo: 2, lana: 1 },
    unlockLevel: 1,
    energyCost: 6,
    xpReward: 30,
    description: 'Gorro tejido tupido con remate de lana esponjosa.'
  },
  {
    id: 'rec_manta',
    outputId: 'manta',
    outputQty: 1,
    name: 'Manta Pequeña',
    ingredients: { ovillo: 3 },
    unlockLevel: 2,
    energyCost: 8,
    xpReward: 42,
    description: 'Manta acogedora ideal para pedidos del pueblo o ventas.'
  },
  {
    id: 'rec_chal_floral',
    outputId: 'chal_floral',
    outputQty: 1,
    name: 'Chal con Tinte Floral',
    ingredients: { ovillo: 2, flor_silvestre: 2 },
    unlockLevel: 3,
    energyCost: 8,
    xpReward: 55,
    description: 'Chal delicado con tonalidades obtenidas de flores del valle.'
  },
  {
    id: 'rec_tapiz_villa',
    outputId: 'tapiz_villa',
    outputQty: 1,
    name: 'Tapiz Artesanal',
    ingredients: { ovillo: 4, ciruela: 1 },
    unlockLevel: 4,
    energyCost: 10,
    xpReward: 80,
    description: 'Tapiz decorativo teñido con pigmento natural de ciruela.'
  }
];
