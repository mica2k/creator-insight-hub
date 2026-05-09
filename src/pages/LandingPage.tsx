import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Sparkles, Users, Zap, Shield, TrendingUp, Calendar, MessageSquare } from 'lucide-react';

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const els = ref.current?.querySelectorAll<HTMLElement>('[data-reveal]') || [];
    const io = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('opacity-100', 'translate-y-0');
          e.target.classList.remove('opacity-0', 'translate-y-6');
        }
      }),
      { threshold: 0.15 }
    );
    els.forEach(el => {
      el.classList.add('opacity-0', 'translate-y-6', 'transition-all', 'duration-700', 'ease-out');
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return ref;
}

const LandingPage = () => {
  const ref = useReveal();

  return (
    <div ref={ref} className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-md bg-background/70 border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-4 h-4 text-primary-foreground" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
            </div>
            <span className="text-lg font-extrabold tracking-tight">Stream<span className="text-primary">Box</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Fonctionnalités</a>
            <a href="#how" className="hover:text-foreground transition-colors">Comment ça marche</a>
            <a href="#agencies" className="hover:text-foreground transition-colors">Pour les agences</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-foreground hover:text-primary transition-colors">Se connecter</Link>
            <Link to="/login?signup=1" className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-md bg-primary text-primary-foreground hover:opacity-90 transition-opacity">
              Créer un compte <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-32 pb-24 md:pt-44 md:pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 -left-20 w-[500px] h-[500px] rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute top-1/3 right-0 w-[400px] h-[400px] rounded-full bg-primary/5 blur-3xl" />
        </div>
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div data-reveal className="inline-flex items-center gap-2 px-3 py-1 mb-6 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
            <Sparkles size={12} /> Plateforme tout-en-un pour agences
          </div>
          <h1 data-reveal className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-[1.05]">
            Pilotez votre écosystème social.<br />
            <span className="text-primary">En une seule plateforme.</span>
          </h1>
          <p data-reveal className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-10">
            StreamBox réunit analytics, ROI, benchmark concurrentiel, reporting white-label et intelligence IA pour les agences qui gèrent plusieurs marques.
          </p>
          <div data-reveal className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/login?signup=1" className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-md bg-primary text-primary-foreground hover:opacity-90 transition-opacity">
              Démarrer gratuitement <ArrowRight size={16} />
            </Link>
            <a href="#features" className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-md border border-border hover:bg-secondary transition-colors">
              Découvrir la plateforme
            </a>
          </div>

          {/* Visual mockup */}
          <div data-reveal className="mt-16 mx-auto max-w-5xl rounded-xl border border-border shadow-2xl overflow-hidden bg-card">
            <div className="h-8 bg-secondary border-b border-border flex items-center gap-1.5 px-4">
              <div className="w-2.5 h-2.5 rounded-full bg-destructive/60" />
              <div className="w-2.5 h-2.5 rounded-full bg-warning/60" />
              <div className="w-2.5 h-2.5 rounded-full bg-success/60" />
            </div>
            <div className="grid grid-cols-4 gap-px bg-border">
              {['Audience', 'Engagement', 'ROAS', 'Croissance'].map((k, i) => (
                <div key={k} className="bg-card p-5 text-left">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">{k}</div>
                  <div className="text-2xl font-bold">{['2.4M', '8.7%', '3.2x', '+24%'][i]}</div>
                  <div className="mt-2 h-8 bg-primary/10 rounded" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 border-t border-border">
        <div className="max-w-6xl mx-auto px-6">
          <div data-reveal className="text-center max-w-2xl mx-auto mb-16">
            <div className="text-xs uppercase tracking-widest text-primary font-bold mb-3">Fonctionnalités</div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">Tout votre écosystème social.</h2>
            <p className="text-muted-foreground text-lg">Des KPIs au reporting client, de la veille concurrentielle aux insights IA — une seule interface.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: BarChart3, title: 'Analytics multi-plateforme', desc: 'Instagram, YouTube, Facebook, TikTok. Données fraîches, dashboards Power-BI ready.' },
              { icon: TrendingUp, title: 'ROI & Conversions', desc: 'Tracking des conversions, ROAS, attribution multi-touch et funnels détaillés.' },
              { icon: Shield, title: 'Benchmark concurrentiel', desc: 'Comparez vos marques à leurs concurrents directs. Share of voice en temps réel.' },
              { icon: Sparkles, title: 'Tendances IA', desc: 'Insights propulsés par IA. Idées de contenu, analyse de miniatures et tendances marché.' },
              { icon: MessageSquare, title: 'Inbox unifiée', desc: 'Tous vos messages, mentions et commentaires centralisés.' },
              { icon: Users, title: 'Reporting white-label', desc: 'Rapports clients PDF/CSV avec leur logo. Programmation hebdomadaire ou mensuelle.' },
            ].map((f) => (
              <div key={f.title} data-reveal className="p-6 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-lg transition-all">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <f.icon size={20} />
                </div>
                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24 bg-secondary/40 border-y border-border">
        <div className="max-w-5xl mx-auto px-6">
          <div data-reveal className="text-center mb-16">
            <div className="text-xs uppercase tracking-widest text-primary font-bold mb-3">Comment ça marche</div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">3 étapes pour démarrer.</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { n: '01', title: 'Créez votre compte', desc: 'Inscription en quelques secondes via email, Google ou Apple.' },
              { n: '02', title: 'Activez votre clé', desc: "Votre agence vous fournit une clé d'accès unique. Saisissez-la pour débloquer vos données." },
              { n: '03', title: 'Pilotez vos marques', desc: 'Accédez à vos dashboards, prenez rendez-vous avec votre account manager.' },
            ].map((s) => (
              <div key={s.n} data-reveal className="relative p-6 rounded-xl bg-card border border-border">
                <div className="text-5xl font-extrabold text-primary/20 mb-3">{s.n}</div>
                <h3 className="font-bold text-lg mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For agencies */}
      <section id="agencies" className="py-24">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <div data-reveal>
            <div className="text-xs uppercase tracking-widest text-primary font-bold mb-3">Pour les agences</div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">Une plateforme pensée pour gérer plusieurs marques.</h2>
            <p className="text-muted-foreground text-lg mb-6">Centralisez toutes les marques de vos clients. Générez des clés d'accès pour chacun. Suivez la performance globale et par marque.</p>
            <ul className="space-y-3 text-sm">
              {['Multi-comptes clients sécurisés', 'Rendez-vous synchronisés', 'Rapports white-label personnalisables', 'Permissions granulaires'].map(t => (
                <li key={t} className="flex items-center gap-3"><Zap size={16} className="text-primary shrink-0" />{t}</li>
              ))}
            </ul>
          </div>
          <div data-reveal className="grid grid-cols-2 gap-3">
            {[BarChart3, Calendar, Users, Sparkles].map((Icon, i) => (
              <div key={i} className="aspect-square rounded-xl border border-border bg-card flex items-center justify-center">
                <Icon size={48} className="text-primary/40" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 border-t border-border">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 data-reveal className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">Prêt à reprendre le contrôle ?</h2>
          <p data-reveal className="text-muted-foreground text-lg mb-8">Rejoignez les agences qui pilotent leur croissance avec StreamBox.</p>
          <div data-reveal>
            <Link to="/login?signup=1" className="inline-flex items-center gap-2 px-8 py-4 text-base font-semibold rounded-md bg-primary text-primary-foreground hover:opacity-90 transition-opacity">
              Démarrer maintenant <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div>© {new Date().getFullYear()} StreamBox — Tous droits réservés</div>
          <div className="flex gap-6"><a href="#" className="hover:text-foreground">Confidentialité</a><a href="#" className="hover:text-foreground">CGU</a><a href="#" className="hover:text-foreground">Contact</a></div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;