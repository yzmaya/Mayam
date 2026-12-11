const SUPABASE_URL  = 'https://wbujrdnolbdcleejnrft.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndidWpyZG5vbGJkY2xlZWpucmZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3MTUzNTUsImV4cCI6MjA5NTI5MTM1NX0.vkzxEe7tvbXwQOOYGYKEJbsXQ-HOAobxnB-PRxOpkCc';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON);

const { useEffect, useState } = React;
function Page() {
  useEffect(() => { if (window.lucide) window.lucide.createIcons(); });
  const [layout, setLayout] = useState(() => localStorage.getItem('mayam-projects-layout') || 'grid');
  const [projects, setProjects] = useState(null);
  useEffect(() => { localStorage.setItem('mayam-projects-layout', layout); }, [layout]);

  useEffect(() => {
    sb.from('agent_projects')
      .select('*')
      .eq('service', 'maquila-video')
      .eq('status', 'published')
      .order('sort_order', { ascending: true })
      .then(({ data }) => {
        if (data && data.length > 0)
          setProjects(data.map((p, idx) => ({ ...p, idx, metricLabel: p.metric_label || '' })));
        else
          setProjects(makeProjects('maquila-video', 6));
      });
  }, []);

  const displayProjects = projects || makeProjects('maquila-video', 6);

  return (
    <>
      <Header active="maquila-video.html" />
      <main>
        <ServiceHero
          eyebrow="Maquila de video con IA"
          icon="video"
          title="Producción audiovisual"
          titleAccent="con IA generativa."
          description="Somos el aliado técnico de agencias, productoras y casas creativas. Combinamos pipelines de IA generativa con post-producción tradicional para entregar más volumen, en menos tiempo y sin sacrificar craft."
          bullets={[
            'Maquila B2B: tu marca al frente, nosotros detrás',
            'Storyboarding, generación, render y delivery',
            'Variantes para A/B testing en redes y performance',
            'Avatares, locución sintética y motion design',
            'Pipeline auditado: respetamos derechos y likeness',
          ]}
        />
        <ServiceFeatures
          title="De brief a entrega final"
          subtitle="Trabajamos como casa productora con stack IA. Coordinamos, ejecutamos y entregamos masters listos para publicar."
          features={[
            { icon: 'pen-tool', title: 'Pre-producción', desc: 'Storyboard generado y validado, casting de modelos, paleta visual y guion adaptado al modelo.' },
            { icon: 'sparkles', title: 'Generación dirigida', desc: 'Veo, Runway, Sora, Kling y modelos propios. Elegimos el correcto por toma, no por moda.' },
            { icon: 'layers', title: 'Compositing', desc: 'Integramos plates IA con material live-action, retoque de manos, lipsync y continuidad.' },
            { icon: 'speaker', title: 'Audio y locución', desc: 'Voces sintéticas con licencia, foley, score y mezcla 5.1 cuando lo pide el medio.' },
            { icon: 'copy', title: 'Variantes a escala', desc: 'Una pieza madre + 30 cortes para performance. Idiomas, ratios y CTAs distintos.' },
            { icon: 'shield', title: 'Compliance creativo', desc: 'Verificación de derechos, watermarking C2PA y trazabilidad para tu legal y tu cliente.' },
          ]}
        />
        <ProjectsSection projects={displayProjects} layout={layout} setLayout={setLayout} />
      </main>
      <Footer />
      <WhatsAppFloat />
      <AdminProjectPanel sb={sb} service="maquila-video" onProjectsChange={setProjects} showVideo={true} />
    </>
  );
}
ReactDOM.createRoot(document.getElementById('root')).render(<Page />);
