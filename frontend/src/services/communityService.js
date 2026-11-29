import api from './api';
import { ENV } from '../config/env';
import { USER_KEY } from '../utils/constants';
import { fromBackendComment } from '../utils/backendMapper';

const STATE_KEY='drmartinez_community_v1';
function me(){const r=localStorage.getItem(USER_KEY);if(!r)return null;try{return JSON.parse(r);}catch{return null;}}
function requireUser(){const u=me();if(!u){const e=new Error('Necesitas una cuenta.');e.code='UNAUTHENTICATED';throw e;}return u;}
function uid(p){return p+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);}
function loadState(){try{const r=localStorage.getItem(STATE_KEY);if(r)return JSON.parse(r);}catch{}return seedState();}
function saveState(s){localStorage.setItem(STATE_KEY,JSON.stringify(s));}
function seedState(){
  const fp=['demo-marta','demo-carlos','demo-lucia','demo-andres','demo-sofia'];
  const now=Date.now(),day=86400000;
  const mk=o=>({id:uid('c'),likedBy:[],replies:[],parentId:null,...o});
  const state={
    likedBy:{p1:[fp[0],fp[1],fp[2],fp[3]],p2:[fp[0],fp[4]],p3:[fp[1],fp[2],fp[3],fp[4],fp[0]],p4:[fp[2]],p5:[fp[1],fp[3]]},
    comments:{
      p1:[mk({authorId:fp[0],author:'Marta, mamá de Mateo',role:'parent',body:'Doctor, ¿desde qué edad se puede empezar el Ponseti?',createdAt:new Date(now-3*day).toISOString(),likes:4,likedBy:[fp[1],fp[2]],postSlug:'metodo-ponseti-pie-equinovaro',postTitulo:'El metodo Ponseti',replies:[mk({authorId:'admin-1',author:'Dr. José Ignacio Martínez',role:'admin',body:'Lo ideal es empezar en los primeros días de vida.',createdAt:new Date(now-3*day+3600000).toISOString(),likes:6,likedBy:[fp[0],fp[1],fp[3]]})]}),
           mk({authorId:fp[4],author:'Sofía, papá de Valeria',role:'parent',body:'Nos funcionó perfecto. La ferula fue lo mas dificil pero valió la pena.',createdAt:new Date(now-day).toISOString(),likes:2,likedBy:[fp[0]]})],
      p3:[mk({authorId:fp[1],author:'Carlos, papá de Nicolás',role:'parent',body:'Las fotos ayudan mucho a entender que no es de un día.',createdAt:new Date(now-2*day).toISOString(),likes:3,likedBy:[fp[2]]})],
      p4:[mk({authorId:fp[3],author:'Andrés, papá de Emilia',role:'parent',body:'Emilia se fracturó la muñeca. Leyendo esto entendí por qué el yeso fue distinto.',createdAt:new Date(now-4*day).toISOString(),likes:5,likedBy:[fp[0],fp[4]]})],
    },
  };
  saveState(state);return state;
}
function flatten(nodes,out=[]){for(const n of nodes||[]){out.push(n);if(n.replies&&n.replies.length)flatten(n.replies,out);}return out;}
function findNode(nodes,id){for(const n of nodes||[]){if(n.id===id)return n;if(n.replies&&n.replies.length){const f=findNode(n.replies,id);if(f)return f;}}return null;}
function decorate(node,u){return{...node,myLiked:!!u&&(node.likedBy||[]).includes(u.id),replies:(node.replies||[]).map(r=>decorate(r,u))};}

