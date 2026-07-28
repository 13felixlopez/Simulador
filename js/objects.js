/* ==========================================================================
   PRESET OBJECT DEFINITIONS & DATA
   ========================================================================== */

const PROJECTILE_PRESETS = [
    {
        id: 'cannonball',
        name: 'Bala de Cañón',
        mass: 17.6,       // kg
        diameter: 0.18,   // m
        dragCoeff: 0.47,  // sphere
        icon: 'fa-solid fa-bowling-ball',
        color: '#38BDF8',
        shape: 'sphere'
    },
    {
        id: 'baseball',
        name: 'Béisbol',
        mass: 0.145,
        diameter: 0.074,
        dragCoeff: 0.3,
        icon: 'fa-solid fa-baseball',
        color: '#F87171',
        shape: 'sphere'
    },
    {
        id: 'golfball',
        name: 'Golf',
        mass: 0.045,
        diameter: 0.043,
        dragCoeff: 0.25,
        icon: 'fa-solid fa-golf-ball-tee',
        color: '#34D399',
        shape: 'sphere'
    },
    {
        id: 'pumpkin',
        name: 'Calabaza',
        mass: 5.0,
        diameter: 0.37,
        dragCoeff: 0.5,
        icon: 'fa-solid fa-disease', // Pumpkin visual substitute icon
        color: '#F97316',
        shape: 'pumpkin'
    },
    {
        id: 'piano',
        name: 'Piano',
        mass: 400.0,
        diameter: 1.4,
        dragCoeff: 1.2,
        icon: 'fa-solid fa-music',
        color: '#C084FC',
        shape: 'box'
    },
    {
        id: 'human',
        name: 'Persona',
        mass: 70.0,
        diameter: 0.5,
        dragCoeff: 1.0,
        icon: 'fa-solid fa-person-falling',
        color: '#FBBF24',
        shape: 'human'
    },
    {
        id: 'car',
        name: 'Automóvil',
        mass: 1400.0,
        diameter: 1.8,
        dragCoeff: 0.35,
        icon: 'fa-solid fa-car',
        color: '#EF4444',
        shape: 'car'
    },
    {
        id: 'custom',
        name: 'Personalizado',
        mass: 10.0,
        diameter: 0.2,
        dragCoeff: 0.47,
        icon: 'fa-solid fa-gear',
        color: '#06B6D4',
        shape: 'sphere'
    }
];

function getPresetById(id) {
    return PROJECTILE_PRESETS.find(p => p.id === id) || PROJECTILE_PRESETS[0];
}
