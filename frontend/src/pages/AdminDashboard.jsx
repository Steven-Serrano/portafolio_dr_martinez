import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getPosts, createPost, deletePost } from '../services/postService';
import { Plus, Trash2, Edit, FileText, Loader2, Image as ImageIcon, LayoutDashboard, PenLine, LogOut, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [activeTab, setActiveTab] = useState('crear');
  
  const [formData, setFormData] = useState({
    title: '', summary: '', category: 'Prevencion', 
    ageRange: '0-2 años', coverImage: '', content: ''
  });

  const fetchPosts = async () => {
    setLoading(true);
    const response = await getPosts();
    if (response.success) setPosts(response.data);
    setLoading(false);
  };

  useEffect(() => { fetchPosts(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    const response = await createPost(formData);
    if (response.success) {
      setFormData({ title: '', summary: '', category: 'Prevencion', ageRange: '0-2 años', coverImage: '', content: '' });
      fetchPosts();
      setActiveTab('publicaciones');
    }
    setIsCreating(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Estas seguro de eliminar este articulo?')) {
      await deletePost(id);
      fetchPosts();
    }
  };

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'crear', label: 'Crear Post', icon: <PenLine className="w-5 h-5" /> },
    { id: 'publicaciones', label: 'Mis Publicaciones', icon: <FileText className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 bg-navy-900 flex-col p-6">
        <div className="mb-8">
          <div className="flex items-center gap-3 text-white">
            <div className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="font-heading font-bold text-sm">Dr. Martinez</p>
              <p className="text-sky-300 text-xs">Panel Admin</p>
            </div>
          </div>
        </div>

        <nav className="space-y-2 flex-grow">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-heading font-semibold text-sm transition-all ${
                activeTab === item.id 
                  ? 'bg-sky-500 text-white shadow-lg' 
                  : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="space-y-2 pt-6 border-t border-white/10">
          <Link to="/" className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-heading font-semibold text-sm text-slate-300 hover:bg-white/10 transition-all">
            <Home className="w-5 h-5" />
            Ver sitio
          </Link>
          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-heading font-semibold text-sm text-coral-300 hover:bg-white/10 transition-all">
            <LogOut className="w-5 h-5" />
            Cerrar Sesion
          </button>
        </div>
      </aside>

      {/* Contenido principal */}
      <main className="flex-grow p-6 lg:p-10">
        {/* Header movil */}
        <div className="lg:hidden mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold font-heading">Panel Admin</h1>
            <button onClick={logout} className="text-coral-400"><LogOut className="w-5 h-5" /></button>
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl font-heading font-bold text-sm ${
                  activeTab === item.id ? 'bg-sky-500 text-white' : 'bg-white text-slate-600'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'dashboard' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold text-slate-800 font-heading mb-2">
                Bienvenido, Doctor
              </h1>
              <p className="text-slate-500 font-body">Gestiona tu contenido y comparte con mas familias.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-3xl p-6 shadow-clay-sm border-2 border-white">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-sky-100 p-3 rounded-2xl">
                    <FileText className="w-6 h-6 text-sky-600" />
                  </div>
                </div>
                <p className="text-3xl font-extrabold text-slate-800 font-heading">{posts.length}</p>
                <p className="text-slate-500 font-body text-sm">Publicaciones</p>
              </div>
              <div className="bg-white rounded-3xl p-6 shadow-clay-sm border-2 border-white">
                <div className="bg-mint-100 p-3 rounded-2xl mb-4">
                  <Home className="w-6 h-6 text-mint-600" />
                </div>
                <p className="text-3xl font-extrabold text-slate-800 font-heading">4.8k</p>
                <p className="text-slate-500 font-body text-sm">Visitas</p>
              </div>
              <div className="bg-white rounded-3xl p-6 shadow-clay-sm border-2 border-white">
                <div className="bg-coral-100 p-3 rounded-2xl mb-4">
                  <Edit className="w-6 h-6 text-coral-500" />
                </div>
                <p className="text-3xl font-extrabold text-slate-800 font-heading">98%</p>
                <p className="text-slate-500 font-body text-sm">Interaccion</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-clay-sm border-2 border-white">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold font-heading">Ultimas Publicaciones</h2>
                <button onClick={() => setActiveTab('publicaciones')} className="text-sky-500 font-bold font-heading text-sm">Ver todas</button>
              </div>
              <div className="space-y-3">
                {posts.slice(0, 3).map((post) => (
                  <div key={post.id} className="flex items-center gap-4 p-3 hover:bg-cream rounded-2xl transition-colors">
                    <img src={post.coverImage} alt="" className="w-16 h-16 object-cover rounded-xl" />
                    <div className="flex-grow">
                      <h3 className="font-bold text-slate-800 font-heading text-sm">{post.title}</h3>
                      <p className="text-xs text-slate-500 font-body">Publicado - {new Date(post.publishedAt).toLocaleDateString('es-CO')}</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2 text-slate-400 hover:text-sky-500 hover:bg-sky-50 rounded-xl"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(post.id)} className="p-2 text-slate-400 hover:text-coral-500 hover:bg-coral-50 rounded-xl"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'crear' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="text-3xl font-extrabold text-slate-800 font-heading mb-8">Crear Nueva Publicacion</h1>
            <div className="bg-white rounded-3xl shadow-clay-sm border-2 border-white p-8 max-w-3xl">
              <form onSubmit={handleCreate} className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 font-heading">Titulo</label>
                  <input
                    type="text" required
                    className="w-full px-4 py-3 bg-cream border-2 border-sky-100 rounded-2xl focus:ring-2 focus:ring-sky-400 outline-none font-body"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                  />
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2 font-heading">Categoria</label>
                    <select
                      className="w-full px-4 py-3 bg-cream border-2 border-sky-100 rounded-2xl focus:ring-2 focus:ring-sky-400 outline-none font-body"
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                    >
                      <option>Prevencion</option>
                      <option>Traumatologia</option>
                      <option>Desarrollo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2 font-heading">Rango de Edad</label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 bg-cream border-2 border-sky-100 rounded-2xl focus:ring-2 focus:ring-sky-400 outline-none font-body"
                      value={formData.ageRange}
                      onChange={(e) => setFormData({...formData, ageRange: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 font-heading">URL de Imagen</label>
                  <div className="relative">
                    <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="url"
                      placeholder="https://..."
                      className="w-full pl-12 pr-4 py-3 bg-cream border-2 border-sky-100 rounded-2xl focus:ring-2 focus:ring-sky-400 outline-none font-body"
                      value={formData.coverImage}
                      onChange={(e) => setFormData({...formData, coverImage: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 font-heading">Resumen</label>
                  <textarea
                    required rows="3"
                    className="w-full px-4 py-3 bg-cream border-2 border-sky-100 rounded-2xl focus:ring-2 focus:ring-sky-400 outline-none font-body resize-none"
                    value={formData.summary}
                    onChange={(e) => setFormData({...formData, summary: e.target.value})}
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 font-heading">Contenido Completo</label>
                  <textarea
                    required rows="8"
                    className="w-full px-4 py-3 bg-cream border-2 border-sky-100 rounded-2xl focus:ring-2 focus:ring-sky-400 outline-none font-body resize-none"
                    value={formData.content}
                    onChange={(e) => setFormData({...formData, content: e.target.value})}
                  ></textarea>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isCreating}
                  className="w-full py-4 bg-sky-500 text-white rounded-2xl font-heading font-bold shadow-clay hover:shadow-clay-hover disabled:opacity-70 flex items-center justify-center gap-2"
                >
                  {isCreating ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Plus className="w-5 h-5" /> Publicar Articulo</>}
                </motion.button>
              </form>
            </div>
          </motion.div>
        )}

        {activeTab === 'publicaciones' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h1 className="text-3xl font-extrabold text-slate-800 font-heading mb-8">Mis Publicaciones</h1>
            <div className="bg-white rounded-3xl shadow-clay-sm border-2 border-white overflow-hidden">
              {loading ? (
                <div className="p-12 text-center">
                  <Loader2 className="w-10 h-10 animate-spin mx-auto mb-3 text-sky-500" />
                  <p className="text-slate-500 font-body">Cargando publicaciones...</p>
                </div>
              ) : posts.length === 0 ? (
                <div className="p-12 text-center text-slate-400 font-body">
                  No hay articulos publicados aun.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {posts.map((post) => (
                    <div key={post.id} className="p-6 flex flex-col md:flex-row gap-4 hover:bg-cream/50 transition-colors">
                      <img src={post.coverImage} alt="" className="w-full md:w-32 h-32 object-cover rounded-2xl shadow-clay-sm" />
                      <div className="flex-grow">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className="px-3 py-1 bg-sky-50 text-sky-600 rounded-full text-xs font-bold font-heading">{post.category}</span>
                          <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-bold font-heading">{post.ageRange}</span>
                          <span className="text-xs text-slate-400 font-body">{new Date(post.publishedAt).toLocaleDateString('es-CO')}</span>
                        </div>
                        <h3 className="font-bold text-slate-800 font-heading mb-1">{post.title}</h3>
                        <p className="text-sm text-slate-500 font-body line-clamp-2">{post.summary}</p>
                      </div>
                      <div className="flex md:flex-col gap-2 justify-end">
                        <button className="p-2 text-slate-400 hover:text-sky-500 hover:bg-sky-50 rounded-xl transition-colors">
                          <Edit className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleDelete(post.id)}
                          className="p-2 text-slate-400 hover:text-coral-500 hover:bg-coral-50 rounded-xl transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};
