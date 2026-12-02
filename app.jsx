const SECTIONS = [
  { id: 'top', label: 'Index' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'services', label: 'What I Do' },
  { id: 'archive', label: 'Archive' },
  { id: 'work', label: 'Work' },
  { id: 'stack', label: 'Stack & Tools' },
  { id: 'video', label: 'Video' },
  { id: 'photos', label: 'Photos' },
  { id: 'music', label: 'Music' },
  { id: 'contact', label: 'Contact' },
];

function App() {
  const [active, setActive] = React.useState('top');

  React.useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) setActive(e.target.id);
      });
    }, { threshold: 0.3 });
    SECTIONS.forEach(s => {
      const el = document.getElementById(s.id);
      if (el) obs.observe(el);
    });

    const fadeObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('in');
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.fade-in').forEach(el => fadeObs.observe(el));

    return () => {
      obs.disconnect();
      fadeObs.disconnect();
    };
  }, []);

  const jump = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: 0 });
    else window.scrollTo({ top: el.offsetTop, behavior: 'smooth' });
  };

  const Cursor = window.Cursor;
  const Topbar = window.Topbar;
  const SideNav = window.SideNav;
  const HeroSection = window.HeroSection;
  const AboutSection = window.AboutSection;
  const ExperienceSection = window.ExperienceSection;
  const ServicesSection = window.ServicesSection;
  const ArchiveSection = window.ArchiveSection;
  const WorkSection = window.WorkSection;
  const StackSection = window.StackSection;
  const InstagramSection = window.InstagramSection;
  const VideoSection = window.VideoSection;
  const MusicSection = window.MusicSection;
  const ContactSection = window.ContactSection;

  return (
    <React.Fragment>
      <Cursor />
      <Topbar />
      <SideNav
        sections={SECTIONS}
        active={active}
        onJump={jump}
        dark={['top', 'services', 'work', 'video', 'music', 'contact'].includes(active)}
      />
      <main>
        <HeroSection />
        <AboutSection />
        <ExperienceSection />
        <ServicesSection />
        <ArchiveSection />
        <WorkSection />
        <StackSection />
        <VideoSection />
        <InstagramSection />
        <MusicSection />
        <ContactSection />
      </main>
      <footer className="foot">
        <div className="grow">
          <span>© 2026 Giovanni Tommasi</span>
          <span>Made in Riva del Garda</span>
        </div>
        <div className="grow foot-icons">
          <a href="https://github.com/Giogia" target="_blank" rel="noreferrer" aria-label="GitHub" data-cursor="hover">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.39 1.24-3.23-.13-.31-.54-1.53.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.25 2.87.12 3.18.77.84 1.24 1.92 1.24 3.23 0 4.62-2.81 5.64-5.49 5.94.43.37.82 1.1.82 2.22v3.29c0 .32.22.7.83.58C20.56 22.29 24 17.79 24 12.5 24 5.87 18.63.5 12 .5z"/></svg>
          </a>
          <a href="https://www.linkedin.com/in/giovanni-tommasi/" target="_blank" rel="noreferrer" aria-label="LinkedIn" data-cursor="hover">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z"/></svg>
          </a>
          <a href="mailto:giovannitommasi95@gmail.com" aria-label="Email" data-cursor="hover">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="1.5" y="3" width="21" height="18" rx="2.5"/><path d="m2.5 5.5 9.5 7L21.5 5.5"/></svg>
          </a>
        </div>
      </footer>
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
