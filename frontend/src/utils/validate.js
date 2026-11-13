export const isEmail = (v='')=> /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());
export const minLen = (v,n)=> String(v||'').trim().length >= n;
export const matchPass = (a,b)=> a===b && !!a;
export const safeUrl = (v='')=>{ try{ const u=new URL(String(v)); return u.protocol==='https:'||u.protocol==='http:'; }catch{return false;} };
export const clamp = (v,min,max)=> Math.min(max, Math.max(min, Number(v)||0));
export const sanitizeText = (v='')=> String(v).replace(/[<>]/g,'').slice(0,2000);