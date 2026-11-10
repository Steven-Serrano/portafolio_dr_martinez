import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getPosts } from '../services/postService';
import { BookOpen, Clock, Tag, ArrowRight } from 'lucide-react';

export const BlogSection = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('Todas');

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      const response = await getPosts(filter !== 'Todas' ? { category: filter } : {});
      if (response.success) setPosts(response.data);
      setLoading(false);
    };
    fetchPosts();
  }, [filter]);

  const categories = ['Todas', 'Prevencion', 'Traumatologia', 'Desarrollo'];

  return (
    <section id="blog" className="py-20 bg-gradient-to-b from-white to-cream relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-coral-50 rounded-full mb-4">
            <span className="font-heading font-bold text-coral-500 text-sm">Consejos para Padres</span>
          </div>
          <h2 className="text-3xl lg:text-5xl font-extrabold text-slate-800 mb-4 text-balance">
            Informacion confiable para <br />
            <span className="text-sky-500">el cuidado de tus hijos</span>
          </h2>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-2.5 rounded-full font-heading font-bold text-sm transition-all ${
                filter === cat 
                  ? 'bg-sky-500 text-white shadow-clay' 
                  : 'bg-white text-slate-600 hover:bg-sky-50 border-2 border-sky-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-3xl h-96 animate-pulse shadow-clay-sm"></div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, index) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -8 }}
                className="bg-white rounded-3xl overflow-hidden shadow-clay hover:shadow-clay-hover border-2 border-white transition-all flex flex-col"
              >
                <div className="h-56 overflow-hidden relative">
                  <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover transition-transform duration-500 hover:scale-110" />
                  <div className="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur text-sky-600 rounded-full text-xs font-bold font-heading flex items-center gap-1">
                    <Tag className="w-3 h-3" /> {post.category}
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex items-center gap-3 mb-3 text-xs text-slate-500 font-body">
                    <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full font-bold">
                      {post.ageRange}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {post.readTime} min lectura
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-3 font-heading leading-tight">{post.title}</h3>
                  <p className="text-slate-600 font-body text-sm leading-relaxed mb-6 flex-grow">{post.summary}</p>
                  <button className="w-full py-3 bg-sky-50 text-sky-600 font-heading font-bold rounded-2xl hover:bg-sky-100 transition-colors flex items-center justify-center gap-2 group">
                    Leer mas
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
