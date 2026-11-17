import { motion } from 'framer-motion';
import { AboutSection } from '../components/AboutSection';
import { TimelineSection } from '../components/TimelineSection';
export const SobreMiPage = () => (<motion.main className="pt-16 bg-cream" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}><AboutSection /><TimelineSection /></motion.main>);
export default SobreMiPage;