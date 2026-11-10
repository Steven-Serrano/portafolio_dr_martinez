import { motion } from 'framer-motion';
import { Award, GraduationCap, Users, BookOpen } from 'lucide-react';

const highlights = [
  { icon: <Award className="w-6 h-6" />, label: '15+ años', desc: 'de experiencia' },
  { icon: <GraduationCap className="w-6 h-6" />, label: 'Formacion', desc: 'Brasil - UFRJ' },
  { icon: <Users className="w-6 h-6" />, label: '+500', desc: 'familias atendidas' },
  { icon: <BookOpen className="w-6 h-6" />, label: 'Miembro', desc: 'SCCOT, SOCOIN' },
];

export const AboutSection = () => {
  return (
    <section id="sobre-mi" className="py-20 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative bg-gradient-to-br from-sky-100 to-mint-100 rounded-[3rem] p-8 shadow-clay">
              <img 
                src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=600" 
                alt="Dr. Martinez" 
                className="w-full rounded-[2rem] object-cover aspect-square"
              />
              <div className="absolute -bottom-6 -right-6 bg-white p-4 rounded-2xl shadow-clay border-2 border-white">
                <div className="flex items-center gap-3">
                  <div className="bg-sky-400 p-3 rounded-xl">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-heading font-bold text-slate-800">Certificado</p>
                    <p className="font-body text-xs text-slate-500">AO Foundation Faculty</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-mint-50 rounded-full mb-4">
              <span className="font-heading font-bold text-mint-600 text-sm">Sobre mi</span>
            </div>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-800 mb-6 text-balance">
              Dr. Jose Ignacio <br />
              <span className="text-sky-500">Martinez Suarez</span>
            </h2>
            <p className="text-slate-600 font-body leading-relaxed mb-4">
              Medico ortopedista y traumatólogo, especialista en ortopedia infantil con mas de 15 años de experiencia en el manejo de patologias comunes y traumaticas de las extremidades en la poblacion pediatrica.
            </p>
            <p className="text-slate-600 font-body leading-relaxed mb-6">
              Formado en la Universidad Federal de Rio de Janeiro, Brasil. Miembro titular de la SCCOT, SOCOIN y Faculty de AO Foundation. Especialista en metodo Ponseti para el tratamiento de pie equinovaro.
            </p>

            <div className="grid grid-cols-2 gap-4">
              {highlights.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-cream rounded-2xl p-4 shadow-clay-sm border-2 border-white"
                >
                  <div className="text-sky-500 mb-2">{item.icon}</div>
                  <p className="font-heading font-bold text-slate-800">{item.label}</p>
                  <p className="font-body text-xs text-slate-500">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