export async function getPostLikeState(postId){
  if(!ENV.USE_MOCK){
    try{const{data}=await api.get('/publicaciones/'+postId+'/likes');return{success:true,data};}
    catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,250));
  const s=loadState(),ids=s.likedBy[postId]||[],u=me();
  return{success:true,data:{liked:!!u&&ids.includes(u.id),count:ids.length}};
}
export async function toggleLike(postId){
  if(!ENV.USE_MOCK){
    try{const{data}=await api.post('/publicaciones/'+postId+'/like');return{success:true,data};}
    catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,350));
  try{const u=requireUser(),s=loadState(),arr=s.likedBy[postId]||(s.likedBy[postId]=[]),i=arr.indexOf(u.id);
    if(i>=0)arr.splice(i,1);else arr.push(u.id);saveState(s);
    return{success:true,data:{liked:i<0,count:arr.length}};
  }catch(e){return{success:false,code:e.code,error:e.message};}
}
export async function getComments(publicacionId){
  if(!ENV.USE_MOCK){
    try{
      const{data}=await api.get('/comentarios',{params:{publicacion:publicacionId}});
      const items=data.comentarios||data.data||data;
      return{success:true,data:Array.isArray(items)?items.map(c=>{const n=fromBackendComment(c);if(!n.avatar){n.avatar=c.avatar||(c.usuario&&c.usuario.avatar)||(c.autor&&c.autor.avatar)||null;}return n;}):[]};
    }catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,300));
  const s=loadState(),u=me(),tree=(s.comments[publicacionId]||[]).map(c=>decorate(c,u));
  return{success:true,data:tree};
}
export async function addComment(publicacionId,body,parentId,meta={}){
  if(!ENV.USE_MOCK){
    try{
      const{data}=await api.post('/comentarios',{publicacion:publicacionId,contenido:body});
      return{success:true,data:fromBackendComment(data.comentario||data.data||data)};
    }catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,450));
  try{const u=requireUser(),texto=(body||'').trim();
    if(texto.length<2)return{success:false,error:'Escribe algo mas largo.'};
    if(texto.length>1000)return{success:false,error:'Demasiado largo (max 1000).'};
    const s=loadState(),list=s.comments[publicacionId]||(s.comments[publicacionId]=[]);
    const nodo={id:uid('c'),authorId:u.id,author:u.name||'Usuario',role:u.role||'parent',avatar:u.avatar||null,body:texto,createdAt:new Date().toISOString(),likes:0,likedBy:[],parentId:parentId||null,postSlug:meta.slug||'',postTitulo:meta.titulo||'',replies:[]};
    if(parentId){const parent=findNode(list,parentId);if(parent){parent.replies=parent.replies||[];parent.replies.push(nodo);}else list.push(nodo);}else{list.unshift(nodo);}
    saveState(s);return{success:true,data:decorate(nodo,u)};
  }catch(e){return{success:false,code:e.code,error:e.message};}
}
export async function toggleCommentLike(_postId,commentId){
  if(!ENV.USE_MOCK){
    try{const{data}=await api.post('/comentarios/'+commentId+'/like');return{success:true,data};}
    catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,300));
  try{const u=requireUser(),s=loadState(),node=findNode(Object.values(s.comments).flat(),commentId);
    if(!node)return{success:false,error:'Comentario no encontrado.'};
    const arr=node.likedBy||(node.likedBy=[]),i=arr.indexOf(u.id);
    if(i>=0)arr.splice(i,1);else arr.push(u.id);saveState(s);
    return{success:true,data:{myLiked:i<0,likes:arr.length}};
  }catch(e){return{success:false,code:e.code,error:e.message};}
}
export async function getMyLikedIds(){
  if(!ENV.USE_MOCK){
    try{const{data}=await api.get('/usuarios/me/likes');return{success:true,data:data.ids||data};}
    catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,200));
  const u=me();if(!u)return{success:true,data:[]};
  const s=loadState(),ids=Object.keys(s.likedBy).filter(pid=>(s.likedBy[pid]||[]).includes(u.id));
  return{success:true,data:ids};
}
export async function getMyComments(){
  if(!ENV.USE_MOCK){
    try{const{data}=await api.get('/comentarios/mios');return{success:true,data:(data.comentarios||data.data||data).map(fromBackendComment)};}
    catch(e){return{success:false,error:e.message};}
  }
  await new Promise(r=>setTimeout(r,200));
  const u=me();if(!u)return{success:true,data:[]};
  const s=loadState(),out=[];
  for(const pid of Object.keys(s.comments)){for(const c of flatten(s.comments[pid])){if(c.authorId===u.id)out.push({...c,postId:pid});}}
  out.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  return{success:true,data:out};
}