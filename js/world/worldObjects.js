window.Tejedora = window.Tejedora || {};

Tejedora.WorldObjects = {
  _interiorExit(targetSpawnX, targetSpawnY, label = 'Salir a Villa Brisaverde') {
    return {
      id: 'interior_exit',
      type: 'portal',
      label,
      x: 7 * 16,
      y: 10 * 16 + 4,
      w: 32,
      h: 16,
      targetMap: 'world',
      spawnX: targetSpawnX,
      spawnY: targetSpawnY
    };
  },

  getInteractables(mapId) {
    if (mapId === 'cottage') {
      return [
        this._interiorExit(6.5 * 16, 8.7 * 16, 'Salir a Granja Dinemelly'),
        {
          id: 'cottage_bed',
          type: 'bed',
          label: 'Cama (Dormir y pasar al nuevo día)',
          x: 11.7 * 16,
          y: 3.7 * 16,
          w: 24,
          h: 32
        },
        {
          id: 'cottage_table',
          type: 'table',
          label: 'Mesa de Cocina (Comer alimentos)',
          x: 4 * 16,
          y: 4.3 * 16,
          w: 32,
          h: 24
        },
        {
          id: 'cottage_chest',
          type: 'chest',
          label: 'Baúl de Almacenamiento (Mochila)',
          x: 2.5 * 16,
          y: 8.5 * 16,
          w: 16,
          h: 16
        }
      ];
    }

    if (mapId === 'shop_interior') {
      return [
        this._interiorExit(37 * 16, 10.7 * 16),
        {
          id: 'shop_counter_obj',
          type: 'shop',
          label: 'Mostrador de Suministros (Comprar alimentos, heno y artículos)',
          x: 6.5 * 16,
          y: 5 * 16,
          w: 48,
          h: 24
        },
        {
          id: 'shop_crates_l',
          type: 'shop',
          label: 'Estantería de Suministros (Abrir Tienda)',
          x: 2 * 16,
          y: 4 * 16,
          w: 24,
          h: 24
        }
      ];
    }

    if (mapId === 'house_elena_mateo') {
      return [
        this._interiorExit(31 * 16, 9.7 * 16),
        {
          id: 'mateo_bench',
          type: 'info',
          label: 'Banco de Carpintería de Mateo',
          message: 'Cepillos de madera, gubias y planos de graneros ordenados con esmero por Mateo.',
          x: 2 * 16,
          y: 3.8 * 16,
          w: 32,
          h: 24
        }
      ];
    }

    if (mapId === 'house_ernesto_julian') {
      return [
        this._interiorExit(45 * 16, 10.7 * 16),
        {
          id: 'ernesto_letters',
          type: 'info',
          label: 'Mesa de Cartas y Botánica',
          message: 'Sobre la mesa descansan cartas selladas de Lucía desde las montañas del norte y cuadernos herbarios de Julián.',
          x: 3 * 16,
          y: 4.5 * 16,
          w: 32,
          h: 24
        }
      ];
    }

    if (mapId === 'house_clara') {
      return [
        this._interiorExit(31.5 * 16, 26.7 * 16),
        {
          id: 'clara_oven',
          type: 'info',
          label: 'Horno Artesanal de Clara',
          message: 'El horno de ladrillo irradia un aroma delicioso a pan tibio, manzanas horneadas y galletas de avena.',
          x: 5 * 16,
          y: 2.2 * 16,
          w: 32,
          h: 28
        }
      ];
    }

    if (mapId === 'house_sofia') {
      return [
        this._interiorExit(31 * 16, 33.7 * 16),
        {
          id: 'sofia_easel',
          type: 'info',
          label: 'Caballete de Pintura de Sofía',
          message: 'Un lienzo fresco retrata el puente de Villa Brisaverde al amanecer junto a frascos de tintes naturales.',
          x: 3.5 * 16,
          y: 4 * 16,
          w: 24,
          h: 28
        }
      ];
    }

    if (mapId === 'house_elder') {
      return [
        this._interiorExit(44.5 * 16, 27.7 * 16),
        {
          id: 'elder_loom',
          type: 'info',
          label: 'Antiguo Telar Familiar de Don Aurelio',
          message: 'Un telar centenario perfectamente cuidado; Don Aurelio y Doña Beatriz conservan aquí recuerdos de toda una vida.',
          x: 2 * 16,
          y: 4 * 16,
          w: 32,
          h: 32
        }
      ];
    }

    // Exterior World
    return [
      {
        id: 'cottage_door',
        type: 'portal',
        label: 'Entrar a tu Casa (Dinemelly)',
        x: 6.5 * 16,
        y: 7.7 * 16,
        w: 22,
        h: 18,
        targetMap: 'cottage',
        spawnX: 7 * 16,
        spawnY: 9.1 * 16
      },
      {
        id: 'farm_signpost',
        type: 'info',
        label: 'Letrero: Granja Dinemelly',
        message: 'Bienvenido a "Granja Dinemelly" — Lana artesanal, huertos frutales y amistad con Villa Brisaverde.',
        x: 21.5 * 16,
        y: 14.5 * 16,
        w: 18,
        h: 22
      },
      {
        id: 'farm_loom',
        type: 'loom',
        label: 'Telar Artesanal (Tejer productos)',
        x: 11 * 16,
        y: 8 * 16,
        w: 32,
        h: 32
      },
      {
        id: 'farm_chest',
        type: 'chest',
        label: 'Baúl de Granja (Ver Inventario)',
        x: 12.5 * 16,
        y: 7.5 * 16,
        w: 16,
        h: 16
      },
      {
        id: 'farm_sell_stall',
        type: 'sell',
        label: 'Puesto de Venta (Vender tejidos y frutos)',
        x: 15 * 16,
        y: 8 * 16,
        w: 32,
        h: 32
      },
      {
        id: 'farm_well',
        type: 'well',
        label: 'Pozo de Agua (Beber y llenar cubo gratis)',
        x: 10 * 16,
        y: 13 * 16,
        w: 32,
        h: 32
      },
      {
        id: 'farm_barn',
        type: 'upgrades',
        label: 'Granero (Ver animales y mejoras)',
        x: 6 * 16,
        y: 17 * 16,
        w: 84,
        h: 56
      },
      {
        id: 'farm_comedero',
        type: 'comedero',
        label: 'Comedero de Ovejas (Poner heno)',
        x: 6 * 16,
        y: 22.5 * 16,
        w: 32,
        h: 16
      },
      {
        id: 'farm_bebedero',
        type: 'bebedero',
        label: 'Bebedero de Ovejas (Echar agua)',
        x: 13 * 16,
        y: 22.5 * 16,
        w: 32,
        h: 16
      },
      // Village Enterable Doors & Stations
      {
        id: 'village_shop_door',
        type: 'portal',
        label: 'Entrar a Tienda de Suministros "La Espiga Dorada"',
        x: 37 * 16,
        y: 9.6 * 16,
        w: 30,
        h: 20,
        targetMap: 'shop_interior',
        spawnX: 7 * 16,
        spawnY: 9.1 * 16
      },
      {
        id: 'door_elena_mateo',
        type: 'portal',
        label: 'Entrar a Casa de Doña Elena y Mateo',
        x: 31 * 16,
        y: 8.6 * 16,
        w: 24,
        h: 18,
        targetMap: 'house_elena_mateo',
        spawnX: 7 * 16,
        spawnY: 9.1 * 16
      },
      {
        id: 'door_ernesto_julian',
        type: 'portal',
        label: 'Entrar a Casa de Don Ernesto y Julián',
        x: 45 * 16,
        y: 9.6 * 16,
        w: 24,
        h: 18,
        targetMap: 'house_ernesto_julian',
        spawnX: 7 * 16,
        spawnY: 9.1 * 16
      },
      {
        id: 'door_clara',
        type: 'portal',
        label: 'Entrar a Panadería de Clara',
        x: 31.5 * 16,
        y: 25.6 * 16,
        w: 24,
        h: 18,
        targetMap: 'house_clara',
        spawnX: 7 * 16,
        spawnY: 9.1 * 16
      },
      {
        id: 'door_sofia',
        type: 'portal',
        label: 'Entrar al Taller de Sofía',
        x: 31 * 16,
        y: 32.6 * 16,
        w: 24,
        h: 18,
        targetMap: 'house_sofia',
        spawnX: 7 * 16,
        spawnY: 9.1 * 16
      },
      {
        id: 'door_elder',
        type: 'portal',
        label: 'Entrar a Casa de Don Aurelio y Doña Beatriz',
        x: 44.5 * 16,
        y: 26.6 * 16,
        w: 24,
        h: 18,
        targetMap: 'house_elder',
        spawnX: 7 * 16,
        spawnY: 9.1 * 16
      },
      {
        id: 'village_order_board',
        type: 'orders',
        label: 'Tablón de Pedidos de Vecinos',
        x: 34 * 16,
        y: 14 * 16,
        w: 32,
        h: 32
      },
      {
        id: 'village_sell_stall',
        type: 'sell',
        label: 'Puesto del Mercado (Vender productos)',
        x: 40 * 16,
        y: 14 * 16,
        w: 32,
        h: 32
      }
    ];
  }
};
