# Contrato de API - Portafolio Dr. Martinez (frontend <-> backend)

El frontend consume ESTOS endpoints cuando VITE_USE_MOCK=false. Cada respuesta
debe ser JSON con la forma indicada. Autenticacion: header Authorization: Bearer <jwt>
ya lo inyecta src/services/api.js.

## Auth
| Metodo | Ruta             | Body (request)                          | Respuesta (200)                                              |
|--------|------------------|-----------------------------------------|--------------------------------------------------------------|
| POST   | /auth/login      | { email, password }                     | { token, user:{ id, name, role:'admin'|'parent', email } }    |
| POST   | /auth/register   | { nombre, email, password, confirm }    | { token, user:{ id, name, role:'parent', email } }            |
| GET    | /auth/me         | -                                       | { user:{ id, name, role, email } }                           |
| POST   | /auth/logout     | -                                       | { ok:true }                                                  |

Errores auth -> { message:string } con HTTP 401/400/409.

## Posts (blog multimedia)
| Metodo | Ruta                 | Notas                                                          |
|--------|----------------------|----------------------------------------------------------------|
| GET    | /posts               | Query: categoria, edadRango, tipo, destacado, q, page, limit   |
| GET    | /posts/:slug         | Devuelve un post con campos abajo                              |
| POST   | /posts               | Requiere JWT role=admin                                        |
| PUT    | /posts/:id           | Requiere JWT role=admin                                        |
| DELETE | /posts/:id           | Requiere JWT role=admin                                        |

Shape de un post:
{
  "id":"p1","slug":"metodo-ponseti","tipo":"articulo|video|galeria",
  "titulo":"...","resumen":"...","categoria":"Equinovaro & Ponseti",
  "edadRango":"0-2 anios","imagen":"https://...","destacado":true,
  "contenido":"texto\n\nparrafos\n\n> cita",
  "videoProveedor":"youtube|vimeo|mp4","videoUrl":"...","duracion":6,
  "galeria":["url1","url2"],
  "publicadoEn":"ISO8601","autor":"Dr. ...","lectura":5,
  "likes":12,"likedByMe":false,"comentariosCount":3
}

## Comunidad (likes + comentarios)
| Metodo | Ruta                       | Body                                   | Respuesta                                  |
|--------|----------------------------|----------------------------------------|--------------------------------------------|
| GET    | /posts/:id/likes           | -                                      | { liked:boolean, count:number }            |
| POST   | /posts/:id/like            | -                                      | { liked:boolean, count:number } (toggle)   |
| GET    | /posts/:id/comments        | -                                      | arbol de comentarios (abajo)               |
| POST   | /posts/:id/comments        | { body, parentId?, postSlug, postTitulo } | { comment }                             |
| POST   | /comments/:cid/like        | -                                      | { myLiked:boolean, likes:number }          |
| GET    | /me/likes                  | -                                      | { ids:["p1","p3"] }                        |
| GET    | /me/comments               | -                                      | [comment,...] orden desc por createdAt     |

Shape de comentario (nodo recursivo):
{
  "id":"c-abc","authorId":"p-xyz","author":"Marta, mama de Mateo",
  "role":"parent|admin","body":"...","createdAt":"ISO8601",
  "likes":4,"myLiked":false,"parentId":null,
  "postSlug":"...","postTitulo":"...",
  "replies":[ /* mismos nodos anidados */ ]
}

## Subida de medios (para el CMS del doctor)
Recomendado: endpoint POST /uploads (multipart, campo file) que retorne
{ url:string }. El front manda la URL resultante como imagen/galeria[i]/videoUrl.
Alternativa simple: Cloudinary signed upload desde el backend.

## Errores globales
Toda falla responde { message:string }. El interceptor de api.js muestra toast
con ese mensaje. 401 limpia sesion y redirige a /login.

## CORS
Permite origen del frontend (VITE_APP_URL) con metodos GET/POST/PUT/DELETE/OPTIONS
y headers Authorization, Content-Type.