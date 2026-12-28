import { useScrollReveal } from '../hooks/useScrollReveal';
import { DesignSystemHero } from './design-system/DesignSystemHero';
import { FoundationsSection } from './design-system/FoundationsSection';
import { TypeSpaceMaterialsSection } from './design-system/TypeSpaceMaterialsSection';
import { InteractionSection } from './design-system/InteractionSection';
import { LiveFramesSection } from './design-system/LiveFramesSection';

export function DesignSystemPage() {
  useScrollReveal();

  return (
    <main id="main-content" tabIndex={-1} className="ds-main">
      <div className="ds-wrap">
        <DesignSystemHero />
        <FoundationsSection />
        <TypeSpaceMaterialsSection />
        <InteractionSection />
        <LiveFramesSection />
      </div>
    </main>
  );
}
