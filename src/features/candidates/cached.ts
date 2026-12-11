import type { ProposeGiftsResponse } from '@/lib/types';

/** Cached answer for the demo case, shown when Claude fails (plan B). Clue ids are the seed's demo clues. */
export const CACHED_DEMO: ProposeGiftsResponse = {
  candidatos: [
    { nivel: 'práctico', titulo: 'Molino de café manual de cerámica', porque: 'Toma café de olla a diario y le gusta hacerlo ella misma.', pistas: ['demo-1', 'demo-2'], precio_min: 350, precio_max: 600, busqueda: 'molino de café manual cerámica' },
    { nivel: 'emocional', titulo: 'Maceta colgante de barro pintada a mano', porque: 'Su casa está llena de plantas y ama lo artesanal.', pistas: ['demo-2', 'demo-3'], precio_min: 250, precio_max: 500, busqueda: 'maceta colgante barro artesanal' },
    { nivel: 'inesperado', titulo: 'Kit de tejido con estambre merino', porque: 'Teje cuando se estresa y no usa joyería: regalo para las manos.', pistas: ['demo-3', 'demo-4'], precio_min: 300, precio_max: 550, busqueda: 'kit tejido estambre merino' },
    { nivel: 'experiencia', titulo: 'Taller de cerámica para dos', porque: 'Le gusta crear con las manos y compartir un café.', pistas: ['demo-1', 'demo-4'], precio_min: 450, precio_max: 600, busqueda: 'taller ceramica cdmx' },
    { nivel: 'detalle económico', titulo: 'Canela en rama y piloncillo para su café', porque: 'Un detalle chico para su ritual de café de olla.', pistas: ['demo-1', 'demo-5'], precio_min: 60, precio_max: 140, busqueda: 'canela piloncillo café de olla' },
  ],
  falta: [],
};

/** Readable text for the demo clue ids, so the screen never shows raw ids. */
export const DEMO_CLUE_TEXT: Record<string, string> = {
  'demo-1': 'ama el café de olla', 'demo-2': 'vive entre plantas', 'demo-3': 'no usa joyería',
  'demo-4': 'teje cuando se estresa', 'demo-5': 'le gusta lo artesanal',
};
