window.Tejedora = window.Tejedora || {};

Tejedora.UPGRADES = [
  {
    id: 'barn_lv2',
    name: 'Ampliar Granero (Nivel 2)',
    description: 'Amplía el granero de madera y aumenta la capacidad máxima de animales de 2 a 4.',
    price: 180,
    minLevel: 1,
    requires: null,
    effectType: 'barnCapacity',
    effectValue: 4
  },
  {
    id: 'barn_lv3',
    name: 'Ampliar Granero (Nivel 3)',
    description: 'Granero de piedra y roble. Aumenta la capacidad máxima de animales de 4 a 6.',
    price: 360,
    minLevel: 3,
    requires: 'barn_lv2',
    effectType: 'barnCapacity',
    effectValue: 6
  },
  {
    id: 'loom_pro',
    name: 'Telar de Pedal Artesanal',
    description: 'Reduce a la mitad la energía al tejer y otorga +5 XP extra por cada prenda fabricada.',
    price: 210,
    minLevel: 2,
    requires: null,
    effectType: 'loomUpgrade',
    effectValue: true
  },
  {
    id: 'trough_expanded',
    name: 'Comedero y Bebedero Dobles',
    description: 'Duplica la capacidad de reserva de agua y heno del corral para mayor comodidad.',
    price: 150,
    minLevel: 2,
    requires: null,
    effectType: 'troughCapacity',
    effectValue: 8
  }
];

Tejedora.ANIMAL_SHOP = [
  {
    species: 'sheep',
    name: 'Oveja Lanuda',
    price: 110,
    description: 'Oveja dócil que produce lana periódicamente si está bien alimentada e hidratada.',
    minLevel: 1
  }
  // Estructura lista para añadir conejos u otros animales en el futuro:
  // { species: 'rabbit', name: 'Conejo Angora', price: 145, description: '...', minLevel: 3 }
];

Tejedora.SHEEP_NAMES = ['Copito', 'Nube', 'Algodón', 'Mota', 'Brisa', 'Canela', 'Niebla', 'Lana'];
