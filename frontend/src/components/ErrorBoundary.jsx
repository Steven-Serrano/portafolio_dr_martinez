import { Component } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

// Captura errores de render en TODO el arbol hijo y los muestra en pantalla
// con estilo clay, en lugar de dejar la pagina en blanco.
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    // Tambien se imprime en consola/terminal para depurar
    console.error('[ErrorBoundary]', error, info?.componentStack);
  }
  reload = () => { this.setState({ hasError: false, error: null }); window.location.reload(); };
  goHome = () => { this.setState({ hasError: false, error: null }); window.location.href = '/'; };

  render() {
    if (this.state.hasError) {
      const msg = this.state.error?.message || 'Error desconocido al renderizar.';
      const stack = this.state.error?.stack || '';
      return (
        <div className="min-h-screen bg-cream flex items-center justify-center p-6">
          <div className="clay w-full max-w-2xl p-8 md:p-10">
            <div className="flex items-center gap-3 mb-4">
              <span className="grid place-items-center w-12 h-12 rounded-2xl bg-coral-400 text-white shadow-glow-coral">
                <AlertTriangle className="w-6 h-6" />
              </span>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-ink">
                Algo se rompio al pintar
              </h1>
            </div>
            <p className="text-ink-soft font-body mb-4">
              No es tu navegador ni tu pantalla: es un error de codigo que esta caja atrapo
              para que no veas un lienzo en blanco. Copia el mensaje de abajo y pegalo en el chat.
            </p>
            <pre className="bg-ink text-coral-200 text-xs font-mono p-4 rounded-2xl overflow-auto max-h-48 whitespace-pre-wrap break-words shadow-clay-inset">
{msg}
{stack ? '\n--- stack ---\n' + stack : ''}
            </pre>
            <div className="flex flex-wrap gap-3 mt-6">
              <button onClick={this.reload}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-500 text-white font-heading font-bold shadow-clay hover:shadow-glow-sky transition-all">
                <RefreshCw className="w-4 h-4" /> Recargar
              </button>
              <button onClick={this.goHome}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-paper text-ink border-2 border-sky-100 font-heading font-bold shadow-clay-sm hover:shadow-clay transition-all">
                <Home className="w-4 h-4" /> Ir al inicio
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
export default ErrorBoundary;