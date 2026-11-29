// Bootstrap silencioso de la Fase 2. Importa todos los modulos nuevos para
// que Vite los compile (un error de sintaxis romperiria el arranque = señal
// de que la fase esta viva) y los expone en window para inspeccion en consola.
import { DOCTOR } from '../data/doctor';
import * as authService from '../services/authService';
import * as postService from '../services/postService';
import * as format from '../utils/format';
import * as constants from '../utils/constants';
import * as hooks from '../hooks';
import { cn } from '../utils/cn';

if (typeof window !== 'undefined') {
  window.__PORTAFOLIO = {
    version: 'fase-2',
    doctor: DOCTOR,
    services: { auth: authService, posts: postService },
    utils: { format, constants, cn },
    hooks,
  };
  // eslint-disable-next-line no-console
  console.log(
    '%c PORTAFOLIO DR. MARTINEZ ',
    'background:#0EA5E9;color:#fff;font-weight:bold;padding:4px 8px;border-radius:6px',
    '\nFase 2 cargada. Hoja de vida del Dr. ' + DOCTOR.perfil.nombreCorto + ' lista.',
    '\nEscribe  window.__PORTAFOLIO.doctor  en la consola para verla.'
  );
}