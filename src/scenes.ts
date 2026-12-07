/**
 * The hero film: ONE continuous 15 s shot (darts hit the neon fingerprint,
 * the camera dives into its ridges and they become a city of light) cut into
 * three back-to-back segments, so every seam is the same frame on both sides.
 * The closing film (a dart hits the centre of the print) is its own scrub.
 */
import { createElement } from "react";

import type {
  ScrollScrubScene,
  ScrollScrubTheme,
} from "./components/scroll-scrub/scroll-scrub";
import { HeroCta } from "./components/sections";

export const theme: ScrollScrubTheme = {
  accent: "#ffcc33",
  background: "#20124d",
  ink: "#ffffff",
  muted: "rgba(255,255,255,.78)",
};

const film = (name: string) => ({
  clip: `assets/film/${name}.mp4`,
  mobileClip: `assets/film/${name}-mobile.mp4`,
  poster: `assets/film/${name}-poster.jpg`,
  mobilePoster: `assets/film/${name}-mobile-poster.jpg`,
});

export const heroScenes: ScrollScrubScene[] = [
  {
    id: "top",
    label: "Impact",
    kicker: "Dactilar · Digital agency",
    title: "Strategies that make an impact",
    body: "Transforming ideas into unique digital experiences.",
    actions: createElement(HeroCta),
    ...film("hero-01"),
    align: "left",
    scroll: 1.5,
  },
  {
    id: "print",
    label: "Your mark",
    title: "Every brand leaves a print",
    body: "We make sure yours is the one people remember.",
    ...film("hero-02"),
    align: "left",
    scroll: 1.5,
  },
  {
    id: "world",
    label: "Digital world",
    title: "We unlock the digital world",
    body: "Strategy, design and media, working as one to turn attention into sales.",
    ...film("hero-03"),
    align: "left",
    scroll: 1.7,
  },
];

export const markScene: ScrollScrubScene[] = [
  {
    id: "mark",
    label: "Contact",
    kicker: "Let's talk",
    title: "Ready to leave your mark?",
    body: "Contact us today and let's start creating your success story.",
    ...film("mark"),
    align: "right",
    scroll: 1.6,
  },
];
