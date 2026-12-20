const pptxgen = require("pptxgenjs");
const sharp = require("sharp");
const React = require("react");
const RDS = require("react-dom/server");
const { FaHome, FaHandshake, FaUtensils, FaUsers, FaSun, FaMusic, FaHorse, FaChild } = require("react-icons/fa");
const { applyTheme } = require("/root/.claude/skills/synced/0d0975e6-9667-4187-8a9c-d53e99c4d8e6_2f6c82cf-7e2e-4cc0-969b-7d6915e4a5e1/pptx/scripts/apply_theme.js");

const NAVY = "0B2A3C", SKY = "00AFCA", GOLD = "FEC50C", TINT = "EAF7FA", MUTED = "5B6B75";

async function icon(Comp, color) {
  const svg = RDS.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: 256 }));
  const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

// Bayrak: gök mavisi zemin, 32 ışınlı altın güneş, altında kartal, direk tarafında ulusal süsleme
async function flag() {
  let rays = "";
  for (let i = 0; i < 32; i++) {
    const a = (i * 360) / 32;
    rays += `<polygon points="0,-118 -7,-92 7,-92" fill="#FEC50C" transform="translate(600,300) rotate(${a})"/>`;
  }
  const eagle = `<g transform="translate(600,300)" fill="#FEC50C">
    <path d="M-150,95 C-110,60 -60,55 -25,70 L0,40 L25,70 C60,55 110,60 150,95 C110,88 70,95 30,115 L10,150 L0,135 L-10,150 L-30,115 C-70,95 -110,88 -150,95 Z"/>
    <circle cx="0" cy="48" r="9"/></g>`;
  const orn = [];
  for (let k = 0; k < 7; k++) {
    const y = 60 + k * 78;
    orn.push(`<path d="M30,${y+30} C30,${y-8} 78,${y-8} 78,${y+22} C78,${y+44} 52,${y+44} 52,${y+28} C52,${y+18} 66,${y+18} 66,${y+27}" fill="none" stroke="#FEC50C" stroke-width="7" stroke-linecap="round"/>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600" viewBox="0 0 1200 600">
    <rect width="1200" height="600" fill="#00AFCA"/>
    <circle cx="600" cy="300" r="72" fill="#FEC50C"/>${rays}${eagle}${orn.join("")}</svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

(async () => {
  // fotoğraf kırpma (dikey çerçeve)
  await sharp("img/yurt.jpg").extract({ left: 110, top: 0, width: 706, height: 842 }).jpeg({ quality: 90 }).toFile("img/yurt_crop.jpg");
  await sharp("img/nauryz.jpg").extract({ left: 330, top: 0, width: 705, height: 853 }).jpeg({ quality: 90 }).toFile("img/nauryz_crop.jpg");
  const flagPng = "image/png;base64," + (await flag()).toString("base64");

  const THEME = { name: "Kazakistan", headFontFace: "Cambria", bodyFontFace: "Calibri",
    colors: { dk1: "0B2A3C", lt1: "FFFFFF", dk2: "0B2A3C", lt2: "EAF7FA", accent1: "00AFCA", accent2: "FEC50C",
      accent3: "5B6B75", accent4: "0B2A3C", accent5: "8FD8E6", accent6: "C99700", hlink: "00AFCA", folHlink: "5B6B75" } };

  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
  pres.theme = { headFontFace: "Cambria", bodyFontFace: "Calibri" };
  pres.title = "Kazakistan'ın Gelenek ve Görenekleri";

  const W = 13.33, H = 7.5;

  function caption(s, x, y, w, text) {
    s.addShape(pres.ShapeType.roundRect, { x, y, w, h: 0.42, rectRadius: 0.1, fill: { color: NAVY, transparency: 15 }, line: { color: NAVY, transparency: 100 } });
    s.addText(text, { x, y, w, h: 0.42, fontFace: "Calibri", fontSize: 12, color: "FFFFFF", align: "center", valign: "middle", margin: 0, isTextBox: true });
  }

  // ---------- SLAYT 1 ----------
  const s1 = pres.addSlide();
  s1.background = { color: "FFFFFF" };
  s1.addImage({ path: "img/yurt_crop.jpg", x: 0, y: 0, w: 6.2, h: H, altText: "Kazak yurdu (kiiz üy) ve arkasında dağlar" });
  caption(s1, 0.4, 6.7, 3.6, "Kazak yurdu (kiiz üy)");

  const RX = 6.8, RW = 5.93;
  s1.addText("KAZAKİSTAN", { x: RX, y: 0.5, w: 3, h: 0.3, fontFace: "Calibri", fontSize: 14, bold: true, color: SKY, charSpacing: 4, margin: 0, isTextBox: true });
  s1.addText("Bozkırın\nMisafirperver Ruhu", { x: RX, y: 0.85, w: RW, h: 1.5, fontFace: "Cambria", fontSize: 38, bold: true, color: NAVY, valign: "top", margin: 0, isTextBox: true });

  // bilgi çipleri
  s1.addImage({ data: flagPng, x: RX, y: 2.5, w: 1.1, h: 0.55, altText: "Kazakistan bayrağı" });
  const chips = [["Başkent", "Astana"], ["Nüfus", "~20 milyon"], ["Yüzölçümü", "Dünyada 9."]];
  chips.forEach((c, i) => {
    const x = RX + 1.3 + i * 1.55;
    s1.addText([{ text: c[0], options: { fontSize: 11, color: MUTED, breakLine: true } }, { text: c[1], options: { fontSize: 16, bold: true, color: NAVY } }],
      { x, y: 2.47, w: 1.5, h: 0.62, fontFace: "Calibri", margin: 0, valign: "middle", isTextBox: true });
  });

  const cards1 = [
    [FaHome, "Yurt (kiiz üy)", "Keçeden göçebe ev. Tepe halkası şangırak, ailenin birliğini simgeler."],
    [FaHandshake, "Misafirperverlik", "Konuk, yurdun onur köşesi «tör»e oturtulur; önce çay ikram edilir."],
    [FaUtensils, "Sofra", "Beşbarmak elle yenir: haşlanmış et ve hamur. Yanında kımız ve baursak."],
    [FaUsers, "Yedi ata", "Kazaklar yedi göbek atasını bilir; büyüklere saygı esastır."],
  ];
  const cw = 2.88, ch = 1.65, gx = 0.17, gy = 0.17, cy0 = 3.4;
  for (let i = 0; i < 4; i++) {
    const x = RX + (i % 2) * (cw + gx), y = cy0 + Math.floor(i / 2) * (ch + gy);
    s1.addShape(pres.ShapeType.roundRect, { x, y, w: cw, h: ch, rectRadius: 0.12, fill: { color: TINT }, line: { color: TINT }, objectName: "Kart " + (i + 1) });
    s1.addShape(pres.ShapeType.ellipse, { x: x + 0.18, y: y + 0.17, w: 0.5, h: 0.5, fill: { color: GOLD }, line: { color: GOLD } });
    s1.addImage({ data: await icon(cards1[i][0], NAVY), x: x + 0.3, y: y + 0.29, w: 0.26, h: 0.26, altText: "" });
    s1.addText(cards1[i][1], { x: x + 0.78, y: y + 0.17, w: cw - 0.9, h: 0.5, fontFace: "Cambria", fontSize: 16, bold: true, color: NAVY, valign: "middle", margin: 0, isTextBox: true });
    s1.addText(cards1[i][2], { x: x + 0.18, y: y + 0.78, w: cw - 0.36, h: 1.0, fontFace: "Calibri", fontSize: 14, color: NAVY, valign: "top", margin: 0, isTextBox: true });
  }
  s1.addText("Fotoğraf: Wikimedia Commons, CC BY-SA 4.0", { x: RX, y: 7.05, w: RW, h: 0.25, fontFace: "Calibri", fontSize: 10, color: MUTED, margin: 0, isTextBox: true });
  s1.addNotes("Kazakistan, dünyanın en büyük karayla çevrili ülkesi. Göçebe geçmişin izleri yurtta, sofrada ve misafirperverlikte yaşıyor.");

  // ---------- SLAYT 2 ----------
  const s2 = pres.addSlide();
  s2.background = { color: "FFFFFF" };
  s2.addImage({ path: "img/nauryz_crop.jpg", x: W - 6.2, y: 0, w: 6.2, h: H, altText: "Geleneksel Kazak kıyafetli iki genç kadın, arkada dombra" });
  caption(s2, W - 6.2 + 0.4, 6.7, 5.4, "Geleneksel kıyafetler ve dombra (Nauryz)");

  const LX = 0.7, LW = 5.9;
  s2.addText("GELENEKLER", { x: LX, y: 0.5, w: 3, h: 0.3, fontFace: "Calibri", fontSize: 14, bold: true, color: SKY, charSpacing: 4, margin: 0, isTextBox: true });
  s2.addText("Bayramlar, Oyunlar\nve Müzik", { x: LX, y: 0.85, w: LW, h: 1.5, fontFace: "Cambria", fontSize: 38, bold: true, color: NAVY, valign: "top", margin: 0, isTextBox: true });

  const rows = [
    [FaSun, "Nauryz · 21–23 Mart", "Bahar ve yeni yıl bayramı. Yurtlar kurulur, yedi malzemeli «Nauryz köje» pişirilir."],
    [FaMusic, "Dombra ve aitys", "İki telli dombra çalınır; akınlar, doğaçlama şiir atışması aitys’te yarışır."],
    [FaHorse, "Kökpar ve kuşbegilik", "Atlılar keçi leşini hedefe taşımak için yarışır; avcılar altın kartalla ava çıkar."],
    [FaChild, "Aile törenleri", "Beşik toy, tusau kesu ve kız uzatu gibi törenlerle yaşamın dönüm noktaları kutlanır."],
  ];
  const rh = 1.0;
  for (let i = 0; i < 4; i++) {
    const y = 2.6 + i * (rh + 0.1);
    s2.addShape(pres.ShapeType.roundRect, { x: LX, y, w: LW, h: rh, rectRadius: 0.12, fill: { color: TINT }, line: { color: TINT }, objectName: "Satır " + (i + 1) });
    s2.addShape(pres.ShapeType.ellipse, { x: LX + 0.2, y: y + 0.27, w: 0.54, h: 0.54, fill: { color: GOLD }, line: { color: GOLD } });
    s2.addImage({ data: await icon(rows[i][0], NAVY), x: LX + 0.33, y: y + 0.4, w: 0.28, h: 0.28, altText: "" });
    s2.addText([{ text: rows[i][1], options: { fontFace: "Cambria", fontSize: 16, bold: true, color: NAVY, breakLine: true } },
                { text: rows[i][2], options: { fontFace: "Calibri", fontSize: 14, color: NAVY } }],
      { x: LX + 0.95, y: y + 0.06, w: LW - 1.1, h: rh - 0.12, valign: "middle", margin: 0, isTextBox: true });
  }
  s2.addText("Fotoğraf: Wikimedia Commons, CC BY-SA 4.0", { x: LX, y: 7.05, w: LW, h: 0.25, fontFace: "Calibri", fontSize: 10, color: MUTED, margin: 0, isTextBox: true });
  s2.addNotes("Nauryz 21-23 Mart'ta kutlanır. Aitys ve Nauryz UNESCO Somut Olmayan Kültürel Miras listesindedir.");

  await pres.writeFile({ fileName: "Kazakistan_Gelenek_ve_Gorenekler.pptx" });
  await applyTheme("Kazakistan_Gelenek_ve_Gorenekler.pptx", THEME);
  console.log("ok");
})();
