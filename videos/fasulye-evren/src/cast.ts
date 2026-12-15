// Fasulye Evren's own original cast: used on screen in the "Ya ... olsaydı?" story videos.
// Stories may be about Marvel, but every character drawn here is an original design.
import { Outfit, HERO_HOOKS, INK, rrect } from "./toon";

/** Profesör Fasulye: the channel's narrator. Mustard cardigan, white tuft, round glasses, red bow tie. */
HERO_HOOKS.prof = {
  head: (p, c) => {
    const u = c.u, y = c.hc - 6 * u;
    for (const s of [-1, 1]) p.ell(300 + s * 24 * u + 6 * u * c.facing, y, 17 * u, 17 * u, null, 3.2 * u);
    p.stroke([[300 - 7 * u + 6 * u * c.facing, y], [300 + 7 * u + 6 * u * c.facing, y]], 3 * u, INK);
  },
  torso: (p, c) => {
    const u = c.u, x = c.tcx, y = c.chin + 0.06 * c.HH;
    p.poly([[x, y], [x - 22 * u, y - 11 * u], [x - 22 * u, y + 11 * u]], "#d8343a", 2 * u);
    p.poly([[x, y], [x + 22 * u, y - 11 * u], [x + 22 * u, y + 11 * u]], "#d8343a", 2 * u);
    p.ell(x, y, 6 * u, 6 * u, "#b0262c", 2 * u);
  },
};
export const PROF: Outfit = { jacket: "#d9a63a", pants: "#5a4632", boots: "#3a2a1e", hat: "hair", hair: "#f4f2ee", hero: "prof", belt: null };

/** Bip: a small helper robot. Light grey, cyan visor band, antenna with a yellow ball, chest light. */
const visor = (col: string, glow: string) => (p: any, c: any) => {
  const u = c.u, y = c.hc - 6 * u, w = c.W * 0.42;
  p.poly(rrect(300 - w, y - 13 * u, 300 + w, y + 13 * u, 12 * u), col, 3 * u);
  p.stroke([[300 - w + 14 * u, y - 3 * u], [300 - w + 40 * u, y - 3 * u]], 4 * u, glow);
};
HERO_HOOKS.bip = {
  headBack: (p, c) => { const top = c.hc - c.Hb, u = c.u; p.stroke([[300, top + 6 * u], [300, top - 34 * u]], 3.5 * u, INK); p.ell(300, top - 40 * u, 9 * u, 9 * u, "#ffd23a", 2.5 * u); },
  head: visor("#1d3b4a", "#7ef0ff"),
  torso: (p, c) => { const u = c.u; p.ell(c.tcx, c.chin + 0.3 * c.HH, 11 * u, 11 * u, "#7ef0ff", 2.5 * u); },
};
export const BIP: Outfit = { jacket: "#9aa5b3", pants: "#7d8794", boots: "#5d6570", skin: "#d5dce4", hat: null, hero: "bip", belt: null };

/** Kral Vida: the robot-army boss in the story videos. Dark gunmetal, magenta visor, three antennas, stout. */
HERO_HOOKS.vida = {
  headBack: (p, c) => { const top = c.hc - c.Hb, u = c.u; for (const s of [-1, 0, 1]) { p.stroke([[300 + s * 26 * u, top + 8 * u], [300 + s * 34 * u, top - 30 * u + Math.abs(s) * 10 * u]], 3.5 * u, INK); p.ell(300 + s * 34 * u, top - 36 * u + Math.abs(s) * 10 * u, 7 * u, 7 * u, "#ff4fd8", 2 * u); } },
  head: visor("#2a0f2a", "#ff7ae6"),
  torso: (p, c) => { const u = c.u; p.poly(rrect(c.tcx - 26 * u, c.chin + 0.14 * c.HH, c.tcx + 26 * u, c.chin + 0.14 * c.HH + 34 * u, 8 * u), "#ff4fd8", 2.5 * u); },
};
export const VIDA: Outfit = { jacket: "#3b3f4a", pants: "#2d3039", boots: "#22252c", skin: "#6b7280", hat: null, hero: "vida", belt: null, build: "stout" };

/** Gölge Dev: a giant black silhouette with glowing yellow eyes (stands in for any cosmic villain). */
HERO_HOOKS.golge = {
  head: (p, c) => { const u = c.u, y = c.hc - 8 * u; p.poly(rrect(300 - c.W * 0.5, c.hc - c.Hb * 0.55, 300 + c.W * 0.5, c.hc + c.Hb * 0.55, 30 * u), "#14101c", 0);
    for (const s of [-1, 1]) p.poly([[300 + s * 10 * u, y - 6 * u], [300 + s * 40 * u, y - 12 * u], [300 + s * 36 * u, y + 6 * u], [300 + s * 12 * u, y + 6 * u]], "#ffd23a", 0); },
};
export const GOLGE: Outfit = { jacket: "#14101c", pants: "#100c16", boots: "#0c0910", skin: "#14101c", hat: null, hero: "golge", belt: null, build: "stout" };

