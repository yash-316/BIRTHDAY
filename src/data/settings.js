// Everything about look, sound and pace. Safe to edit.
export const settings = {
  fatherName: 'Papa',
  yourName: 'Yash',

  // Shown in small letters under the opening title. Example: '14 January 2027'. '' hides it.
  birthdayDate: '',

  // 1 = normal. 0.8 = slower and more relaxed. 1.3 = quicker.
  animationSpeed: 1,

  colors: {
    midnight: '#070b1a',
    navy: '#121a36',
    gold: '#e8c27a',
    goldDeep: '#b8893f',
    ivory: '#f7f0e0',
    brown: '#6b432c',
    ink: '#3b2a20',
  },

  audio: {
    music: 'assets/music/birthday-theme.mp3',
    musicVolume: 0.7,
    effectsVolume: 0.5,
    fadeMs: 1800,
    effects: {
      clap: 'assets/sounds/clap.mp3',
      cake: 'assets/sounds/celebrate.mp3',
      shutter: 'assets/sounds/shutter.mp3',
      letter: 'assets/sounds/letter.mp3',
    },
  },
}
