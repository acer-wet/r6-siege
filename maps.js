// maps.js - Full 2-Floor Tactical Maps (Oregon, House, Clubhouse)

const MAPS = {
  oregon: {
    name: "OREGON",
    attackerSpawn: { x: 0, y: 1.7, z: 26 },
    defenderSpawn: { x: 0, y: 5.7, z: -12 },
    // 5 AI positions (used for Defenders when you Attack, or Attackers when you Defend)
    aiSpawns: {
      defender: [
        { x: -8, y: 1.7, z: 4 },    // 1F Kitchen
        { x: 9, y: 1.7, z: -4 },    // 1F Dining / Meeting
        { x: -7, y: 5.7, z: -10 },  // 2F Kids Dorms
        { x: 8, y: 5.7, z: -11 },   // 2F Master Bedroom
        { x: 0, y: 5.7, z: 2 }      // 2F Armory Hallway
      ],
      attacker: [
        { x: -12, y: 1.7, z: 22 },  // Junkyard Approach
        { x: 12, y: 1.7, z: 22 },   // Construction Approach
        { x: 0, y: 1.7, z: 24 },    // Main Entrance
        { x: -14, y: 1.7, z: 6 },   // Kitchen Exterior
        { x: 14, y: 1.7, z: -6 }    // Tower Exterior
      ]
    },
    // Solid structural walls & floors [x, y, z, width, height, depth, color]
    solids: [
      // Ground Floor Slab (1F)
      [0, -0.25, 0, 64, 0.5, 64, 0x2b303a],
      // Exterior Perimeter Walls (1F + 2F height = 8)
      [0, 4, -18, 32, 8, 0.6, 0x475569],
      [-16, 4, 0, 0.6, 8, 36, 0x475569],
      [16, 4, 0, 0.6, 8, 36, 0x475569],
      // Front Exterior Wall (with main doorway gap at x: -2 to 2, y: 0 to 3)
      [-9, 4, 18, 14, 8, 0.6, 0x475569],
      [9, 4, 18, 14, 8, 0.6, 0x475569],
      [0, 5.5, 18, 4, 5, 0.6, 0x475569],

      // Second Floor Ceiling/Floor Deck (y = 4) with openings for Stairs (x: 10..15, z: 6..15) and Hatch (x: -6..-2, z: -4..0)
      [-9.5, 4, 0, 13, 0.4, 36, 0x334155],      // Left 2F slab
      [3.5, 4, -7, 13, 0.4, 22, 0x334155],      // Center-back 2F slab
      [3.5, 4, 11, 13, 0.4, 14, 0x334155],      // Center-front 2F slab
      [12.5, 4, -7, 5, 0.4, 22, 0x334155],      // Right-back 2F slab (leaves stairwell open at z > 4)
      [-4, 4, -11, 4, 0.4, 14, 0x334155],       // Hatch-back filler
      [-4, 4, 9, 4, 0.4, 18, 0x334155],         // Hatch-front filler

      // 1F Interior Structural Walls
      [-3, 2, 6, 0.4, 4, 16, 0x64748b],         // Kitchen / Lobby divider
      [4, 2, -2, 12, 4, 0.4, 0x64748b],         // Meeting Hall north wall
      // 2F Interior Structural Walls
      [0, 6, -4, 0.4, 4, 26, 0x64748b],         // 2F Dorms / Master divider
      [-8, 6, -4, 15, 4, 0.4, 0x64748b],        // Kids Dorms south wall

      // Cover Crates & Tables
      [-9, 0.6, 8, 2.5, 1.2, 1.2, 0x78350f],    // Kitchen Island
      [7, 0.6, -8, 3, 1.2, 1.5, 0x78350f],      // Meeting Table
      [-8, 4.6, -11, 2.4, 1.2, 2, 0x1e3a8a],    // Kids Bunk Bed
      [8, 4.6, -12, 2.6, 1.2, 2.2, 0x7f1d1d]    // Master Bed
    ],
    // Staircases connecting 1F (y=0) to 2F (y=4)
    stairs: [
      { x: 12.5, zStart: 15, zEnd: 5, yStart: 0, yEnd: 4, width: 3.6, steps: 14 }
    ],
    // Breachable / Reinforceable Surfaces [id, x, y, z, w, h, d, isHatch]
    breachables: [
      { id: "or_wall_1", x: 0, y: 2, z: 6, w: 5.6, h: 3.8, d: 0.35, isHatch: false },
      { id: "or_wall_2", x: 0, y: 6, z: -12, w: 0.35, h: 3.8, d: 5, isHatch: false },
      { id: "or_wall_3", x: 6, y: 6, z: -4, w: 5, h: 3.8, d: 0.35, isHatch: false },
      { id: "or_hatch_1", x: -4, y: 4, z: -2, w: 3.8, h: 0.35, d: 3.8, isHatch: true }
    ]
  },

  house: {
    name: "HOUSE",
    attackerSpawn: { x: 0, y: 1.7, z: 24 },
    defenderSpawn: { x: -5, y: 5.7, z: -8 },
    aiSpawns: {
      defender: [
        { x: -6, y: 1.7, z: 4 },    // 1F Living Room
        { x: 7, y: 1.7, z: -6 },    // 1F Garage / Kitchen
        { x: -6, y: 5.7, z: -8 },   // 2F Master Bedroom
        { x: 6, y: 5.7, z: -7 },    // 2F Kids Bedroom
        { x: 0, y: 5.7, z: 3 }      // 2F Upper Landing
      ],
      attacker: [
        { x: -10, y: 1.7, z: 20 },  // APC Area
        { x: 10, y: 1.7, z: 20 },   // Side Street
        { x: 0, y: 1.7, z: 22 },    // Front Porch
        { x: -13, y: 1.7, z: -4 },  // Treehouse Side
        { x: 13, y: 1.7, z: -4 }    // River Docks Side
      ]
    },
    solids: [
      [0, -0.25, 0, 56, 0.5, 56, 0x262b34],
      // Exterior House Box (26w x 28d)
      [0, 4, -14, 26, 8, 0.6, 0x52525b],
      [-13, 4, 0, 0.6, 8, 28, 0x52525b],
      [13, 4, 0, 0.6, 8, 28, 0x52525b],
      // Front Doorway
      [-7.5, 4, 14, 11, 8, 0.6, 0x52525b],
      [7.5, 4, 14, 11, 8, 0.6, 0x52525b],
      [0, 5.5, 14, 4, 5, 0.6, 0x52525b],

      // 2F Floor Deck (leaves central stairs open at x: -2..2, z: 2..11 and hatch at x: 5..9, z: -4..0)
      [-7.5, 4, 0, 11, 0.4, 28, 0x3f3f46],
      [0, 4, -6, 4, 0.4, 16, 0x3f3f46],
      [7.5, 4, -9, 11, 0.4, 10, 0x3f3f46],
      [7.5, 4, 7, 11, 0.4, 14, 0x3f3f46],
      [3.5, 4, -2, 3, 0.4, 4, 0x3f3f46],
      [11, 4, -2, 4, 0.4, 4, 0x3f3f46],

      // 1F & 2F Interior Walls
      [0, 2, -2, 0.4, 4, 18, 0x71717a],
      [-6, 6, -2, 11, 4, 0.4, 0x71717a],
      [6, 6, -2, 11, 4, 0.4, 0x71717a],

      // Furniture Cover
      [-6, 0.5, 6, 3.2, 1, 1.4, 0x991b1b],      // Living Room Couch
      [6, 0.7, -8, 3.5, 1.4, 2, 0x1d4ed8],      // Garage SUV Hood
      [-7, 4.6, -8, 2.6, 1.2, 2.2, 0x78350f],   // Master Bed
      [7, 4.6, -8, 2.2, 1.2, 1.8, 0x065f46]     // Kids Bed
    ],
    stairs: [
      { x: 0, zStart: 11, zEnd: 2, yStart: 0, yEnd: 4, width: 3.6, steps: 14 }
    ],
    breachables: [
      { id: "ho_wall_1", x: 0, y: 2, z: -9, w: 0.35, h: 3.8, d: 4.5, isHatch: false },
      { id: "ho_wall_2", x: 0, y: 6, z: -8, w: 0.35, h: 3.8, d: 5.5, isHatch: false },
      { id: "ho_hatch_1", x: 7, y: 4, z: -2, w: 3.8, h: 0.35, d: 3.8, isHatch: true }
    ]
  },

  clubhouse: {
    name: "CLUBHOUSE",
    attackerSpawn: { x: 0, y: 1.7, z: 26 },
    defenderSpawn: { x: 8, y: 5.7, z: -10 },
    aiSpawns: {
      defender: [
        { x: -9, y: 1.7, z: 5 },    // 1F Bar
        { x: 9, y: 1.7, z: 4 },     // 1F Stock Room
        { x: -9, y: 5.7, z: -10 },  // 2F Gym / Bedroom
        { x: 9, y: 5.7, z: -10 },   // 2F CCTV / Cash Room
        { x: 0, y: 5.7, z: -4 }     // 2F Construction Catwalk
      ],
      attacker: [
        { x: -14, y: 1.7, z: 22 },  // Main Gate
        { x: 14, y: 1.7, z: 22 },   // Shipping Dock
        { x: 0, y: 1.7, z: 24 },    // Front Patio
        { x: -16, y: 1.7, z: -8 },  // Kennel Side
        { x: 16, y: 1.7, z: -8 }    // Garage Side
      ]
    },
    solids: [
      [0, -0.25, 0, 68, 0.5, 68, 0x1f242d],
      // Exterior Compound Walls (36w x 34d)
      [0, 4, -17, 36, 8, 0.6, 0x334155],
      [-18, 4, 0, 0.6, 8, 34, 0x334155],
      [18, 4, 0, 0.6, 8, 34, 0x334155],
      [-10, 4, 17, 16, 8, 0.6, 0x334155],
      [10, 4, 17, 16, 8, 0.6, 0x334155],
      [0, 5.5, 17, 4, 5, 0.6, 0x334155],

      // 2F Floor Slab (Stairs at x: -15..-11, z: 4..14; Hatch at x: 7..11, z: -5..-1)
      [-14.5, 4, -6.5, 7, 0.4, 21, 0x1e293b],
      [-3, 4, 0, 16, 0.4, 34, 0x1e293b],
      [11.5, 4, -11, 13, 0.4, 12, 0x1e293b],
      [11.5, 4, 8, 13, 0.4, 18, 0x1e293b],
      [6, 4, -3, 2, 0.4, 4, 0x1e293b],
      [14.5, 4, -3, 7, 0.4, 4, 0x1e293b],

      // 1F & 2F Interior Walls
      [0, 2, 2, 0.4, 4, 22, 0x475569],
      [0, 6, -4, 0.4, 4, 22, 0x475569],
      [9, 6, -6, 17, 4, 0.4, 0x475569],

      // Tactical Cover (Bar Counter, Server Racks, Pool Table)
      [-9, 0.6, 6, 4.5, 1.2, 1.2, 0x78350f],    // Bar Counter
      [8, 0.6, 5, 3, 1.2, 1.6, 0x065f46],       // Pool Table
      [10, 5.1, -12, 1.4, 2.2, 3.2, 0x0f172a],  // CCTV Server Racks
      [-9, 4.7, -11, 3, 1.4, 1.8, 0x991b1b]     // Gym Weights Bench
    ],
    stairs: [
      { x: -14.5, zStart: 14, zEnd: 4, yStart: 0, yEnd: 4, width: 3.6, steps: 14 }
    ],
    breachables: [
      { id: "cl_wall_1", x: 0, y: 2, z: -11, w: 0.35, h: 3.8, d: 5, isHatch: false },
      { id: "cl_wall_2", x: 0, y: 6, z: -11, w: 0.35, h: 3.8, d: 5.5, isHatch: false },
      { id: "cl_wall_3", x: 5, y: 6, z: -6, w: 5, h: 3.8, d: 0.35, isHatch: false },
      { id: "cl_hatch_1", x: 9, y: 4, z: -3, w: 3.8, h: 0.35, d: 3.8, isHatch: true }
    ]
  }
};
