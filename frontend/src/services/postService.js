import api from './api';
import { ENV } from '../config/env';
import { slugify, readingTime } from '../utils/format';
import { art } from '../utils/themedArt';
import { toBackendPost, fromBackendPost } from '../utils/backendMapper';

const SAMPLE_VIDEO='https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4';
let MOCK_POSTS=[
  {id:'p1',slug:'metodo-ponseti-pie-equinovaro',tipo:'articulo',titulo:'El método Ponseti: la forma amable de corregir el pie equinovaro',resumen:'Poco yesado, mínima cirugía y mucha paciencia.',categoria:'Equinovaro & Ponseti',edadRango:'0-2 años',imagen:art.equinovaro(),destacado:true,contenido:'El pie equinovaro es una condición congénita frecuente.\n\n> Empezar pronto y no abandonar las férulas es la clave.',publicadoEn:'2026-10-12T10:00:00Z',autor:'Dr. José Ignacio Martínez Suárez'},
  {id:'p2',slug:'video-cuidados-del-yeso-ponseti',tipo:'video',titulo:'Video: cuidados del yeso Ponseti en casa',resumen:'Recurso visual para padres.',categoria:'Equinovaro & Ponseti',edadRango:'0-2 años',imagen:art.video(),destacado:false,videoProveedor:'mp4',videoUrl:SAMPLE_VIDEO,duracion:1,contenido:'Material educativo complementario.',publicadoEn:'2026-10-08T09:00:00Z',autor:'Dr. José Ignacio Martínez Suárez'},
  {id:'p3',slug:'galeria-proceso-pie-zambo',tipo:'galeria',titulo:'Galería: el proceso del pie zambo, paso a paso',resumen:'Secuencia ilustrada del tratamiento.',categoria:'Desarrollo y marcha',edadRango:'0-2 años',imagen:art.galeria(),destacado:false,galeria:[art.yesado(),art.tenotomia(),art.ferula()],contenido:'Imágenes educativas.',publicadoEn:'2026-10-05T14:30:00Z',autor:'Dr. José Ignacio Martínez Suárez'},
  {id:'p4',slug:'fracturas-infantiles-no-adulto-pequeno',tipo:'articulo',titulo:'Fracturas en niños: por qué no son fracturas de adulto pequeño',resumen:'El hueso que crece se rompe distinto.',categoria:'Traumatología infantil',edadRango:'7-12 años',imagen:art.fractura(),destacado:false,contenido:'El hueso pediátrico tiene periostio grueso y fisis.\n\n> Tratar a un niño como adulto pequeño deja secuelas.',publicadoEn:'2026-09-28T09:00:00Z',autor:'Dr. José Ignacio Martínez Suárez'},
  {id:'p5',slug:'mochila-escolar-y-columna',tipo:'articulo',titulo:'Mochila escolar y columna: señales que los padres pasan por alto',resumen:'Prevención de dolor postural.',categoria:'Prevención',edadRango:'Adolescente',imagen:art.mochila(),destacado:false,contenido:'La mochila pesada no causa escoliosis pero sí dolor.\n\nReglas: 10-15% del peso, dos correas.',publicadoEn:'2026-09-15T11:20:00Z',autor:'Dr. José Ignacio Martínez Suárez'},
];
function normalize(post){
  const slug=post.slug||slugify(post.titulo);
  let lectura=post.lectura;
  if(post.tipo==='video')lectura=post.duracion||1;
  else if(post.tipo==='galeria')lectura=(post.galeria||[]).length;
  else lectura=lectura??readingTime(post.contenido||post.resumen||'');
  return{tipo:'articulo',likes:0,likedByMe:false,comentariosCount:0,...post,slug,lectura};
}

export async function getPosts(filters={}){
  if(!ENV.USE_MOCK){
    try{
      const params={};
      if(filters.categoria&&filters.categoria!=='Todas')params.categoria=filters.categoria;
      if(filters.q)params.search=filters.q;
      if(filters.estado)params.estado=filters.estado;
      const{data}=await api.get('/publicaciones',{params});
      const items=data.items||data.publicaciones||data.data||data;
      return{success:true,data:Array.isArray(items)?items.map(fromBackendPost):[fromBackendPost(items)]};
    }catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,550));
  let list=MOCK_POSTS.map(normalize);
  if(filters.categoria&&filters.categoria!=='Todas')list=list.filter(p=>p.categoria===filters.categoria);
  if(filters.edadRango&&filters.edadRango!=='Todas las edades')list=list.filter(p=>p.edadRango===filters.edadRango);
  if(filters.tipo&&filters.tipo!=='Todos')list=list.filter(p=>p.tipo===filters.tipo);
  if(filters.destacado)list=list.filter(p=>p.destacado);
  if(filters.q){const q=filters.q.toLowerCase();list=list.filter(p=>p.titulo.toLowerCase().includes(q)||(p.resumen||'').toLowerCase().includes(q));}
  list.sort((a,b)=>new Date(b.publicadoEn)-new Date(a.publicadoEn));
  return{success:true,data:list};
}

export async function getPostBySlug(slug){
  if(!ENV.USE_MOCK){
    try{
      let data;
      try{ ({data}=await api.get('/publicaciones/slug/'+slug)); }
      catch{ ({data}=await api.get('/publicaciones/'+slug)); }
      const item=data.publicacion||data.data||data;
      return{success:true,data:fromBackendPost(item)};
    }catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,350));
  const post=MOCK_POSTS.map(normalize).find(p=>p.slug===slug);
  if(!post)return{success:false,error:'Artículo no encontrado.'};
  return{success:true,data:post};
}

export async function createPost(payload){
  if(!ENV.USE_MOCK){
    try{
      const cuerpo=toBackendPost(payload);
      const{data}=await api.post('/publicaciones',cuerpo);
      return{success:true,data:fromBackendPost(data.publicacion||data.data||data)};
    }catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,750));
  const post=normalize({...payload,id:'p'+Date.now(),publicadoEn:new Date().toISOString(),autor:payload.autor||'Dr. José Ignacio Martínez Suárez'});
  MOCK_POSTS=[post,...MOCK_POSTS];
  return{success:true,data:post};
}

export async function updatePost(id,payload){
  if(!ENV.USE_MOCK){
    try{
      const cuerpo=toBackendPost(payload);
      const{data}=await api.put('/publicaciones/'+id,cuerpo);
      return{success:true,data:fromBackendPost(data.publicacion||data.data||data)};
    }catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,650));
  MOCK_POSTS=MOCK_POSTS.map(p=>p.id===id?normalize({...p,...payload}):p);
  return{success:true,data:MOCK_POSTS.find(p=>p.id===id)};
}

export async function deletePost(id){
  if(!ENV.USE_MOCK){
    try{ await api.delete('/publicaciones/'+id); return{success:true}; }
    catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,450));
  MOCK_POSTS=MOCK_POSTS.filter(p=>p.id!==id);
  return{success:true};
}