import "./reset.css";
import "./site.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ScrollScrub } from "./components/scroll-scrub/scroll-scrub";
import { SiteNav } from "./components/nav";
import { About, Band, Contact, Footer, Impact, Services, Work } from "./components/sections";
import { heroScenes, markScene, theme } from "./scenes";

function App() {
  return (
    <div className="dc-site">
      <SiteNav />
      <main>
        <ScrollScrub className="dc-hero" scenes={heroScenes} theme={theme} />
        <Band />
        <Services />
        <Work />
        <Impact />
        <About />
        <div id="contact">
          <ScrollScrub className="dc-mark" scenes={markScene} theme={theme} />
          <Contact />
        </div>
      </main>
      <Footer />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
