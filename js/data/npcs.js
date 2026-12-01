window.Tejedora = window.Tejedora || {};

Tejedora.NPCS = {
  mateo: {
    id: 'mateo',
    name: 'Mateo',
    age: 27,
    gender: 'M',
    role: 'Carpintero del Valle',
    romanceable: true,
    personality: 'Práctico, noble, algo tímido pero muy atento con quienes aprecia.',
    bio: 'Hijo único de Doña Elena. Aprendió carpintería desde niño y repara las casas, cercas y telares de Villa Brisaverde.',
    family: {
      mother: 'elena',
      father: null,
      fatherStatus: 'fallecido',
      spouse: null,
      siblings: []
    },
    appearance: {
      skin: '#f5ccb0',
      hair: '#693f29',
      eyeColor: '#486b42',
      hairStyle: 'tousled',
      shirt: '#4f7349',
      pants: '#4a3525',
      accessory: 'apron'
    },
    preferences: {
      loved: ['bufanda', 'manzana', 'manta'],
      liked: ['pan', 'queso', 'ovillo', 'pera'],
      disliked: []
    },
    routine: [
      { fromHour: 6, toHour: 11, map: 'world', tileX: 30, tileY: 10, place: 'Carpintería' },
      { fromHour: 11, toHour: 17, map: 'world', tileX: 35, tileY: 16, place: 'Plaza Central' },
      { fromHour: 17, toHour: 24, map: 'house_elena_mateo', tileX: 5, tileY: 5, place: 'Casa de Elena y Mateo' }
    ]
  },

  julian: {
    id: 'julian',
    name: 'Julián',
    age: 29,
    gender: 'M',
    role: 'Herbolario y Boticario',
    romanceable: true,
    personality: 'Sereno, reflexivo, observador y apasionado por la botánica y la lectura.',
    bio: 'Hijo de Don Ernesto y Lucía. Prepara infusiones medicinales y comparte con su padre la espera de las cartas de su madre viajera.',
    family: {
      mother: null,
      motherName: 'Lucía (de viaje en expedición)',
      father: 'ernesto',
      spouse: null,
      siblings: []
    },
    appearance: {
      skin: '#efc4a3',
      hair: '#2b293d',
      eyeColor: '#4b5a82',
      hairStyle: 'wavy',
      shirt: '#3b4d6b',
      pants: '#282936',
      accessory: 'scarf'
    },
    preferences: {
      loved: ['ciruela', 'chal_floral', 'flor_silvestre'],
      liked: ['gorro', 'sopa_calabaza', 'pera'],
      disliked: []
    },
    routine: [
      { fromHour: 6, toHour: 11, map: 'world', tileX: 45, tileY: 12, place: 'Jardín de Hierbas' },
      { fromHour: 11, toHour: 17, map: 'world', tileX: 28, tileY: 14, place: 'Puente del Río' },
      { fromHour: 17, toHour: 24, map: 'house_ernesto_julian', tileX: 5, tileY: 6, place: 'Casa de Ernesto y Julián' }
    ]
  },

  clara: {
    id: 'clara',
    name: 'Clara',
    age: 25,
    gender: 'F',
    role: 'Panadera y Repostera',
    romanceable: true,
    personality: 'Alegre, generosa, enérgica y siempre dispuesta a compartir una receta tibia.',
    bio: 'Dirige el horno artesanal de la villa. Adora las tardes tranquilas tejiendo cerca de la chimenea cuando termina de hornear.',
    family: {
      mother: null,
      father: null,
      spouse: null,
      siblings: []
    },
    appearance: {
      feminine: true,
      skin: '#fad4b9',
      hair: '#b85738',
      eyeColor: '#4c7850',
      hairStyle: 'braid',
      shirt: '#fff3e3',
      dress: '#de6b5c',
      pants: '#8a3e34',
      accessory: 'baker_apron'
    },
    preferences: {
      loved: ['manzana', 'pera', 'manta'],
      liked: ['bufanda', 'ovillo', 'flor_silvestre', 'ciruela'],
      disliked: []
    },
    routine: [
      { fromHour: 6, toHour: 12, map: 'house_clara', tileX: 6, tileY: 5, place: 'Panadería (Interior)' },
      { fromHour: 12, toHour: 18, map: 'world', tileX: 38, tileY: 15, place: 'Plaza Central' },
      { fromHour: 18, toHour: 24, map: 'world', tileX: 31, tileY: 27, place: 'Panadería' }
    ]
  },

  sofia: {
    id: 'sofia',
    name: 'Sofía',
    age: 26,
    gender: 'F',
    role: 'Pintora y Tintorera',
    romanceable: true,
    personality: 'Creativa, soñadora, amable y fascinada por los colores naturales de la lana y el paisaje.',
    bio: 'Pinta los atardeceres del río y experimenta extrayendo tintes de flores y ciruelas para ayudar a los artesanos del valle.',
    family: {
      mother: null,
      father: null,
      spouse: null,
      siblings: []
    },
    appearance: {
      feminine: true,
      skin: '#eab998',
      hair: '#4f407a',
      eyeColor: '#694f8f',
      hairStyle: 'bob',
      shirt: '#f0e8ff',
      dress: '#438c82',
      pants: '#323a4a',
      accessory: 'beret'
    },
    preferences: {
      loved: ['tapiz_villa', 'chal_floral', 'flor_silvestre'],
      liked: ['ciruela', 'ovillo', 'gorro', 'queso'],
      disliked: []
    },
    routine: [
      { fromHour: 6, toHour: 12, map: 'world', tileX: 28, tileY: 28, place: 'Orilla del Río' },
      { fromHour: 12, toHour: 17, map: 'world', tileX: 39, tileY: 17, place: 'Plaza Central' },
      { fromHour: 17, toHour: 24, map: 'house_sofia', tileX: 6, tileY: 5, place: 'Taller de Pintura (Interior)' }
    ]
  },

  aurelio: {
    id: 'aurelio',
    name: 'Don Aurelio',
    age: 72,
    gender: 'M',
    role: 'Maestro Tejedor Retirado',
    romanceable: false,
    personality: 'Sabio, nostálgico, paciente y orgulloso de las tradiciones textiles de la villa.',
    bio: 'Esposo de Doña Beatriz desde hace 45 años. Durante décadas tejió las mantas del valle y hoy disfruta contar la historia del pueblo.',
    family: {
      spouse: 'beatriz',
      children: []
    },
    appearance: {
      skin: '#ebc09b',
      hair: '#dcdcd2',
      hairStyle: 'elder_beard',
      shirt: '#7a583b',
      pants: '#453429',
      accessory: 'cane'
    },
    preferences: {
      loved: ['tapiz_villa', 'bufanda', 'sopa_calabaza'],
      liked: ['ovillo', 'lana', 'manta', 'pan'],
      disliked: []
    },
    routine: [
      { fromHour: 6, toHour: 11, map: 'house_elder', tileX: 5, tileY: 6, place: 'Casa de los Ancianos' },
      { fromHour: 11, toHour: 17, map: 'world', tileX: 35, tileY: 17, place: 'Plaza Central' },
      { fromHour: 17, toHour: 24, map: 'house_elder', tileX: 6, tileY: 6, place: 'Casa de los Ancianos' }
    ]
  },

  beatriz: {
    id: 'beatriz',
    name: 'Doña Beatriz',
    age: 69,
    gender: 'F',
    role: 'Hortelana y Cocinera',
    romanceable: false,
    personality: 'Cálida, ingeniosa, protectora y llena de consejos prácticos para la granja.',
    bio: 'Esposa de Don Aurelio. Cuida un pequeño huerto de flores y prepara caldos reconfortantes mientras vigila con cariño a todo el vecindario.',
    family: {
      spouse: 'aurelio',
      children: []
    },
    appearance: {
      feminine: true,
      skin: '#f2cba9',
      hair: '#ebe6dc',
      eyeColor: '#5c4d66',
      hairStyle: 'bun',
      shirt: '#f5e6ed',
      dress: '#a86483',
      pants: '#573d4a',
      accessory: 'shawl'
    },
    preferences: {
      loved: ['flor_silvestre', 'manta', 'pera'],
      liked: ['manzana', 'pan', 'ovillo', 'queso'],
      disliked: []
    },
    routine: [
      { fromHour: 6, toHour: 11, map: 'world', tileX: 44, tileY: 28, place: 'Jardín de los Ancianos' },
      { fromHour: 11, toHour: 17, map: 'world', tileX: 36, tileY: 17, place: 'Plaza Central' },
      { fromHour: 17, toHour: 24, map: 'house_elder', tileX: 7, tileY: 6, place: 'Casa de los Ancianos' }
    ]
  },

  elena: {
    id: 'elena',
    name: 'Doña Elena',
    age: 54,
    gender: 'F',
    role: 'Dueña de "La Espiga Dorada"',
    romanceable: false,
    personality: 'Trabajadora, serena, organizada y muy orgullosa de su oficio y de su hijo.',
    bio: 'Madre viuda de Mateo. Tras perder a su esposo hace años, sacó adelante la tienda de suministros de la villa y apoya siempre a los jóvenes artesanos.',
    family: {
      spouseStatus: 'viuda',
      children: ['mateo']
    },
    appearance: {
      feminine: true,
      skin: '#f2cba9',
      hair: '#7d5b4c',
      eyeColor: '#3f5c73',
      hairStyle: 'tidy_bun',
      shirt: '#f2efe9',
      dress: '#597a99',
      pants: '#3a4959',
      accessory: 'shop_apron'
    },
    preferences: {
      loved: ['gorro', 'chal_floral', 'queso'],
      liked: ['bufanda', 'manzana', 'flor_silvestre'],
      disliked: []
    },
    routine: [
      { fromHour: 6, toHour: 18, map: 'shop_interior', tileX: 6, tileY: 3, place: 'Tienda La Espiga Dorada' },
      { fromHour: 18, toHour: 24, map: 'house_elena_mateo', tileX: 7, tileY: 5, place: 'Casa de Elena y Mateo' }
    ]
  },

  ernesto: {
    id: 'ernesto',
    name: 'Don Ernesto',
    age: 56,
    gender: 'M',
    role: 'Cartero y Astrónomo Aficionado',
    romanceable: false,
    personality: 'Cordial, optimista, curioso y gran conversador; siempre pendiente del correo y las estrellas.',
    bio: 'Padre de Julián. Su esposa Lucía está de viaje en una expedición cartográfica y botánica al norte; cada semana recibe cartas suyas que lee con ilusión.',
    family: {
      spouseName: 'Lucía',
      spouseStatus: 'de_viaje',
      children: ['julian']
    },
    appearance: {
      skin: '#dfb08a',
      hair: '#6e5a4f',
      hairStyle: 'cap',
      shirt: '#8c6239',
      pants: '#3d342b',
      accessory: 'satchel'
    },
    preferences: {
      loved: ['gorro', 'sopa_calabaza', 'bufanda'],
      liked: ['pan', 'manzana', 'pera'],
      disliked: []
    },
    routine: [
      { fromHour: 6, toHour: 12, map: 'world', tileX: 35, tileY: 15, place: 'Plaza Central' },
      { fromHour: 12, toHour: 17, map: 'world', tileX: 41, tileY: 14, place: 'Camino del Este' },
      { fromHour: 17, toHour: 24, map: 'house_ernesto_julian', tileX: 7, tileY: 6, place: 'Casa de Ernesto y Julián' }
    ]
  }
};
