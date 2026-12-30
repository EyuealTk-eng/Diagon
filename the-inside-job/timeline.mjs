// Everything you are likely to retime lives here. Times are seconds in the finished short.

export const FPS = 30;
export const DURATION = 32;

// `end`    where the shot stops (it starts where the previous one ended)
// `in`     seconds to skip at the head of the source clip, so its key action lands on the cut
// `speed`  playback speed of the source (1 = as delivered)
// `focus`  which part survives cropping, [x, y] from 0 to 1
// `snow`   density of the snow overlay
export const SHOTS = [
  { id: '01', end: 1.0,  in: 0, speed: 1, focus: [0.5, 0.5], snow: 1.0, title: 'bakery, midnight' },
  { id: '02', end: 2.0,  in: 0, speed: 1, focus: [0.5, 0.5], snow: 1.0, title: 'the leap' },
  { id: '03', end: 6.0,  in: 0, speed: 1, focus: [0.5, 0.5], snow: 0.8, title: 'smash and grab' },
  { id: '04', end: 9.0,  in: 1.35, speed: 1.2, focus: [0.5, 0.5], snow: 0.4, title: 'guard cat wakes' },
  { id: '05', end: 12.0, in: 0, speed: 1, focus: [0.5, 0.5], snow: 1.0, title: 'aerial chase' },
  { id: '06', end: 17.0, in: 0, speed: 1, focus: [0.5, 0.5], snow: 0.9, title: 'the tackle' },
  { id: '07', end: 22.5, in: 0, speed: 1, focus: [0.5, 0.5], snow: 0.5, title: 'the reward' },
  // Shot 8 has three camera set-ups. Supply 08.mp4 already cut, or 08a/08b/08c and the script cuts them.
  {
    id: '08', end: 32.0, in: 0, speed: 1, focus: [0.5, 0.5], snow: 0.9, title: 'the inside job',
    parts: [
      { id: '08a', end: 27.0, in: 0, speed: 1, focus: [0.5, 0.5], snow: 0.9, title: 'over the log, sharing' },
      { id: '08b', end: 29.4, in: 0, speed: 1, focus: [0.5, 0.5], snow: 1.0, title: 'wide, from behind' },
      { id: '08c', end: 32.0, in: 0, speed: 1, focus: [0.5, 0.5], snow: 0.6, title: 'matching smirks' },
    ],
  },
];

// Burned in exactly as typed.
export const CAPTIONS = [
  { from: 2.45, to: 3.4,  text: 'wait — my donut!!' },
  { from: 3.5,  to: 5.6,  text: 'help!!' },
  { from: 29.7, to: 31.7, text: 'best security in town.' },
];

// `px` is peak travel on a 1080-wide frame.
export const SHAKES = [
  { at: 2.0,  px: 16, seconds: 0.55 },
  { at: 12.0, px: 20, seconds: 0.75 },
];

// Sound effects. If a clip's action lands early or late, move the matching line.
export const SFX = [
  { at: 0.93,  sfx: 'whoosh',    gain: 0.9 },              // leap
  { at: 1.0,   sfx: 'basshit',   gain: 0.9 },              // beat drop
  { at: 2.0,   sfx: 'crash',     gain: 1.0 },              // window
  { at: 2.5,   sfx: 'squeak',    gain: 0.8, hz: 1150 },    // baker: "wait"
  { at: 3.5,   sfx: 'squeak',    gain: 1.0, hz: 1420 },    // baker: "help"
  { at: 4.4,   sfx: 'squeak',    gain: 0.8, hz: 1260 },
  { at: 6.0,   sfx: 'snore',     gain: 0.8, seconds: 0.65 }, // stops as the first eye opens
  { at: 7.15,  sfx: 'tag',       gain: 0.8 },              // collar tag jingles
  { at: 7.5,   sfx: 'swell',     gain: 0.9, seconds: 1.5 },// eyes snap sharp, tension rises to the cut
  { at: 9.0,   sfx: 'footsteps', gain: 1.0, seconds: 2.75 },
  { at: 11.72, sfx: 'whoosh',    gain: 1.0 },              // pounce
  { at: 12.0,  sfx: 'thud',      gain: 1.0 },              // tackle
  { at: 12.0,  sfx: 'snowburst', gain: 1.0 },
  { at: 13.0,  sfx: 'whoosh',    gain: 0.5 },              // donut sails back to the baker
  { at: 17.2,  sfx: 'chime',     gain: 1.0 },
  { at: 21.4,  sfx: 'riser',     gain: 0.7, seconds: 1.1 },// side-eye into the twist
  { at: 22.5,  sfx: 'basshit',   gain: 0.9 },
  { at: 22.85, sfx: 'whoosh',    gain: 0.5 },              // over the log
  { at: 27.0,  sfx: 'basshit',   gain: 1.0 },
];

// The record slows to a halt here and only wind is left, which runs into the opening when it loops.
export const TAPE_STOP = { at: 31.0, seconds: 0.7 };

export const STILLS = [0.5, 3.0, 7.5, 10.5, 12.5, 19.0, 25.0, 30.5];
