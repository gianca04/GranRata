import { createPersonaje } from './personaje.js';
import { createPerrito } from './perrito.js';
import { createPiedra } from './piedra.js';
import { createCalamina } from './calamina.js';
import { createTarro } from './tarro.js';
import { createBotella } from './botella.js';
import { createVentilador } from './ventilador.js';
import { createTelevision } from './television.js';

export const GAME_OBJECTS = [
  {
    id: 'personaje',
    name: 'Anciano (Rig + Gestos)',
    role: 'Jugador (parte inferior)',
    description: 'Anciano estilizado con esqueleto (THREE.Bone / Skeleton), saco para atrapar y gestos animados: alegre, feliz y triste.',
    penalty: 'Atrapa los objetos con el saco antes de que toquen el suelo.',
    create: createPersonaje,
  },
  {
    id: 'tarro',
    name: 'Tarro',
    role: 'Objeto que cae',
    description: 'Lata metálica vieja con etiqueta gastada y bordes acanalados.',
    penalty: 'Penalización al caer: -5 pts',
    create: createTarro,
  },
  {
    id: 'botella',
    name: 'Botella',
    role: 'Objeto que cae',
    description: 'Botella de vidrio verde semitransparente con corcho y etiqueta.',
    penalty: 'Penalización al caer: -10 pts',
    create: createBotella,
  },
  {
    id: 'ventilador',
    name: 'Ventilador Viejo',
    role: 'Objeto que cae',
    description: 'Ventilador de mesa retro con rejilla metálica y aspas giratorias.',
    penalty: 'Penalización al caer: -15 pts',
    create: createVentilador,
  },
  {
    id: 'calamina',
    name: 'Calamina',
    role: 'Objeto que cae',
    description: 'Plancha metálica corrugada de zinc con parches de óxido.',
    penalty: 'Penalización al caer: -20 pts',
    create: createCalamina,
  },
  {
    id: 'television',
    name: 'Televisión Vieja',
    role: 'Objeto que cae',
    description: 'Televisor CRT con gabinete de madera, perillas y antenas de conejo.',
    penalty: 'Penalización al caer: -25 pts',
    create: createTelevision,
  },
  {
    id: 'perrito',
    name: 'Perrito de la Pista',
    role: 'Obstáculo en pista',
    description: 'Perrito marrón de hocico negro que cruza la pista. Si toca al jugador, resta 10 puntos.',
    penalty: 'Toca al jugador: -10 pts (asústalo con piedras)',
    create: createPerrito,
  },
  {
    id: 'piedra',
    name: 'Piedra del Cielo',
    role: 'Objeto especial',
    description: 'Piedra que cae del cielo y sirve para asustar al perrito fuera de la pista.',
    penalty: 'Atrápala para ahuyentar al perrito',
    create: createPiedra,
  },
];

export const FALLING_OBJECTS = [
  {
    id: 'tarro',
    name: 'Tarro',
    points: 5,
    scale: 0.85,
    radius: 0.34,
    weight: 28,
    speedFactor: 0.96,
    color: '#d97757',
    create: createTarro,
  },
  {
    id: 'botella',
    name: 'Botella',
    points: 10,
    scale: 0.85,
    radius: 0.32,
    weight: 26,
    speedFactor: 1.02,
    color: '#34a86e',
    create: createBotella,
  },
  {
    id: 'ventilador',
    name: 'Ventilador Viejo',
    points: 15,
    scale: 0.72,
    radius: 0.42,
    weight: 20,
    speedFactor: 1.0,
    color: '#6b9080',
    create: createVentilador,
  },
  {
    id: 'calamina',
    name: 'Calamina',
    points: 20,
    scale: 0.56,
    radius: 0.48,
    weight: 15,
    speedFactor: 0.92,
    color: '#9fb0bd',
    create: createCalamina,
  },
  {
    id: 'television',
    name: 'Televisión Vieja',
    points: 25,
    scale: 0.68,
    radius: 0.48,
    weight: 11,
    speedFactor: 1.08,
    color: '#b5653d',
    create: createTelevision,
  },
];

export {
  createPersonaje,
  createPerrito,
  createPiedra,
  createCalamina,
  createTarro,
  createBotella,
  createVentilador,
  createTelevision,
};
