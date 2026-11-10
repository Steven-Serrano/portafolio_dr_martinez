// ============================================================================
// DATOS REALES - HOJA DE VIDA DEL DR. JOSE IGNACIO MARTINEZ SUAREZ
// Fuente: documento PDF cargado por el usuario. No inventar cifras aqui.
// ============================================================================

export const DOCTOR = {
  perfil: {
    nombre: 'José Ignacio Martínez Suárez',
    nombreCorto: 'Dr. Martínez',
    iniciales: 'JIMS',
    cargo: 'Ortopedista y Traumatólogo · Especialista en Ortopedia Infantil',
    tagline: 'Pequeños pasos, grandes sueños.',
    resumen:
      'Médico, ortopedista y traumatólogo, especialista en ortopedia infantil y trauma ortopédico, con más de 15 años de experiencia en el manejo de patologías comunes y traumáticas de las extremidades en la población pediátrica y adulta. Experiencia en cirugía reconstructiva pediátrica, trastornos congénitos, fracturas en niños y método Ponseti para el tratamiento del pie equinovaro. Magíster en Educación Médica con más de 5 años de trayectoria académica, amplia experiencia en investigación y labor editorial en revistas nacionales e internacionales.',
    resumenCorto:
      'Más de 15 años cuidando el crecimiento de tus hijos con método, calidez y experiencia internacional.',
    aniosExperiencia: 15,
    aniosDocencia: 5,
    nacimiento: '1977-10-11',
    edad: 49,
    lugarNacimiento: 'Barranquilla, Atlántico',
    estadoCivil: 'Casado',
    identificacion: 'C.C. 72.231.948 de Barranquilla',
  },

  contacto: {
    telefono: '323 324 0233',
    telefonoRaw: '3233240233',
    whatsapp: '573233240233',
    email: 'joseimartinezs1977@hotmail.com',
    direccion: 'Calle 34 # 11-14',
    ciudad: 'Barranquilla, Atlántico',
    pais: 'Colombia',
  },

  // Especialidades para el Bento Grid (cols/rows = huella en grilla de 4 columnas)
  especialidades: [
    { id: 'ponseti',      titulo: 'Pie equinovaro · Método Ponseti', iconKey: 'footprints',  color: 'sky',   cols: 2, rows: 2, destacado: true,
      desc: 'Corrección incruenta y guiada del pie zambo congénito, el estándar mundial de tratamiento en la infancia.' },
    { id: 'fracturas',    titulo: 'Fracturas y traumatismos',        iconKey: 'bone',        color: 'coral', cols: 2, rows: 1, destacado: false,
      desc: 'Manejo de lesiones óseas en el hueso que crece, donde un niño no es un adulto pequeño.' },
    { id: 'displasia',    titulo: 'Displasia de cadera',             iconKey: 'shield',      color: 'mint',  cols: 1, rows: 1, destacado: false,
      desc: 'Detección temprana y seguimiento del desarrollo articular de la cadera.' },
    { id: 'escoliosis',   titulo: 'Escoliosis y columna',            iconKey: 'activity',    color: 'grape', cols: 1, rows: 1, destacado: false,
      desc: 'Evaluación de curvaturas vertebrales y planes de contención en el crecimiento.' },
    { id: 'pieplano',     titulo: 'Pie plano y marcha',              iconKey: 'heart-pulse', color: 'sun',   cols: 1, rows: 1, destacado: false,
      desc: 'Cuándo el arco plantar es fisiológico y cuándo requiere intervención.' },
    { id: 'deformidades', titulo: 'Deformidades óseas',              iconKey: 'stethoscope', color: 'sky',   cols: 1, rows: 1, destacado: false,
      desc: 'Corrección de genu varo, genu valgo y alteraciones del alineamiento.' },
    { id: 'deporte',      titulo: 'Medicina del deporte infantil',   iconKey: 'dumbbell',    color: 'mint',  cols: 2, rows: 1, destacado: false,
      desc: 'Prevención y tratamiento de lesiones en la actividad física de niños y adolescentes.' },
    { id: 'reconstructiva',titulo: 'Cirugía reconstructiva y congénitos', iconKey: 'sparkles', color: 'coral', cols: 2, rows: 1, destacado: false,
      desc: 'Reconstrucción de extremidades y corrección de trastornos congénitos complejos.' },
  ],

  // Cifras para contadores animados (solo valores respaldados por el CV)
  stats: [
    { label: 'Años de experiencia', value: 15, suffix: '+' },
    { label: 'Publicaciones y ponencias', value: 10, suffix: '+' },
    { label: 'Reconocimientos IOCIM', value: 4, suffix: '' },
    { label: 'Sociedades científicas', value: 4, suffix: '' },
    { label: 'Países de formación', value: 2, suffix: '' },
  ],

  formacion: [
    { nivel: 'Pregrado',    titulo: 'Médico y Cirujano',                              institucion: 'Universidad Libre – Seccional Atlántico', lugar: 'Barranquilla, Colombia', periodo: '1996 – 2002', destacado: true },
    { nivel: 'Especialidad',titulo: 'Especialista en Ortopedia y Traumatología',      institucion: 'Universidad del Estado de Río de Janeiro (UERJ)', lugar: 'Río de Janeiro, Brasil', periodo: '2004 – 2007', destacado: true },
    { nivel: 'Especialidad',titulo: 'Especialista en Medicina del Deporte',           institucion: 'Universidad Veiga de Almeida', lugar: 'Río de Janeiro, Brasil', periodo: 'Ago 2006 – Oct 2007', destacado: false },
    { nivel: 'Subespecialidad', titulo: 'Ortopedia y Traumatología Infantil',         institucion: 'Universidad Federal de Río de Janeiro (UFRJ) · Hospital Universitário Clementino Fraga Filho', lugar: 'Río de Janeiro, Brasil', periodo: 'Jul 2007 – Ene 2008', destacado: true },
    { nivel: 'Fellowship',  titulo: 'Trauma Ortopédico / Fellow de Cirugía de Trauma', institucion: 'Fundación Santa Fe de Bogotá', lugar: 'Bogotá, Colombia', periodo: 'Feb 2008 – Ene 2009', destacado: true },
    { nivel: 'Maestría',    titulo: 'Magíster en Educación Médica',                   institucion: 'Universidad de la Sabana', lugar: 'Colombia', periodo: 'Ago 2018 – Mar 2020', destacado: true },
  ],

  otrosEstudios: [
    { titulo: 'Curso cadavérico de técnicas quirúrgicas de osteosíntesis de miembros inferiores', institucion: 'DePuy Synthes Institute – West Palm Beach', lugar: 'Miami, Florida, EE. UU.', anio: 2018 },
    { titulo: 'Curso cadavérico de enclavijamiento intramedular', institucion: 'Centro de entrenamiento Smith & Nephew', lugar: 'Memphis, Tennessee, EE. UU.', anio: 2019 },
  ],

  premios: [
    { titulo: 'Máxima Distinción Institucional en Salud — "Prize to the medical by achievement for a better life"', organismo: 'IOCIM', lugar: 'Ciudad de México, México', fecha: '29 ago 2015' },
    { titulo: '1er Reconocimiento a la Excelencia Profesional en Salud', organismo: 'IOCIM', lugar: 'Ciudad de México, México', fecha: '29 ago 2015' },
    { titulo: 'Máxima Distinción Institucional en Salud — "Excellent Health Care IOCIM"', organismo: 'IOCIM', lugar: 'Tumbes, Perú', fecha: '26 ago 2017' },
    { titulo: '2do Reconocimiento a la Excelencia Profesional en Salud', organismo: 'IOCIM', lugar: 'Tumbes, Perú', fecha: '26 ago 2017' },
  ],

  sociedades: [
    { nombre: 'Sociedad Colombiana de Cirugía Ortopédica y Traumatología', siglas: 'SCCOT', rol: 'Miembro titular', extra: 'Capítulo de Trauma' },
    { nombre: 'Sociedad Colombiana de Ortopedia Infantil', siglas: 'SOCOIN', rol: 'Miembro titular', extra: '' },
    { nombre: 'Sociedad Colombiana de Trauma', siglas: 'SOCOT', rol: 'Miembro titular', extra: '' },
    { nombre: 'AO Foundation · AO Trauma', siglas: 'AO', rol: 'Faculty', extra: 'Docencia internacional' },
  ],

  juntasDirectivas: [
    { cargo: 'Vocal suplente — Capítulo de Trauma', organizacion: 'SCCOT', periodo: '2021 – 2022' },
  ],

  investigaciones: [
    { titulo: 'Artroplastia Total de Cadera en la Osteonecrosis de la Cabeza Femoral', tipo: 'Congreso', fuente: '38º Congreso Brasileño de Ortopedia y Traumatologia · Fortaleza, Ceará', anio: 2006, estado: 'publicado' },
    { titulo: 'Evaluación pré-participação em indivíduos que realizam exercícios de contra-resistência de 15–60 anos', tipo: 'Monografía', fuente: 'Curso de Postgraduación en Medicina del Deporte · Universidad Veiga de Almeida, Río de Janeiro', anio: 2007, estado: 'publicado' },
    { titulo: 'Evaluación de los sistemas cuádriceps-patelotibial y tricips-calcáneo-plantar en la infancia y adolescencia', tipo: 'Fellowship', fuente: 'Ortopedia y Traumatología Infantil · UFRJ, Río de Janeiro', anio: 2008, estado: 'publicado' },
    { titulo: 'Técnica MIO en fracturas de la diáfisis femoral manejadas con clavo endomedular lateral (LFN) no fresado', tipo: 'Congreso', fuente: '64º Congreso Nacional SCCOT · Cartagena, Colombia', anio: 2019, estado: 'publicado' },
    { titulo: 'Técnica MIO en fracturas de tibia distal manejadas con clavo endomedular multibloqueado no fresado', tipo: 'Congreso', fuente: '64º Congreso Nacional SCCOT · Cartagena, Colombia', anio: 2019, estado: 'publicado' },
    { titulo: 'Fijación con placa superior versus placa antero-inferior en fracturas del tercio medio de la clavícula', tipo: 'Artículo', fuente: 'Revista de la Facultad de Medicina, 69(2)', anio: 2021, doi: '10.15446/revfacmed.v69n2.80176', estado: 'retractado' },
    { titulo: 'Placa superior vs. placa antero-inferior en fracturas del tercio medio de la clavícula: estudio de cohorte longitudinal', tipo: 'Artículo', fuente: 'Revista Colombiana de Ortopedia y Traumatología, 35:3-11', anio: 2021, doi: '10.1016/j.rccot.2020.10.007', estado: 'publicado' },
    { titulo: 'Factores que influyen en el desarrollo de competencias en ortopedia y traumatología durante el internado médico', tipo: 'Artículo', fuente: 'Revista Cubana de Ortopedia y Traumatología, 36(2)', anio: 2022, url: 'http://www.revortopedia.sld.cu/index.php/revortopedia/article/view/528', estado: 'publicado' },
    { titulo: 'Caracterización de las fracturas en la población pediátrica: estudio multicéntrico colombiano', tipo: 'Artículo', fuente: 'Revista Colombiana de Ortopedia y Traumatología, 36(2):72-80', anio: 2022, doi: '10.1016/j.rccot.2022.05.006', estado: 'publicado' },
    { titulo: 'Uso de vidrio bioactivo en el tratamiento de osteomielitis aguda en un paciente pediátrico: reporte de caso', tipo: 'Artículo', fuente: 'Revista Cubana de Ortopedia y Traumatología, 38', anio: 2024, url: 'https://revortopedia.sld.cu/index.php/revortopedia/article/view/540', estado: 'publicado' },
  ],

  experiencia: [
    { rol: 'Médico interno', institucion: 'E.S.E. Hospital Universitario San Juan de Dios', lugar: 'Armenia, Quindío', periodo: 'Jul 2001 – Jun 2002', tipo: 'general', actual: false },
    { rol: 'Servicio social obligatorio', institucion: 'E.S.E. Unidad Nivel II de Almaguer', lugar: 'Cauca', periodo: 'Jul 2002 – Ene 2003', tipo: 'general', actual: false },
    { rol: 'Médico general', institucion: 'Hospital Departamental San Juan de Dios', lugar: 'Riosucio, Caldas', periodo: 'Feb 2003 – Dic 2003', tipo: 'general', actual: false },
    { rol: 'Residente de Ortopedia y Traumatología', institucion: 'Hospital Universitario Pedro Ernesto / UERJ', lugar: 'Río de Janeiro, Brasil', periodo: 'Mar 2004 – Jun 2007', tipo: 'residente', actual: false },
    { rol: 'Ortopedista y Traumatólogo (Urgencias)', institucion: 'Hospital Municipal Lorenzo George', lugar: 'Río de Janeiro, Brasil', periodo: 'May 2005 – Dic 2006', tipo: 'trauma', actual: false },
    { rol: 'Fellow de Ortopedia y Traumatología Infantil', institucion: 'Hospital Universitário Clementino Fraga Filho / UFRJ', lugar: 'Río de Janeiro, Brasil', periodo: 'Jul 2007 – Ene 2008', tipo: 'pediatrico', actual: false },
    { rol: 'Fellow de Trauma', institucion: 'Fundación Santa Fe de Bogotá', lugar: 'Bogotá, Colombia', periodo: 'Feb 2008 – Ene 2009', tipo: 'trauma', actual: false },
    { rol: 'Ortopedista Pediátrico', institucion: 'IPS Clínica Saludcoop', lugar: 'Medellín, Antioquia', periodo: 'Oct 2009 – Oct 2012', tipo: 'pediatrico', actual: false },
    { rol: 'Ortopedista Pediátrico', institucion: 'IPS Ortovital', lugar: 'Barranquilla, Atlántico', periodo: 'Nov 2012 – Dic 2014', tipo: 'pediatrico', actual: false },
    { rol: 'Ortopedista y Traumatólogo / Ortopedista Pediátrico', institucion: 'E.S.E. Hospital Departamental San Vicente de Paul', lugar: 'Garzón, Huila', periodo: 'Oct 2014 – Ago 2021', tipo: 'pediatrico', actual: false },
    { rol: 'Ortopedista Pediátrico', institucion: 'IPS Ortovital', lugar: 'Barranquilla, Atlántico', periodo: 'Sep 2021 – Sep 2025', tipo: 'pediatrico', actual: false },
    { rol: 'Ortopedista y Traumatólogo / Ortopedista Pediátrico', institucion: 'E.S.E. Hospital Departamental San Vicente de Paul', lugar: 'Garzón, Huila', periodo: 'Jul 2024 – Actual', tipo: 'pediatrico', actual: true },
    { rol: 'Ortopedista Pediátrico', institucion: 'Fundación Clínica del Río', lugar: 'Montería, Córdoba', periodo: 'Ago 2025 – Actual', tipo: 'pediatrico', actual: true },
  ],

  docencia: [
    { rol: 'Docente asistencial — Unidad de Ortopedia y Traumatología', institucion: 'E.S.E. Hospital Departamental San Vicente de Paul', lugar: 'Garzón, Huila', periodo: 'Oct 2014 – Ago 2021', detalle: 'Grupos de médicos internos de la Universidad Nacional de Colombia y la Universidad Surcolombiana.' },
  ],

  // Privadas por protección de datos de terceros: public:false -> no renderizar en el sitio.
  referencias: [
    { nombre: 'Dr. Ismael Villareal Molina', rol: 'Médico Radiólogo', institucion: 'Clínica General del Norte – SURA', lugar: 'Barranquilla', telefono: '300 254 4634', public: false },
    { nombre: 'Dra. Yesmin Martínez Suárez', rol: 'Bacterióloga', institucion: '—', lugar: '—', telefono: '310 610 8679', public: false },
    { nombre: 'Dra. Ángela María Arias Arias', rol: 'Auditora en Salud', institucion: 'E.S.E. Hospital San Vicente de Paul', lugar: 'Garzón, Huila', telefono: '320 761 7394', public: false },
  ],
};

export default DOCTOR;