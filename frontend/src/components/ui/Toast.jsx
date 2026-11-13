import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '../../utils/cn';

const ToastCtx = createContext(null);
const KIND = {
  ok:    { icon: <CheckCircle2 className="w-5 h-5"/>, cls: 'bg-mint-50 border-mint-200 text-mint-600' },
  error: { icon: <AlertTriangle className="w-5 h-5"/>, cls: 'bg-coral-50 border-coral-200 text-coral-500' },
  info:  { icon: <Info className="w-5 h-5"/>, cls: 'bg-sky-50 border-sky-200 text-sky-600' },
};

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((msg, kind='info', ttl=4200) => {
    const id = Date.now()+Math.random();
    setItems((prev)=>[...prev,{id,msg,kind}]);
    if (ttl) setTimeout(()=>setItems((prev)=>prev.filter((t)=>t.id!==id)), ttl);
  }, []);
  const dismiss = useCallback((id)=>setItems((prev)=>prev.filter((t)=>t.id!==id)),[]);
  const value = useMemo(()=>({ push }), [push]);
  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="fixed bottom-4 right-4 z-[80] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]">
        <AnimatePresence>
          {items.map((t)=>(
            <motion.div key={t.id} layout initial={{opacity:0,y:20,scale:0.95}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,x:40,scale:0.9}}
              transition={{type:'spring',stiffness:300,damping:26}}
              className={cn('clay rounded-2xl px-4 py-3 flex items-start gap-3 border shadow-clay', KIND[t.kind].cls)}>
              <span className="shrink-0 mt-0.5">{KIND[t.kind].icon}</span>
              <p className="flex-1 font-body text-sm leading-snug">{t.msg}</p>
              <button onClick={()=>dismiss(t.id)} className="shrink-0 p-1 rounded-lg hover:bg-white/40"><X className="w-4 h-4"/></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}
export function useToast(){ const c=useContext(ToastCtx); if(!c) throw new Error('useToast dentro de <ToastProvider>'); return c; }
export default ToastCtx;