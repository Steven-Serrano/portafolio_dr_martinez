import { motion } from 'framer-motion';
import { ContactSection } from '../components/ContactSection';
export const ContactoPage = () => (<motion.main className="pt-16 bg-cream" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}><ContactSection /></motion.main>);
export default ContactoPage;