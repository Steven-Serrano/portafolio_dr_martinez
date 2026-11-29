// ============================================================================
// TRAYECTORIA - datos narrativos de carrera, fieles a la hoja de vida.
// Cada entrada lleva "orden" (anio.mes) para orden cronologico descendente.
// ============================================================================

export const MOSTRAR_RETRACTADOS = false; // <-- pon true para exhibir el articulo retractado

export const TRAYECTORIA = {
  formacion: [
    { titulo: 'Medico y Cirujano', institucion: 'Universidad Libre - Seccional Atlantico', lugar: 'Barranquilla, Colombia', periodo: '1996 - 2002', orden: 1996.0, destacado: true },
    { titulo: 'Especialista en Ortopedia y Traumatologia', institucion: 'Universidad del Estado de Rio de Janeiro (UERJ)', lugar: 'Rio de Janeiro, Brasil', periodo: '2004 - 2007', orden: 2004.0, destacado: true },
    { titulo: 'Especialista en Medicina del Deporte', institucion: 'Universidad Veiga de Almeida', lugar: 'Rio de Janeiro, Brasil', periodo: 'Ago 2006 - Oct 2007', orden: 2006.8, destacado: false },
    { titulo: 'Especialista en Ortopedia y Traumatologia Infantil', institucion: 'Universidad Federal de Rio de Janeiro (UFRJ) - Hospital Universitari Clementino Fraga Filho', lugar: 'Rio de Janeiro, Brasil', periodo: 'Jul 2007 - Ene 2008', orden: 2007.7, destacado: true },
    { titulo: 'Especialista en Trauma Ortopedico / Fellow de Cirugia de Trauma', institucion: 'Fundacion Santa Fe de Bogotá', lugar: 'Bogotá, Colombia', periodo: 'Feb 2008 - Ene 2009', orden: 2008.2, destacado: true },
    { titulo: 'Magister en Educacion Medica', institucion: 'Universidad de la Sabana', lugar: 'Colombia', periodo: 'Ago 2018 - Mar 2020', orden: 2018.8, destacado: true },
  ],

  otrosEstudios: [
    { titulo: 'Curso cadaverico de tecnicas quirurgicas de osteosintesis de miembros inferiores', institucion: 'DePuy Synthes Institute - West Palm Beach', lugar: 'Miami, Florida, EE. UU.', periodo: '2018', orden: 2018.0 },
    { titulo: 'Curso cadaverico de enclavijamiento intramedular', institucion: 'Centro de entrenamiento Smith & Nephew', lugar: 'Memphis, Tennessee, EE. UU.', periodo: '2019', orden: 2019.0 },
  ],

  premios: [
    { titulo: 'Maxima Distincion Institucional en Salud - "Prize to the medical by achievement for a better life"', organismo: 'IOCIM', lugar: 'Ciudad de Mexico, Mexico', periodo: '29 ago 2015', orden: 2015.8 },
    { titulo: '1er Reconocimiento a la Excelencia Profesional en Salud', organismo: 'IOCIM', lugar: 'Ciudad de Mexico, Mexico', periodo: '29 ago 2015', orden: 2015.8 },
    { titulo: 'Maxima Distincion Institucional en Salud - "Excellent Health Care IOCIM"', organismo: 'IOCIM', lugar: 'Tumbes, Peru', periodo: '26 ago 2017', orden: 2017.8 },
    { titulo: '2do Reconocimiento a la Excelencia Profesional en Salud', organismo: 'IOCIM', lugar: 'Tumbes, Peru', periodo: '26 ago 2017', orden: 2017.8 },
  ],

  sociedades: [
    { siglas: 'SCCOT', nombre: 'Sociedad Colombiana de Cirugia Ortopedica y Traumatologia', rol: 'Miembro titular', extra: 'Capitulo de Trauma', orden: 2004.0 },
    { siglas: 'SOCOIN', nombre: 'Sociedad Colombiana de Ortopedia Infantil', rol: 'Miembro titular', extra: '', orden: 2007.7 },
    { siglas: 'SOCOT', nombre: 'Sociedad Colombiana de Trauma', rol: 'Miembro titular', extra: '', orden: 2008.2 },
    { siglas: 'AO', nombre: 'AO Foundation - AO Trauma', rol: 'Faculty', extra: 'Docencia internacional', orden: 2008.2 },
  ],

  juntasDirectivas: [
    { cargo: 'Vocal suplente - Capitulo de Trauma', organizacion: 'SCCOT', periodo: '2021 - 2022', orden: 2021.0 },
  ],

  // Experiencia laboral COMPLETA (orden descendente: lo mas vigente arriba).
  experiencia: [
    { rol: 'Ortopedista Pediatrico', institucion: 'Fundacion Clinica del Rio', lugar: 'Montería, Cordoba', periodo: 'Ago 2025 - Actual', orden: 2025.8, actual: true, tipo: 'pediatrico' },
    { rol: 'Ortopedista y Traumatologo / Ortopedista Pediatrico', institucion: 'E.S.E. Hospital Departamental San Vicente de Paul', lugar: 'Garzón, Huila', periodo: 'Jul 2024 - Actual', orden: 2024.7, actual: true, tipo: 'pediatrico' },
    { rol: 'Ortopedista Pediatrico', institucion: 'IPS Ortovital', lugar: 'Barranquilla, Atlantico', periodo: 'Sep 2021 - Sep 2025', orden: 2021.9, actual: false, tipo: 'pediatrico' },
    { rol: 'Ortopedista y Traumatologo / Ortopedista Pediatrico', institucion: 'E.S.E. Hospital Departamental San Vicente de Paul', lugar: 'Garzón, Huila', periodo: 'Oct 2014 - Ago 2021', orden: 2014.10, actual: false, tipo: 'pediatrico' },
    { rol: 'Ortopedista Pediatrico', institucion: 'IPS Cirujanos y Pediatras Asociados', lugar: 'Barranquilla, Atlantico', periodo: 'May 2014 - Sep 2014', orden: 2014.5, actual: false, tipo: 'pediatrico' },
    { rol: 'Ortopedista Pediatrico', institucion: 'Clinica Portoazul', lugar: 'Barranquilla, Atlantico', periodo: 'Abr 2014 - Dic 2014', orden: 2014.4, actual: false, tipo: 'pediatrico' },
    { rol: 'Ortopedista Pediatrico', institucion: 'IPS Ortovital', lugar: 'Barranquilla, Atlantico', periodo: 'Nov 2012 - Dic 2014', orden: 2012.11, actual: false, tipo: 'pediatrico' },
    { rol: 'Ortopedista y Traumatologo', institucion: 'E.S.E. Hospital Regional Valle de Tenza', lugar: 'Garagoa y Guateque, Boyaca', periodo: 'Oct 2012 - Nov 2013', orden: 2012.10, actual: false, tipo: 'trauma' },
    { rol: 'Ortopedista Pediatrico', institucion: 'IPS Saludcoop - Torre de Especialistas (Autopista Norte)', lugar: 'Bogotá', periodo: 'Ago 2012 - Nov 2012', orden: 2012.8, actual: false, tipo: 'pediatrico' },
    { rol: 'Ortopedista Pediatrico', institucion: 'IPS Clinica Saludcoop', lugar: 'Medellín, Antioquia', periodo: 'Oct 2009 - Oct 2012', orden: 2009.10, actual: false, tipo: 'pediatrico' },
    { rol: 'Ortopedista y Traumatologo', institucion: 'Clinica San Marcel Comfamiliares', lugar: 'Manizales, Caldas', periodo: 'Feb 2009 - Ago 2009', orden: 2009.2, actual: false, tipo: 'trauma' },
    { rol: 'Ortopedista y Traumatologo', institucion: 'Clinica Cosmitet', lugar: 'Manizales, Caldas', periodo: 'Feb 2009 - Ago 2009', orden: 2009.2, actual: false, tipo: 'trauma' },
    { rol: 'Ortopedista y Traumatologo', institucion: 'Clinica Servicios Medicos de Camelia', lugar: 'Manizales, Caldas', periodo: 'Dic 2008 - Ago 2009', orden: 2008.12, actual: false, tipo: 'trauma' },
    { rol: 'Ortopedista y Traumatologo', institucion: 'E.S.E. Hospital Regional de Miraflores', lugar: 'Boyaca', periodo: 'Mar 2008 - Oct 2008', orden: 2008.3, actual: false, tipo: 'trauma' },
    { rol: 'Fellow de Trauma', institucion: 'Fundacion Santa Fe de Bogotá', lugar: 'Bogotá, Colombia', periodo: 'Feb 2008 - Ene 2009', orden: 2008.2, actual: false, tipo: 'fellow' },
    { rol: 'Fellow de Ortopedia y Traumatologia Infantil', institucion: 'Hospital Universitari Clementino Fraga Filho / UFRJ', lugar: 'Rio de Janeiro, Brasil', periodo: 'Jul 2007 - Ene 2008', orden: 2007.7, actual: false, tipo: 'fellow' },
    { rol: 'Ortopedista y Traumatologo (Urgencias)', institucion: 'Hospital Municipal Lorenzo George', lugar: 'Rio de Janeiro, Brasil', periodo: 'May 2005 - Dic 2006', orden: 2005.5, actual: false, tipo: 'trauma' },
    { rol: 'Residente de Ortopedia y Traumatologia', institucion: 'Hospital Universitario Pedro Ernesto / UERJ', lugar: 'Rio de Janeiro, Brasil', periodo: 'Mar 2004 - Jun 2007', orden: 2004.3, actual: false, tipo: 'residente' },
    { rol: 'Medico General', institucion: 'Hospital Departamental San Juan de Dios', lugar: 'Riosucio, Caldas', periodo: 'Feb 2003 - Dic 2003', orden: 2003.2, actual: false, tipo: 'general' },
    { rol: 'Servicio Social Obligatorio', institucion: 'E.S.E. Unidad Nivel II de Almaguer', lugar: 'Cauca', periodo: 'Jul 2002 - Ene 2003', orden: 2002.7, actual: false, tipo: 'general' },
    { rol: 'Medico Interno', institucion: 'E.S.E. Hospital Universitario San Juan de Dios', lugar: 'Armenia, Quindio', periodo: 'Jul 2001 - Jun 2002', orden: 2001.7, actual: false, tipo: 'general' },
  ],

  docencia: [
    { rol: 'Docente Asistencial - Unidad de Ortopedia y Traumatologia', institucion: 'E.S.E. Hospital Departamental San Vicente de Paul', lugar: 'Garzón, Huila', periodo: 'Oct 2014 - Ago 2021', orden: 2014.10,
      detalle: 'Grupos de medicos internos de la Universidad Nacional de Colombia y la Universidad Surcolombiana.' },
  ],

  publicaciones: [
    { titulo: 'Artroplastia Total de Cadera en la Osteonecrosis de la Cabeza Femoral', tipo: 'Congreso', fuente: '38 Congreso Braseno de Ortopedia y Traumatologia - Fortaleza, Ceara', anio: 2006, orden: 2006.11, estado: 'publicado' },
    { titulo: 'Avaliacao Pre-participacao em Individuos que Realizam Exercicios de Contra-Resistencia de 15-60 Años', tipo: 'Monografia', fuente: 'Curso de Posgraduacion en Medicina del Deporte - Universidad Veiga de Almeida, Rio de Janeiro', anio: 2007, orden: 2007.10, estado: 'publicado' },
    { titulo: 'Evaluacion de los Sistemas Cuadriceps-Patelotibial y Triceps-Calcaneo-Plantar en la Infancia y Adolescencia', tipo: 'Fellowship', fuente: 'Ortopedia y Traumatologia Infantil - UFRJ, Rio de Janeiro', anio: 2008, orden: 2008.1, estado: 'publicado' },
    { titulo: 'Tecnica MIO en fracturas de la diafisis femoral manejadas con Clavo Endomedular Lateral (LFN) no fresado', tipo: 'Congreso', fuente: '64 Congreso Nacional SCCOT - Cartagena, Colombia', anio: 2019, orden: 2019.5, estado: 'publicado' },
    { titulo: 'Tecnica MIO en fracturas de tibia distal manejadas con clavo endomedular multibloqueado no fresado', tipo: 'Congreso', fuente: '64 Congreso Nacional SCCOT - Cartagena, Colombia', anio: 2019, orden: 2019.5, estado: 'publicado' },
    { titulo: 'Fijacion con placa superior versus fijacion con placa antero-inferior para el tratamiento de fracturas del tercio medio de la clavula', tipo: 'Articulo', fuente: 'Revista de la Facultad de Medicina, 69(2)', anio: 2021, orden: 2021.1, doi: '10.15446/revfacmed.v69n2.80176', estado: 'retractado' },
    { titulo: 'Placa superior vs. placa antero-inferior en fracturas del tercio medio de la clavula: estudio de cohorte longitudinal', tipo: 'Articulo', fuente: 'Revista Colombiana de Ortopedia y Traumatologia, 35:3-11', anio: 2021, orden: 2021.1, doi: '10.1016/j.rccot.2020.10.007', estado: 'publicado' },
    { titulo: 'Factores que influyen en el desarrollo de competencias en ortopedia y traumatologia durante el internado medico', tipo: 'Articulo', fuente: 'Revista Cubana de Ortopedia y Traumatologia, 36(2)', anio: 2022, orden: 2022.1, url: 'http://www.revortopedia.sld.cu/index.php/revortopedia/article/view/528', estado: 'publicado' },
    { titulo: 'Caracterizacion de las fracturas en la poblacion pediatrica: estudio multicentrico colombiano', tipo: 'Articulo', fuente: 'Revista Colombiana de Ortopedia y Traumatologia, 36(2):72-80', anio: 2022, orden: 2022.5, doi: '10.1016/j.rccot.2022.05.006', estado: 'publicado' },
    { titulo: 'Uso de vidrio bioactivo en el tratamiento de osteomielitis aguda en un paciente pediatrico: reporte de caso', tipo: 'Articulo', fuente: 'Revista Cubana de Ortopedia y Traumatologia, 38', anio: 2024, orden: 2024.1, url: 'https://revortopedia.sld.cu/index.php/revortopedia/article/view/540', estado: 'publicado' },
  ],
};

export default TRAYECTORIA;