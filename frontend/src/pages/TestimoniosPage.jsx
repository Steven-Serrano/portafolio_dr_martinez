import { motion } from 'framer-motion';
import { TestimoniosSection } from '../components/TestimoniosSection';
export const TestimoniosPage = () => (<motion.main className="pt-16 bg-cream" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}><TestimoniosSection /></motion.main>);
export default TestimoniosPage;