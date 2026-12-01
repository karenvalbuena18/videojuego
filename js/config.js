window.Tejedora = window.Tejedora || {};

Tejedora.CONFIG = {
  TILE_SIZE: 16,
  PIXEL_SCALE: 3, // 16px * 3 = 48px on screen, crisp nearest-neighbor
  PLAYER_SPEED: 112, // pixels per second in world space (native * scale handled cleanly)
  INTERACT_RANGE: 64, // world pixels (~4 tiles native? wait: in native px, 16px = 1 tile -> 38 native px = ~2.4 tiles!)
  INTERACT_RANGE_NATIVE: 34, // native pixel distance from player center to target center

  // Time: 1 real second = 1.5 game minutes -> 1 game hour = 40 real seconds (relaxed!)
  GAME_MINUTES_PER_REAL_SEC: 1.4,
  DAY_START_MINUTES: 7 * 60, // 07:00
  DAY_END_WARNING_MINUTES: 22 * 60, // 22:00

  // Protagonist needs decay per game hour (gentle, relaxing pace)
  NEED_DECAY_PER_HOUR: {
    hunger: 3.0,
    thirst: 3.4,
    sleep: 3.2
  },
  ENERGY_COSTS: {
    shear: 7,
    shakeTree: 5,
    weave: 4,
    fillTrough: 2
  },

  // Animal balance (per game hour)
  ANIMAL_DECAY_PER_HOUR: {
    hunger: 3.5,
    thirst: 4.0
  },
  WOOL_REGROW_HOURS: 10, // regrows comfortably within a day or overnight when fed/watered
  TREE_REGROW_HOURS: 14, // regrows overnight / after ~14 game hours

  STARTING_COINS: 140,
  SAVE_KEY: 'tejedora_hilos_del_valle_v1',

  LEVEL_XP_CURVE: [0, 60, 140, 250, 400, 600, 850, 1150, 1500]
};
