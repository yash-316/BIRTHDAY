// The five family members, listed left to right as they stand on screen.
// Change colours and styles here, or set `model` to a .glb file (see README).
//
// hair:   'short' | 'side' | 'spiky' | 'long' | 'bun'
// outfit: 'shirt' | 'kurta' | 'dress' | 'saree' | 'tee'
export const family = [
  {
    id: 'sister', label: 'Elder sister', x: -1.3, z: -0.28, height: 0.95,
    skin: '#d9a27c', hair: 'long', hairColor: '#2a1711',
    outfit: 'dress', top: '#a8486a', accent: '#f0cf8a', bottom: '#8a3553',
    glasses: false, mustache: false, beard: false,
    model: null,
  },
  {
    id: 'mother', label: 'Mother', x: -0.65, z: -0.4, height: 0.96,
    skin: '#d59e78', hair: 'bun', hairColor: '#24130e',
    outfit: 'saree', top: '#1f6f6a', accent: '#e8c27a', bottom: '#1a5c58',
    glasses: false, mustache: false, beard: false,
    model: null,
  },
  {
    id: 'father', label: 'Father', x: 0, z: -0.46, height: 1.06,
    skin: '#c98f68', hair: 'side', hairColor: '#2b221f',
    outfit: 'kurta', top: '#efe3c8', accent: '#b8893f', bottom: '#4a3628',
    glasses: true, mustache: true, beard: false,
    model: null,
  },
  {
    id: 'me', label: 'Yash (elder son)', x: 0.66, z: -0.38, height: 1.02,
    skin: '#cf956d', hair: 'spiky', hairColor: '#1d120d',
    outfit: 'shirt', top: '#2f4a86', accent: '#f7f0e0', bottom: '#20253a',
    glasses: false, mustache: false, beard: false,
    model: null,
  },
  {
    id: 'brother', label: 'Younger brother', x: 1.29, z: -0.24, height: 0.86,
    skin: '#d7a07a', hair: 'short', hairColor: '#1f140f',
    outfit: 'tee', top: '#c46a35', accent: '#f7f0e0', bottom: '#2d3550',
    glasses: false, mustache: false, beard: false,
    model: null,
  },
]

// A real family photo for the final scene, e.g. 'assets/family/portrait.jpg'.
// null shows the illustrated family instead.
export const familyPortrait = null
