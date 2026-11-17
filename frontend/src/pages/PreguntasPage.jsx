import { motion } from 'framer-motion';
import { FAQSection } from '../components/FAQSection';
export const PreguntasPage = () => (<motion.main className="pt-16 bg-cream" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}><FAQSection /></motion.main>);
export default PreguntasPage;