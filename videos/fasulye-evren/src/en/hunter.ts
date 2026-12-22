// "The Deadliest Hunter on Earth": lion / shark / cheetah vs the dragonfly that was hiding all along.
import { Shot, Timeline, Video } from "../types";
import { C, CAM, ME, P, at, clockOf, ease, lerp, st, tag } from "./common";
import { CHEETAH, GAZELLE, LION, ZEBRA, dragonfly, fish, lionSplat, mosquito, mystery, predict, quad, rays, shark } from "./critters";

export const hunter = (tl: Timeline, follow: boolean): Video => {
  const { S, E, W } = clockOf(tl);
  const hit = W("hook", "fail") + 0.1, who = W("hook", "So"), three = W("pick", "Three"), lock = W("pick", "Locked");
  // the hidden dragonfly: tiny, in the back of the savanna shots
  const DF = (x: number, y: number, z: number, w = 0.42) => P("df", dragonfly, 700, 420, x, y, z, w, (l) => ({ x: x + 0.12 * Math.sin(l * 1.7), y: y + 0.06 * Math.sin(l * 3) }));
  const rate = (from: number, to: number, t: number, w: number, suffix = "%") => ({ label: "Hunts won", from, steps: [[w, to]] as [number, number][], at: t, unit: "", suffix });
  const shots: Shot[] = [
    { id: "leap", a: 0, b: hit, env: "savanna", cam: [C([0, 1.2, 5.0], [0, 1.05, 0], 36, -3), C([0, 1.2, 5.0], [0, 1.15, 0], 44, -5)], actors: [],
      props: [P("lionrun", quad({ ...LION, mouth: "open", mood: "evil" }, 2.6), 700, 460, 0, 0, 0, 2.4, (l) => { const k = l / hit; return { x: lerp(-1.2, 0.1, k), y: k > 0.6 ? 1.6 * Math.sin((k - 0.6) * 3.9) : 0, z: lerp(-6, 3.0, k * k) }; }),
        P("zeb0", quad(ZEBRA, 0), 700, 460, 1.0, 0, -1.6, 1.5, () => ({ flip: true })), DF(-0.95, 2.75, -1)] },
    { id: "splat", a: hit, b: who, env: "savanna", cam: [C([0, 1.2, 5.0], [0, 1.2, 0], 46, 0), C([0, 1.2, 5.0], [0, 1.2, 0], 46, 0)], actors: [],
      props: [P("splat", lionSplat, 700, 700, 0, 0.7, 3.4, 1.25, (l) => ({ y: 0.72 - 0.75 * Math.max(0, l - 0.7) ** 2, r: 0.12 * Math.sin(l * 2) }), false), P("zeb0", quad(ZEBRA, 0), 700, 460, 1.0, 0, -1.6, 1.5, () => ({ flip: true })), DF(-0.95, 2.75, -1)],
      kicks: [hit, hit + 0.12], tags: [tag("red", "MISSED! ✘", hit + 0.25, { rot: 5, y: 0.1, size: 1.25 })] },
    { id: "who", a: who, b: S("pick"), env: "savanna", cam: CAM.mid(-1), actors: [ME(-1.1, 0.3, st("neutral", { headTilt: 6 }))],
      props: [P("myst", mystery, 400, 400, 0.6, 0.8, 0, 1.9, (l) => ({ s: ease(l / 0.3) })), DF(-0.3, 3.0, -1.5)], tags: [tag("gold", "ALMOST NEVER MISSES?", W("hook", "never"), { size: 0.85 })] },
    { id: "pick", a: S("pick"), b: E("pick"), env: "savanna", cam: [C([0, 1.5, 6.0], [0, 1.6, 0], 42, 0), C([0, 1.5, 5.8], [0, 1.6, 0], 42, 0)], actors: [],
      props: [P("pl", quad({ ...LION, mood: "sly" }, 0), 700, 460, -1.25, 0, 0, 1.7), P("ps", shark(0), 800, 420, 0.05, 0.2, -0.6, 1.8, (l) => ({ y: 0.35 + 0.08 * Math.sin(l * 3) })),
        P("pc", quad({ ...CHEETAH, mood: "sly" }, 0), 700, 460, 1.25, 0, 0.1, 1.6, () => ({ flip: true })), DF(-1.35, 1.25, -1.2, 0.4)], kicks: [lock] },
    { id: "lion", a: S("lion"), b: W("lion", "about"), env: "savanna", cam: [C([-0.4, 1.2, 5.6], [0, 0.95, 0], 36, 3), C([0.5, 1.2, 5.0], [0.3, 0.95, 0], 38, 4)], actors: [],
      props: [P("lr", quad({ ...LION, mouth: "open" }, 2.4), 700, 460, -0.9, 0, 0, 2.0, (l) => ({ x: -1.2 + 0.25 * l })), P("zr", quad({ ...ZEBRA, mood: "shock" }, 2.8), 700, 460, 1.3, 0, -0.5, 1.6, (l) => ({ x: 1.0 + 0.5 * l })), DF(-1.0, 2.35, -1.5)],
      counter: rate(0, 25, S("lion"), W("lion", "about")), tags: [tag("gold", "🦁 THE KING?", W("lion", "king"), { y: 0.24 })] },
    { id: "lion2", a: W("lion", "about"), b: E("lion"), env: "savanna", cam: [C([0, 1.2, 5.2], [0.2, 0.95, 0], 36, -3), C([0, 1.2, 4.6], [0.2, 0.95, 0], 36, -4)], actors: [], counter: rate(0, 25, S("lion"), W("lion", "about")),
      props: [P("ld", quad({ ...LION, mood: "dizzy", mouth: "flat" }, 0), 700, 460, -0.2, 0, 0.2, 2.1), P("zl", quad({ ...ZEBRA, mood: "sly", mouth: "smirk" }, 0), 700, 460, 1.2, 0, -1.6, 1.5, () => ({ flip: true })), DF(-1.15, 2.3, -0.8)],
      tags: [tag("green", "✔", W("lion", "one"), { y: 0.25, size: 1.1 }), tag("red", "✘ ✘ ✘", W("lion", "four"), { y: 0.31, rot: 3 })], kicks: [W("lion", "four")] },
    { id: "shark", a: S("shark"), b: W("shark", "wins"), env: "ocean", cam: [C([0, 1.8, 6.4], [0, 1.9, 0], 46, -5), C([0, 1.8, 5.4], [0, 1.9, 0], 46, 5)], actors: [],
      props: [P("sh", shark(1), 800, 420, 0, 1.2, 0, 2.9, (l) => ({ x: lerp(-3.8, -0.35, l / 1.6), y: 1.1 + 0.15 * Math.sin(l * 3) })), P("f1", fish("#ffb02e"), 260, 180, 1.4, 1.7, 0.2, 0.7, (l) => ({ x: 1.2 + 0.1 * Math.sin(l * 9), y: 1.7 + 0.2 * Math.sin(l * 5) })),
        P("bub", (p, l) => { p.ell(210, 210, 195, 195, "#d9f6ff", 9); p.g.save(); p.g.translate(35, 100); p.g.scale(0.5, 0.5); dragonfly(p, l); p.g.restore(); p.ell(120, 100, 34, 20, "#ffffff", 0, 0, 360, -40); }, 420, 420, -1.3, 3.1, -1.2, 0.55)],
      counter: rate(0, 50, W("shark", "The", 1), W("shark", "half")), tags: [tag("grey", "🦈 GREAT WHITE", W("shark", "great"), { y: 0.24 })] },
    { id: "shark2", a: W("shark", "wins"), b: E("shark"), env: "ocean", cam: [C([0.4, 1.7, 4.4], [0.2, 1.7, 0], 44, 5), C([0.4, 1.7, 3.7], [0.2, 1.7, 0], 44, 8)], actors: [], counter: rate(0, 50, W("shark", "The", 1), W("shark", "half")),
      props: [P("sh2", shark(1), 800, 420, -0.4, 1.0, 0, 2.7, (l) => ({ x: -0.5 + 0.35 * Math.sin(l * 6) })), P("f2", fish("#ffb02e", "sly"), 260, 180, 1.2, 2.2, 0.3, 0.6, (l) => ({ x: 1.1 - 0.1 * l, y: 2.1 + 0.5 * Math.min(1, l * 2) }))],
      tags: [tag("gold", "50 / 50", W("shark", "half"), { y: 0.25 })] },
    { id: "cheetahMono", a: S("cheetah"), b: W("cheetah", "The", 1), env: "savanna", cam: [C([0.75, 1.35, 2.9], [0.62, 1.32, 0], 38, -4), C([0.75, 1.35, 2.2], [0.62, 1.34, 0], 36, -7)], actors: [], props: [P("cm", quad({ ...CHEETAH, mood: "evil" }, 0), 700, 460, 0, 0, 0, 2.4)] },
    { id: "cheetah", a: W("cheetah", "The", 1), b: E("cheetah"), env: "savanna", cam: [C([-0.8, 1.0, 5.4], [0, 0.95, 0], 38, 6), C([0.8, 1.0, 4.9], [0.2, 0.95, 0], 38, -6)], actors: [],
      props: [P("cr", quad({ ...CHEETAH, mouth: "open", mood: "evil" }, 4.2), 700, 460, -0.7, 0, 0.2, 2.1, (l) => ({ x: -2.6 + 2.0 * ease(l / 0.8) + 0.1 * l })), P("gz", quad({ ...GAZELLE, mood: "shock" }, 4), 700, 460, 1.35, 0, -0.4, 1.4, (l) => ({ x: 1.0 + 0.1 * Math.sin(l * 6) })), DF(0.95, 2.45, -1.5)],
      counter: rate(0, 58, S("cheetah"), W("cheetah", "over")), tags: [tag("gold", "🐆 FASTEST ON LAND", W("cheetah", "fastest"), { y: 0.24, size: 0.9 })], kicks: [W("cheetah", "The", 1)] },
    { id: "tease", a: S("tease"), b: W("tease", "Did"), env: "savanna", cam: CAM.close(1), actors: [ME(0, -0.2, at(W("tease", "whole"), { expr: "neutral" }, { expr: "shock" }))],
      tags: [tag("purple", "THE REAL CHAMPION", W("tease", "real"), { size: 0.95, y: 0.12 }), tag("red", "IT WAS HERE THE WHOLE TIME", W("tease", "whole"), { size: 0.68, y: 0.21, rot: 3 })], kicks: [W("tease", "whole")] },
    { id: "didyou", a: W("tease", "Did"), b: E("tease"), env: "savanna", cam: [C([0, 1.7, 1.9], [0, 1.72, 0], 40, 8), C([0, 1.7, 1.5], [0, 1.74, 0], 38, 11)], actors: [ME(0, 0, st("shock"))], tags: [tag("gold", "DID YOU SEE IT? 👀", W("tease", "Did"), { y: 0.13 })] },
    { id: "cta", a: S("cta"), b: E("cta"), env: "savanna", cam: [C([0, 1.5, 6.0], [0, 2.1, 0], 46, 0), C([0, 1.5, 5.6], [0, 2.1, 0], 46, 0)], ui: "cta", actors: [ME(-0.75, 0.2, (l) => ({ mode: "stand", expr: "grin", armR: l < 1 ? [0.9, -0.3] : [0.35, -0.9 + 0.12 * Math.sin(l * 9)] }))],
      props: [P("lcta", quad({ ...LION, mood: "calm", mouth: "flat" }, 0), 700, 460, 0.9, 0, -0.3, 1.8, () => ({ flip: true }))] },
    { id: "twist", a: S("twist"), b: E("twist"), env: "pond", cam: [C([0, 1.8, 6.5], [0, 1.8, 0], 46, -8), C([0, 1.75, 3.6], [0, 1.75, 0], 42, 3)], actors: [],
      props: [P("bst", rays, 500, 500, 0, 0.2, -0.6, 3.6), P("dfB", dragonfly, 700, 420, 0, 1.05, 0.2, 2.4, (l) => ({ s: 0.15 + 0.85 * ease(l / 0.5), y: 1.05 + 0.1 * Math.sin(l * 4) }))],
      counter: { ...rate(0, 95, W("twist", "It"), W("twist", "ninety")), color: "green" }, tags: [tag("green", "DRAGONFLY!", W("twist", "dragonfly"), { y: 0.25, size: 1.2 })], kicks: [W("twist", "dragonfly"), W("twist", "ninety")] },
    { id: "how", a: S("how"), b: W("how", "gets"), env: "pond", cam: [C([0, 1.6, 5.6], [0, 1.6, 0], 46, 3), C([0, 1.6, 5.0], [0, 1.6, 0], 46, 4)], actors: [],
      props: [P("dfh", dragonfly, 700, 420, -1.0, 0.9, 0.1, 1.5, (l) => ({ y: 0.7 + 0.08 * Math.sin(l * 5) })), P("mq", mosquito("calm"), 200, 160, 0, 2.0, 0, 0.5, (l) => ({ x: -0.9 + 0.35 * l, y: 2.5 - 0.1 * Math.sin(l * 6) })),
        P("pr", (p, l) => predict(p, l - (W("how", "predicts") - S("how"))), 900, 420, 0.2, 1.4, -0.3, 2.9, (l) => ({ on: l > W("how", "predicts") - S("how") }))],
      tags: [tag("red", "DOESN'T CHASE ✘", W("how", "chase"), { until: W("how", "It"  , 1), y: 0.12 }), tag("green", "PREDICTS 🧠", W("how", "predicts"), { y: 0.12, rot: 3 })] },
    { id: "snatch", a: W("how", "gets"), b: E("how"), env: "pond", cam: [C([0.2, 1.8, 4.0], [0.2, 1.8, 0], 42, -6), C([0.2, 1.8, 3.2], [0.2, 1.8, 0], 40, -9)], actors: [],
      props: [P("mq2", mosquito("shock"), 200, 160, 1.0, 1.9, -0.2, 0.6, (l) => ({ x: lerp(1.6, 0.95, l / 0.5) })), P("dfs", dragonfly, 700, 420, 0, 1.2, 0.2, 1.9, (l) => ({ x: lerp(-3.4, -0.05, ease(l / 0.5)) }))], tags: [tag("gold", "GOTCHA!", W("how", "first"), { y: 0.14, size: 1.2 })], kicks: [W("how", "first")] },
    { id: "outro", a: S("outro"), b: tl.total + 1, env: "savanna", ui: "outro", cam: [C([0, 1.5, 6.2], [0, 1.9, 0], 46, 0), C([0, 1.5, 5.6], [0, 1.9, 0], 46, 0)], actors: [ME(-0.9, 0.2, st("grin", { armR: [0.5, -0.9] }))],
      props: [P("lo", quad({ ...LION, mood: "calm", mouth: "flat" }, 0), 700, 460, 0.8, 0, -0.4, 1.7, () => ({ flip: true })), P("dfo", dragonfly, 700, 420, 0.55, 1.1, 0.1, 0.8, (l) => ({ y: 1.12 + 0.05 * Math.sin(l * 4), flip: true }))] },
  ];
  return { shots, tl, en: true, flashAt: [hit, W("cheetah", "The", 1), W("twist", "dragonfly")], ui: UI(tl, follow, "LION FAN", "I picked the lion 🦁😭 never again"),
    fx: { crack: [{ a: hit, b: who, x: 540, y: 820 }], flip: [S("shark")], mono: [[S("cheetah"), W("cheetah", "The", 1)], [W("tease", "Did"), E("tease")]], punch: [three, W("pick", "two"), W("pick", "one"), lock, W("lion", "four"), W("twist", "ninety"), W("how", "first")],
      freeze: [[three, lock]], pick: { at: S("pick") + 0.1, until: E("pick"), opts: [["🦁", "LION", "#d98a2a"], ["🦈", "SHARK", "#3f7fb0"], ["🐆", "CHEETAH", "#c9a227"]], three, two: W("pick", "two"), one: W("pick", "one"), lock }, thrown: { at: S("cta"), text: "IT'S THE..." } } };
};
export const UI = (tl: Timeline, follow: boolean, shareLabel: string, typed: string): Video["ui"] => {
  const { S, W, E } = clockOf(tl), sub = follow ? "follow" : "subscribe", c = tl.segments.find((s) => s.id === "outro")!.words, i = c.findIndex((x) => /^comments/i.test(x.w));
  return { follow, cta: { sub: W("cta", sub) - 0.1, like: W("cta", "like"), share: W("cta", "send"), shareLabel },
    outro: { card: S("outro") + 0.3, typed, typeAt: c[i].t - 0.6, likesAt: W("outro", "liked") - 0.1, sub: W("outro", follow ? "follower" : "subscriber") - 0.4, subPress: W("outro", follow ? "follower" : "subscriber") + 0.5, video: Math.min(W("outro", "video"), E("outro") - 1) - 0.2 } };
};
