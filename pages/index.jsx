const { useEffect } = React;
function HomePage() {
  useEffect(() => { if (window.lucide) window.lucide.createIcons(); }, []);
  return (
    <>
      <Header active="index.html" />
      <main>
        <HeroSplit />
        <LogoStrip />
        <ProblemSection />
        <ServicesSection />
        <ImpactSection />
        <ProcessSection />
        <NewsletterSection />
        <CTASection />
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
ReactDOM.createRoot(document.getElementById('root')).render(<HomePage />);