/** Generic caped heroes ("the team"): plain coloured suits with a cape and a round chest badge. */
const caped = (cape: string, badge: string) => ({
  behind: (p: any, c: any) => p.poly([[c.tcx - 0.9 * c.Ta, c.chin], [c.tcx + 0.9 * c.Ta, c.chin], [c.tcx + 1.4 * c.Ta, c.torsoBot + 1.1 * c.HH], [c.tcx - 1.4 * c.Ta, c.torsoBot + 1.1 * c.HH]], cape, c.ow),
  torso: (p: any, c: any) => { const u = c.u; p.ell(c.tcx, c.chin + 0.28 * c.HH, 13 * u, 13 * u, badge, 2.5 * u); },
});
HERO_HOOKS.kahA = caped("#2b6cd6", "#ffd23a");
HERO_HOOKS.kahB = caped("#1f9a63", "#ffffff");
HERO_HOOKS.kahC = caped("#e0662c", "#2b2b33");
export const KAH_A: Outfit = { jacket: "#e94a4a", pants: "#2b3c8a", boots: "#2b3c8a", hat: "hair", hair: "#3a2a22", hero: "kahA" };
export const KAH_B: Outfit = { jacket: "#f2f2f2", pants: "#1f6a48", boots: "#1f6a48", hat: "hair", hair: "#c99a50", hero: "kahB" };
export const KAH_C: Outfit = { jacket: "#3a2f5e", pants: "#2a2244", boots: "#e0662c", hat: "hair", hair: "#1c1c1c", hero: "kahC" };
export const TEAM = [KAH_A, KAH_B, KAH_C];

/** Mutant kids for the "gifted school" story: plain school clothes; their powers are drawn as effect cards. */
export const KID_FIRE: Outfit = { jacket: "#e8553a", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#5a2a1a" };
export const KID_ICE: Outfit = { jacket: "#6ac0f0", pants: "#2e4a7a", boots: "#f4f1ea", hat: "hair", hair: "#e8eef4" };
export const KID_METAL: Outfit = { jacket: "#8a96a6", pants: "#3a3f4a", boots: "#2a2e36", hat: "hair", hair: "#2a2a2e" };
export const KID_MIND: Outfit = { jacket: "#a46ad8", pants: "#3b2f52", boots: "#f4f1ea", hat: "hair", hair: "#d8452e" };
export const KIDS = [KID_FIRE, KID_ICE, KID_METAL, KID_MIND];

/** Kral Hile: a trickster king (stands in for any scheming god-king). Emerald robe, gold crown, sly grin. */
HERO_HOOKS.kral = {
  head: (p, c) => { const u = c.u, top = c.hc - c.Hb * 0.92, w = c.W * 0.36;
    p.poly([[300 - w, top + 14 * u], [300 - w, top - 22 * u], [300 - w / 2, top - 4 * u], [300, top - 34 * u], [300 + w / 2, top - 4 * u], [300 + w, top - 22 * u], [300 + w, top + 14 * u]], "#ffcf3a", 3 * u);
    p.ell(300, top + 2 * u, 6 * u, 6 * u, "#2fbf5a", 2 * u); },
  behind: (p, c) => p.poly([[c.tcx - 0.9 * c.Ta, c.chin], [c.tcx + 0.9 * c.Ta, c.chin], [c.tcx + 1.5 * c.Ta, c.torsoBot + 1.2 * c.HH], [c.tcx - 1.5 * c.Ta, c.torsoBot + 1.2 * c.HH]], "#16582c", c.ow),
};
export const KRAL: Outfit = { jacket: "#1f7a3c", pants: "#1a1a22", boots: "#c9a23a", hat: "hair", hair: "#141414", hero: "kral", belt: "#c9a23a" };

/** Demir Kral: an armoured conqueror. Steel suit, red cape, black faceplate with two red eye slits. */
HERO_HOOKS.demir = {
  behind: (p, c) => p.poly([[c.tcx - 0.9 * c.Ta, c.chin], [c.tcx + 0.9 * c.Ta, c.chin], [c.tcx + 1.6 * c.Ta, c.torsoBot + 1.3 * c.HH], [c.tcx - 1.6 * c.Ta, c.torsoBot + 1.3 * c.HH]], "#a8202a", c.ow),
  head: (p, c) => { const u = c.u, y = c.hc - 6 * u; p.poly(rrect(300 - c.W * 0.44, c.hc - c.Hb * 0.5, 300 + c.W * 0.44, c.hc + c.Hb * 0.62, 26 * u), "#2b2e36", 3 * u);
    for (const s of [-1, 1]) p.poly(rrect(300 + s * 30 * u - 16 * u, y - 5 * u, 300 + s * 30 * u + 16 * u, y + 5 * u, 4 * u), "#ff3a3a", 0);
    p.stroke([[300, y + 16 * u], [300, c.hc + c.Hb * 0.5]], 3 * u, "#4a4f5c"); },
};
export const DEMIR: Outfit = { jacket: "#7d8594", pants: "#5d6472", boots: "#3a3f4a", skin: "#7d8594", hat: null, hero: "demir", belt: "#a8202a", build: "stout" };

/** Karanlık Kahraman: the evil twin of KAH_A from another universe. */
HERO_HOOKS.kahDark = caped("#4a1d6a", "#ff3a3a");
export const KAH_DARK: Outfit = { jacket: "#1e1e26", pants: "#121218", boots: "#121218", hat: "hair", hair: "#3a2a22", hero: "kahDark" };
