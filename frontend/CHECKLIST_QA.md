# Checklist QA - Portafolio Dr. Martinez (correr ANTES de deploy)

## Visual / UX
- [ ] Hero: titulo brota palabra a palabra; subrayado amarillo se dibuja; stickers siguen el mouse.
- [ ] Bento especialidades: 8 tarjetas, tilt 3D + brillo holografico al hover.
- [ ] Marquee sociedades/logros rueda sin cortes.
- [ ] Sobre mi: polaroid se endereza al hover; 6 contadores suben desde 0 al entrar en viewport.
- [ ] Trayectoria: linea crece al scroll; filtros re-acomodan con layout animation.
- [ ] Articulo retractado NO visible en publico (flag MOSTRAR_RETRACTADOS=false).
- [ ] Blog teaser home: 3 tarjetas + boton Ver todo el blog.
- [ ] /blog: busqueda debounce 300ms; filtros categoria+edad+tipo; skeletons shimmer; vacio/error con retry.
- [ ] /blog/:slug: capitular, pull-quotes (> ), barra progreso fixed top-0; video embebido; galeria lightbox CENTRADO; concordancia N comentario(s).
- [ ] Navbar glass compacta al scroll; scroll-spy ilumina seccion activa; drawer movil resorte.
- [ ] Footer: telefono/email/mapa clickeables; ano dinamico.
- [ ] Logo ositos: si pusiste imagen real en public/images/logo-ositos.png -> USE_IMAGE=true en Logo.jsx.

## Roles / Auth
- [ ] Doctor: admin@drmartinez.com / admin123 -> entra a /admin (CMS).
- [ ] Papito registro: crea cuenta parent -> va a / , NO a /admin.
- [ ] /admin protegido: papito que intenta /admin -> redirige /.
- [ ] /mi-cuenta accesible para parent y admin.
- [ ] Logout limpia token/user y vuelve a estado anonimo.

## Comunidad
- [ ] Sin sesion: like/comentar -> modal LoginGate -> lleva a /login.
- [ ] Con sesion parent: like post (corazon llena + contador + resorte); like comentario; comentar; responder (anidado con linea guia).
- [ ] Persiste tras recarga (localStorage mock) / tras refresh real (backend).
- [ ] /mi-cuenta: pestanas Mis likes (grilla posts) y Mis comentarios (lista con link al post).

## CMS (modo backend)
- [ ] Crear articulo/video/galeria con validacion por campo (rojo inline).
- [ ] Vista previa refleja titulo/resumen/portada/tipo.
- [ ] Editar pre-carga form; Cancelar resetea.
- [ ] Eliminar pide confirm.
- [ ] Destacado marca chip en lector/blog.

## Responsivo
- [ ] Movil (<640): hero apila; bento 1 col; timeline rail izquierdo; navbar drawer; footer 1 col.
- [ ] Tablet (768-1024): bento 2-3 col; login split oculto (solo form).
- [ ] Desktop: todo como diseno.

## Performance / Build
- [ ] npm run build sin errores ni warnings criticos.
- [ ] Lighthouse >= 90 en Performance/A11y/SEO (correr en preview: npm run preview).
- [ ] Bundle inicial razonable (routes lazy: blog/admin/login/mi-cuenta separados).
- [ ] Imagines con loading=lazy excepto above-fold (hero eager).
- [ ] Fuentes preload/preconnect presentes.

## Accesibilidad
- [ ] Contraste texto/ink sobre cream/paper AA.
- [ ] focus-visible en inputs/botones/chips.
- [ ] prefers-reduced-motion respeta animaciones (CSS global).
- [ ] aria-labels en icon-buttons (cerrar menu, limpiar search, mostrar pass, cerrar lightbox).
- [ ] Headings jerarquicos h1->h2->h3 por seccion.

## Backend switch (cuando exista)
- [ ] Copiar .env.example -> .env.local ; VITE_USE_MOCK=false ; VITE_API_URL=<tu api>.
- [ ] Verificar CORS permite dominio front.
- [ ] Probar flujo completo contra CONTRACTO_API.md (auth->posts->comunidad->uploads).
- [ ] Moderacion: comentarios de parent requieren aprobacion o filtro spam (decision tuya en backend).