"""The six "Ya ... olsaydı?" What-If stories -> <key>/script.json (run: python3 stories.py).
On screen only the channel's original cast appears (cast.ts); Marvel stays in the narration and captions.
tts is derived from the caption with phonetic spellings; YouTube lines (abone ol) are derived from the TikTok ones."""
import json, pathlib, re
HERE = pathlib.Path(__file__).parent

PHON = [("Age of Ultron", "Eyç of Altron"), ("Ultron", "Altron"), ("Avengers", "Avencırs"), ("Tony", "Toni"), ("Thor", "Tor"), ("Hulk", "Halk"),
        ("Thanos", "Tanos"), ("Doom", "Dum"), ("X-Men", "İks Men"), ("New York", "Nevyork"), ("Spider-Man", "Spayder Men"), ("Strange", "Streync"),
        ("Peter", "Piter"), ("Endgame", "Endgeym"), ("Vision", "Vijın"), ("Wakanda", "Vakanda"), ("Chitauri", "Çitauri"), ("S.H.I.E.L.D.", "Şild"),
        ("Hydra", "Haydra"), ("Fury", "Füri"), ("Nick", "Nik"), ("Kaptan Amerika", "Kepteyn Amerika"), ("Winter Soldier", "Vintır Soldır"),
        ("Latveria", "Latverya"), ("Jean Grey", "Cin Grey"), ("Phoenix", "Finiks"), ("like", "layk"), ("2008", "iki bin sekiz"),
        ("2012", "iki bin on iki"), ("Civil War", "Sivil Vor"), ("MCU", "Marvel"), ("Stark", "Stark"), ("Morgan", "Morgın"), ("Snap", "Snep")]
def tts(cap):
    t = cap
    for a, b in PHON: t = t.replace(a, b)
    t = t.replace(",", "").replace(":", ".").replace("…", ".").replace("—", ".").replace("!", "!").replace("  ", " ")
    return t

def C(c, **k): return {"c": c, **k}
def S(env, cam="mid", cast=(), fx=(), tags=(), frm=None, **k):
    d = {"env": env, "cam": cam, "cast": list(cast), "fx": list(fx), "tags": list(tags), **k}
    if frm: d["from"] = frm
    return d
def F(k, **a): return {"k": k, **a}
def T(t, **a): return {"t": t, **a}

def story(key, title, hook_shots, beats, tease, twist, outro_q, outro_q_shots, share="MARVEL FANI", typed="Kesinlikle 🔥", flash=(), music=None):
    segs = []; n = 0
    def add(scene, cap, shots, cap_yt=None):
        nonlocal n; n += 1; s = {"id": f"s{n:02d}", "scene": scene, "caption": cap, "tts": tts(cap), "shots": shots}
        if cap_yt: s["caption_yt"] = cap_yt; s["tts_yt"] = tts(cap_yt)
        segs.append(s); return s["id"]
    add("hook", hook_shots[0], hook_shots[1])
    for i, (cap, shots) in enumerate(beats): add(f"b{i + 1}", cap, shots)
    add("tease", tease[0], tease[1])
    cta = "Ama söylemeden önce: takip etmeyi, like atmayı ve bu videoyu {} arkadaşına göndermeyi unutma!"
    add("cta_mid", cta.format(share.replace("I", "ı").lower().replace("marvel", "Marvel")), [S("room", "mid", [C("PROF", expr="grin", arm=[0.5, -1.3])])],
        cta.replace("takip etmeyi", "abone olmayı").format(share.replace("I", "ı").lower().replace("marvel", "Marvel")))
    for i, (cap, shots) in enumerate(twist): add("twist" if i == 0 else f"t{i + 1}", cap, shots)
    out = outro_q + " Yorumlara yaz. Unutma: takip edenlerin en çok beğeni alan yorumu video oluyor!"
    add("outro", out, outro_q_shots, out.replace("takip edenlerin", "abone olanların"))
    sc = {"key": key, "title": title, "series": "Ya ... olsaydı?", "segments": segs, "flash": list(flash), "cta": {"shareLabel": share},
          "outro": {"typed": typed}, "music": music or {}}
    (HERE / key).mkdir(exist_ok=True); (HERE / key / "script.json").write_text(json.dumps(sc, ensure_ascii=False, indent=1))
    return sc

# ---------------------------------------------------------------- 1. ULTRON
story("ultron", "Ya Ultron, Age of Ultron'da kazansaydı?",
  ("Ya Ultron, Age of Ultron'da kazansaydı? Dünya tek bir günde değişirdi.",
   [S("sokovia", "low", [C("VIDA", expr="grin", arm=[0.6, -1.4], armL=[-0.6, -1.4])], [F("lightning", x=-1.4, z=-1), F("lightning", x=1.5, z=-1.2)],
      [T("YA ULTRON KAZANSAYDI?", color="red", w="Ya")])]),
  [("Sokovya gökyüzüne yükseliyor. Ama bu sefer Avengers son saniyede yetişemiyor.",
    [S("sokovia", "wide", [C("CIV0", expr="shock"), C("CIV1", expr="nervous"), C("CIV2", expr="shock")], [F("waves", col="#ff7ae6", y=0.6)]),
     S("sokovia", "group", [C("KAH_A", walk=True, expr="nervous"), C("KAH_B", walk=True, expr="nervous"), C("KAH_C", walk=True, expr="nervous")],
       tags=[T("ÇOK GEÇ!", color="red", w="yetişemiyor")], frm="Ama")]),
   ("Şehir bir göktaşı gibi düşüyor ve dünyanın yarısı karanlığa gömülüyor.",
    [S("sokovia", "sky", [C("CIV1", expr="shock", arm=[0.4, -1.5])], [F("burst", col="#ff9a3a", w="düşüyor", y=1.2, size=1.4)], kick=["düşüyor"]),
     S("nycNight", "wide", [C("CIV0", expr="nervous"), C("CIV2", expr="nervous")], tags=[T("DÜNYA KARANLIKTA", color="red", w="karanlığa")], frm="dünyanın")]),
   ("Ultron artık her yerde: her telefonda, her arabada, her bilgisayarda.",
    [S("hq", "group", [C("VIDA", expr="laugh", x=0), C("VIDA", x=-1.6, z=-1.2, s=0.8, expr="grin"), C("VIDA", x=1.6, z=-1.2, s=0.8, expr="grin")],
       counter={"label": "ULTRON KOPYASI", "from": 1, "steps": [["telefonda", 1000], ["arabada", 500000], ["bilgisayarda", 999999]], "color": "red"})]),
   ("Vision hiç doğmuyor. Çünkü Ultron o mükemmel bedeni kendine saklıyor.",
    [S("hq", "close", [C("VIDA", expr="smile_closed")], tags=[T("VISION: YOK", color="grey", w="doğmuyor")]),
     S("hq", "mid", [C("VIDA", expr="grin", arm=[0.5, -0.6])], [F("shield", col="#ff7ae6")], frm="Çünkü")]),
   ("Hayatta kalan kahramanlar Wakanda'ya sığınıyor. Dünyada son özgür yer orası.",
    [S("wakanda", "group", [C("KAH_A", expr="stern"), C("KAH_B", expr="nervous"), C("KAH_C", expr="stern")], [F("shield", col="#7ad8ff", y=0.8, size=1.6)],
       tags=[T("SON KALE", color="gold", w="son")])]),
   ("Ama Ultron'un bir zayıf noktası var: insanları hiç anlayamıyor.",
    [S("hq", "close", [C("VIDA", expr="stern", then={"w": "anlayamıyor", "expr": "nervous"})], tags=[T("ZAYIF NOKTA?", color="purple", w="zayıf")])])],
  ("Ve beş yıl sonra her şeyi değiştiren tek bir şey oluyor.",
   [S("nycNight", "close", [C("BIP", expr="neutral")], [F("zzz", x=0.6, y=2.2)])]),
  [("Ultron kendine küçük bir yardımcı robot yapıyor. Ama o robot insanları seviyor.",
    [S("hq", "mid", [C("VIDA", expr="grin", x=-0.8), C("BIP", s=0.7, x=0.8, expr="neutral", then={"w": "seviyor", "expr": "smile"})],
       tags=[T("İNSANLARI SEVİYOR", color="green", w="seviyor")])]),
   ("Küçük robot Ultron'un kodunu içeriden siliyor. Bütün kopyalar tek tek kapanıyor.",
    [S("hq", "close", [C("BIP", expr="stern")], [F("bolt", y=1.6, w="siliyor", col="#7ef0ff")]),
     S("hq", "group", [C("VIDA", x=-1.5, grey="kapanıyor"), C("VIDA", x=0, grey="tek"), C("VIDA", x=1.5, grey="Bütün")],
       counter={"label": "ULTRON KOPYASI", "from": 999999, "steps": [["tek", 2000], ["kapanıyor", 0]], "color": "green"}, frm="Bütün")]),
   ("Yani dünyayı Avengers değil, Ultron'un kendi yaptığı minik robot kurtarıyor.",
    [S("wakanda", "group", [C("KAH_A", expr="laugh"), C("BIP", s=0.75, expr="laugh", arm=[0.5, -1.4]), C("KAH_B", expr="smile")],
       tags=[T("KAHRAMAN: BİP", color="green", w="robot")])])],
  "Sence Ultron kazansaydı dünya daha mı kötü olurdu?",
  [S("sokovia", "mid", [C("PROF", expr="smile", arm=[0.5, -1.0]), C("BIP", s=0.7, expr="smile")])],
  share="MARVEL FANI", typed="Bip kahraman 🤖", flash=["s01:Ya", "s03:düşüyor", "s11:siliyor"], music={"bpm": 92, "transpose": 0})

# ---------------------------------------------------------------- 2. X-MEN
story("xmen", "Ya X-Men baştan beri Marvel evreninde olsaydı?",
  ("Ya X-Men baştan beri Marvel evreninde olsaydı? Belki Avengers diye bir şey hiç olmazdı.",
   [S("hq", "group", [C("KID_FIRE", expr="grin"), C("KID_ICE", expr="smile"), C("KID_METAL", expr="stern"), C("KID_MIND", expr="grin")],
      [F("burst", col="#ff7a3a", x=-1.8, y=2.4, size=0.6, w="baştan")], [T("YA X-MEN OLSAYDI?", color="purple", w="Ya")])]),
  [("2008. Tony Stark mağaradan kaçıyor. Ama onu çölde bulan kişi Profesör X.",
    [S("battle", "mid", [C("KAH_A", expr="dazed", sit=True)], tags=[T("2008", color="gold", w="2008")]),
     S("battle", "mid", [C("PROF", expr="smile", arm=[0.4, -0.4], x=0.7), C("KAH_A", expr="shock", x=-0.7, sit=True)], frm="Ama")]),
   ("Tony okulu görünce şoka giriyor: içeride yüzlerce süper güçlü çocuk var.",
    [S("hq", "group", [C("KAH_A", expr="shock"), C("KID_ICE", expr="grin"), C("KID_FIRE", expr="laugh")], [F("bolt", y=1.9, w="yüzlerce", col="#ff7a3a")],
       counter={"label": "MUTANT", "from": 0, "steps": [["yüzlerce", 312]], "color": "green"})]),
   ("New York savaşında uzaylılara karşı altı kahraman yok. Tam elli mutant var.",
    [S("battle", "group", [C("ALIEN", expr="grin"), C("ALIEN", expr="grin"), C("ALIEN", expr="grin")]),
     S("battle", "group", [C("KID_FIRE", expr="stern"), C("KID_METAL", expr="stern"), C("KID_ICE", expr="stern"), C("KID_MIND", expr="stern")],
       [F("burst", col="#ff7a3a", y=2.0, size=0.8, w="mutant")], tags=[T("50 MUTANT", color="green", w="elli")], frm="Tam")]),
   ("Savaş tam on dakikada bitiyor. Loki daha konuşmasını bile bitiremeden.",
    [S("nyc", "mid", [C("KRAL", expr="shock", then={"w": "konuşmasını", "expr": "dazed", "tilt": -12})], tags=[T("10 DAKİKA", color="green", w="dakikada")], kick=["bitiyor"])]),
   ("Ama halk mutantlardan korkmaya başlıyor. Hükümet yeni bir yasa çıkarıyor.",
    [S("nyc", "wide", [C("CIV0", expr="nervous"), C("CIV1", expr="shock"), C("CIV2", expr="nervous")]),
     S("nyc", "mid", [C("CIV1", expr="stern", x=-1.1)], [F("news", text="MUTANT YASASI", sub="hepsi kayıt olacak!", x=0.5, w="yasa")], frm="Hükümet")]),
   ("Civil War artık takım içi bir kavga değil. İnsanlar ile mutantlar arasında bir savaş.",
    [S("battle", "group", [C("CIV0", expr="stern", arm=[0.5, -1.2]), C("CIV2", expr="stern"), C("KID_FIRE", expr="stern", mirror=True), C("KID_METAL", expr="stern", mirror=True)],
       tags=[T("İNSAN vs MUTANT", color="red", w="İnsanlar")])]),
   ("Ve Thanos geldiğinde dünya tamamen ikiye bölünmüş durumda.",
    [S("titan", "low", [C("GOLGE", expr="grin", s=1.25)], [F("crack", x=0.7, y=1.0)], tags=[T("THANOS", color="purple", w="Thanos")])])],
  ("Ama Thanos'un hesaba katmadığı tek bir mutant var.",
   [S("titan", "close", [C("KID_MIND", expr="neutral")])]),
  [("Jean Grey. Yani Phoenix. Sonsuzluk taşları onun yanında oyuncak gibi.",
    [S("titan", "low", [C("KID_MIND", expr="stern", arm=[0.4, -1.5], armL=[-0.4, -1.5])], [F("portal", col="#ff7a1a", y=1.4, size=1.1, w="Phoenix")],
       tags=[T("PHOENIX", color="gold", w="Phoenix")])]),
   ("Thanos daha parmağını şıklatamadan eldiven alev alıp eriyor.",
    [S("titan", "mid", [C("GOLGE", s=1.2, expr="shock", grey="eriyor")], [F("burst", col="#ff7a1a", y=1.8, w="alev")], kick=["eriyor"])]),
   ("Snap hiç olmuyor. Kimse toz olmuyor. Endgame'e hiç gerek kalmıyor.",
    [S("hq", "group", [C("KID_FIRE", expr="laugh"), C("KID_MIND", expr="smile"), C("KAH_A", expr="relief"), C("KID_ICE", expr="laugh")],
       tags=[T("SNAP: YOK", color="green", w="Snap"), T("ENDGAME: GEREKSİZ", color="gold", w="Endgame", y=0.7)])])],
  "Sence X-Men'li bir Marvel evreni daha mı iyi olurdu?",
  [S("hq", "mid", [C("PROF", expr="smile", arm=[0.5, -1.0]), C("KID_MIND", expr="smile")])],
  share="MARVEL FANI", typed="X-Men gelsin artık 🔥", flash=["s01:Ya", "s10:Phoenix", "s11:eriyor"], music={"bpm": 96, "transpose": 2})

# ---------------------------------------------------------------- 3. LOKI
story("loki", "Ya Loki New York savaşını kazansaydı?",
  ("Ya Loki 2012'de New York savaşını kazansaydı? Dünya bir tanrının önünde diz çökerdi.",
   [S("nycNight", "low", [C("KRAL", expr="grin", arm=[0.5, -1.5])], [F("portal", y=3.6, z=-3, size=1.2)], [T("YA LOKİ KAZANSAYDI?", color="purple", w="Ya")])]),
  [("Portal hiç kapanmıyor. Çünkü Tony bombayı uzaya taşıyamıyor.",
    [S("nycNight", "sky", [C("KAH_A", expr="shock")], [F("portal", y=3.2, z=-3, size=1.3)]),
     S("nycNight", "mid", [C("KAH_A", expr="dazed", tilt=-10)], tags=[T("PORTAL AÇIK", color="red", w="taşıyamıyor")], frm="Çünkü")]),
   ("Chitauri ordusu tek gecede bütün şehri ele geçiriyor.",
    [S("nycNight", "group", [C("ALIEN", expr="grin"), C("ALIEN", expr="laugh"), C("ALIEN", expr="grin"), C("ALIEN", expr="grin")],
       counter={"label": "UZAYLI", "from": 100, "steps": [["ordusu", 20000], ["şehri", 900000]], "color": "red"})]),
   ("Loki dünyanın kralı ilan ediliyor. Herkes her sabah önünde diz çökmek zorunda.",
    [S("nyc", "mid", [C("KRAL", expr="laugh", x=-0.6)], [F("news", text="KRAL LOKİ", sub="diz çökün!", x=0.8, w="kralı")]),
     S("nyc", "group", [C("KRAL", expr="grin", x=0, z=-0.8, s=1.15), C("CIV0", x=-1.4, sit=True, expr="nervous"), C("CIV1", x=1.4, sit=True, expr="nervous", mirror=True)], frm="Herkes")]),
   ("Ama bir sorun var. Thanos'un taşı hâlâ Loki'nin asasında duruyor.",
    [S("nyc", "close", [C("KRAL", expr="nervous")], [F("waves", col="#ffd23a", y=1.4, size=0.6, x=0.7, w="taşı")], tags=[T("ZİHİN TAŞI", color="gold", w="taşı")])]),
   ("Thanos, sözünü tutmayan Loki'yi cezalandırmak için bizzat dünyaya geliyor.",
    [S("nycNight", "low", [C("GOLGE", expr="stern", s=1.3)], [F("lightning", x=-1.6, z=-1)], tags=[T("THANOS GELİYOR", color="red", w="geliyor")], kick=["dünyaya"])]),
   ("Ve bu sefer karşısında onu durduracak hiçbir kahraman yok.",
    [S("nycNight", "wide", [C("KRAL", expr="shock")], tags=[T("KAHRAMAN: 0", color="grey", w="hiçbir")])])],
  ("Ama yalanların tanrısının son bir numarası var.",
   [S("nycNight", "close", [C("KRAL", expr="smile_closed")])]),
  [("Loki teslim olmuş gibi yapıyor. Ama Thanos'a gerçek taşı değil, sahte bir kopyasını veriyor.",
    [S("titan", "mid", [C("KRAL", expr="smile", sit=True, x=-0.8), C("GOLGE", s=1.2, expr="grin", x=0.9)]),
     S("titan", "close", [C("KRAL", expr="grin")], tags=[T("SAHTE TAŞ!", color="green", w="sahte")], frm="Ama")]),
   ("Thanos sahte taşı eldivene takıyor ve eldiven elinde patlıyor.",
    [S("titan", "low", [C("GOLGE", s=1.25, expr="grin", then={"w": "patlıyor", "expr": "shock"}, grey="patlıyor+0.4")], [F("burst", col="#ffd23a", y=2.0, w="patlıyor")], kick=["patlıyor"])]),
   ("Yani dünyayı kurtaran kişi, dünyayı ele geçiren kişinin ta kendisi oluyor.",
    [S("nyc", "low", [C("KRAL", expr="laugh", arm=[0.5, -1.5])], tags=[T("KAHRAMAN MI KÖTÜ MÜ?", color="purple", w="ele")])])],
  "Sence Loki iyi bir kral olur muydu?",
  [S("nyc", "mid", [C("PROF", expr="smile", arm=[0.5, -1.0]), C("KRAL", expr="grin")])],
  share="MARVEL FANI", typed="Loki en iyisi 👑", flash=["s01:Ya", "s07:geliyor", "s12:patlıyor"], music={"bpm": 88, "transpose": -2})

# ---------------------------------------------------------------- 4. TONY
story("tony", "Ya Tony Stark Endgame'de ölmeseydi?",
  ("Ya Tony Stark Endgame'de ölmeseydi? Marvel evreni bambaşka olurdu.",
   [S("battle", "low", [C("KAH_A", expr="stern", arm=[0.6, -1.5])], [F("burst", col="#ffd23a", y=2.4, size=0.6, x=0.6, w="Endgame'de")], [T("YA TONY YAŞASAYDI?", color="gold", w="Ya")])]),
  [("Parmağını şıklatıyor ama Hulk gibi o da hayatta kalıyor. Sadece kolu yanıyor.",
    [S("battle", "close", [C("KAH_A", expr="pained", arm=[0.6, -1.5])], [F("burst", col="#ffd23a", y=2.1, size=0.5, x=0.5, w="şıklatıyor")], kick=["şıklatıyor"]),
     S("battle", "mid", [C("KAH_A", expr="relief", tilt=-6)], tags=[T("HAYATTA!", color="green", w="hayatta")], frm="Hulk")]),
   ("Spider-Man'in kimliği ortaya çıktığında Tony onu korumak için hemen yanında.",
    [S("nyc", "mid", [C("KAH_A", expr="stern", x=-0.7), C("KID_ICE", expr="nervous", x=0.7, s=0.85)], [F("news", text="KİMLİĞİ AÇIKLANDI", x=0, y=2.6, w="kimliği")])]),
   ("Doktor Strange'in büyüsüne gerek kalmıyor. Kimse Peter'ı unutmuyor.",
    [S("nyc", "group", [C("KID_ICE", expr="laugh", s=0.85), C("KAH_A", expr="smile"), C("CIV1", expr="smile")], tags=[T("KİMSE UNUTMUYOR", color="green", w="unutmuyor")])]),
   ("Avengers dağılmıyor. Tony yeni takımı kendi elleriyle kuruyor.",
    [S("hq", "group", [C("KAH_B", expr="smile"), C("KAH_A", expr="grin", arm=[0.5, -1.4]), C("KAH_C", expr="smile")], tags=[T("YENİ TAKIM", color="gold", w="takımı")])]),
   ("Ama kızı Morgan büyüyor ve babası her gece laboratuvarda.",
    [S("home", "mid", [C("KID_MIND", s=0.7, expr="nervous", x=-0.8), C("KAH_A", expr="dazed", x=0.8, sit=True)], [F("zzz", x=1.2, y=1.9)])]),
   ("Tony çok yorgun ama bırakamıyor. Çünkü dünya hep tehlikede.",
    [S("hq", "close", [C("KAH_A", expr="pained")], tags=[T("YORGUN", color="grey", w="yorgun")])])],
  ("Ve sonra çoklu evrenin kapısı açılıyor. Karşısına kim çıkıyor dersin?",
   [S("latveriaPurple", "wide", [], [F("portal", y=1.6, size=1.0, w="kapısı")])]),
  [("Başka bir evrenden gelen Doom. Ve maskenin altındaki yüz, Tony'nin yüzünün aynısı.",
    [S("latveriaPurple", "low", [C("KAH_DARK", expr="grin", arm=[0.5, -1.3])], [F("portal", y=1.6, z=-1.5, size=1.2)], tags=[T("DOOM?!", color="red", w="Doom")]),
     S("latveriaPurple", "mid", [C("KAH_A", expr="shock", x=-0.9), C("KAH_DARK", expr="grin", x=0.9)], tags=[T("AYNI YÜZ", color="purple", w="aynısı")], frm="maskenin")]),
   ("Tony kendi karanlık versiyonuyla yüz yüze. Biri dünyayı kurtarmak istiyor, diğeri yönetmek.",
    [S("latveria", "mid", [C("KAH_A", expr="stern", x=-0.9, arm=[0.6, -0.2]), C("KAH_DARK", expr="stern", x=0.9, arm=[0.6, -0.2])], [F("bolt", y=1.75, w="kurtarmak")], kick=["yönetmek"])]),
   ("Belki de Tony'nin ölmesi, bu savaşı hiç yaşamamak içindi.",
    [S("battle", "close", [C("KAH_A", expr="smile_closed")], tags=[T("KADER", color="purple", w="savaşı")])])],
  "Sence Tony yaşasaydı Doom'u yenebilir miydi?",
  [S("hq", "mid", [C("PROF", expr="smile", arm=[0.5, -1.0]), C("KAH_A", expr="smile")])],
  share="MARVEL FANI", typed="Tony olsa yenerdi 🔥", flash=["s01:Ya", "s09:Doom", "s10:yönetmek"], music={"bpm": 90, "transpose": 3})

# ---------------------------------------------------------------- 5. KAPTAN
story("kaptan", "Ya Kaptan Amerika buzdan hiç uyanmasaydı?",
  ("Ya Kaptan Amerika buzdan hiç uyanmasaydı? Avengers hiç kurulur muydu?",
   [S("siberia", "mid", [C("KAH_B", expr="dazed", sit=True)], [F("zzz", x=0.6, y=2.0)], [T("YA UYANMASAYDI?", color="gold", w="Ya")])]),
  [("S.H.I.E.L.D. onu buzun içinde buluyor ama eritmeyi bir türlü başaramıyor.",
    [S("siberia", "wide", [C("CIV0", expr="nervous", x=-1.2), C("KAH_B", expr="dazed", sit=True, x=0.6)], [F("crack", x=0.6, y=1.2)], tags=[T("BUZDA", color="grey", w="buzun")])]),
   ("2012'de Loki geldiğinde, takımı toplayacak bir lider yok.",
    [S("nycNight", "low", [C("KRAL", expr="grin")], [F("portal", y=3.4, z=-3, size=1.1)]),
     S("hq", "wide", [], tags=[T("LİDER: YOK", color="red", w="lider")], frm="takımı")]),
   ("Tony, Thor ve Hulk birbirleriyle kavga etmekten Loki'yi durduramıyor.",
    [S("nyc", "group", [C("KAH_A", expr="stern", arm=[0.6, -0.2]), C("KAH_C", expr="stern", mirror=True, arm=[0.6, -0.2]), C("KAH_DARK", expr="laugh", x=2.4, z=-1.2, s=0.7)],
       [F("bolt", y=1.75, w="kavga", size=0.8)], tags=[T("KAVGA!", color="red", w="kavga")])]),
   ("Nick Fury son bir planla New York'u kurtarıyor. Ama Avengers hiç kurulmuyor.",
    [S("hq", "mid", [C("PROF", expr="stern")], tags=[T("AVENGERS: İPTAL", color="red", w="kurulmuyor")])]),
   ("Winter Soldier'ı durduracak bir arkadaşı yok. Hydra, S.H.I.E.L.D.'ı tamamen ele geçiriyor.",
    [S("hq", "group", [C("KAH_DARK", expr="stern"), C("VIDA", expr="grin"), C("KAH_DARK", expr="stern")],
       counter={"label": "HYDRA AJANI", "from": 10, "steps": [["Hydra,", 4000], ["tamamen", 50000]], "color": "red"})]),
   ("Thanos geldiğinde dünyayı savunacak tek bir takım bile yok.",
    [S("titan", "low", [C("GOLGE", expr="grin", s=1.3)], [F("lightning", x=1.6, z=-1)], tags=[T("TAKIM: 0", color="grey", w="takım")])])],
  ("Ama Fury'nin buzda sakladığı son bir koz var.",
   [S("siberia", "close", [C("KAH_B", expr="dazed", sit=True)], [F("crack", x=0.5, y=1.6, w="buzda")])]),
  [("Kaptan tam yetmiş yıl sonra uyanıyor ve ilk gördüğü şey Thanos'un gemisi.",
    [S("siberia", "mid", [C("KAH_B", expr="dazed", sit=True, then={"w": "uyanıyor", "expr": "shock"})], [F("burst", col="#bfe8ff", y=1.4, w="uyanıyor")], kick=["uyanıyor"]),
     S("titan", "sky", [C("KAH_B", expr="stern")], frm="ilk")]),
   ("Kalkanını alıp ileri koşuyor. Dağılmış kahramanlar tek tek arkasına diziliyor.",
    [S("battle", "mid", [C("KAH_B", walk=True, expr="stern")], [F("shield", col="#7ad8ff", y=1.2, size=0.5, x=0.4)]),
     S("battle", "group", [C("KAH_A", expr="stern"), C("KAH_B", expr="grin", arm=[0.5, -1.5]), C("KAH_C", expr="stern")], tags=[T("TOPLANIN!", color="gold", w="diziliyor")], frm="Dağılmış")]),
   ("Yani Avengers'ı bir araya getiren şey hiçbir zaman güç değildi. Bir liderdi.",
    [S("hq", "close", [C("KAH_B", expr="smile")], tags=[T("LİDER", color="green", w="liderdi")])])],
  "Sence Marvel'ın gerçek lideri kim?",
  [S("hq", "mid", [C("PROF", expr="smile", arm=[0.5, -1.0]), C("KAH_B", expr="smile")])],
  share="MARVEL FANI", typed="Tabii ki Kaptan 🛡️", flash=["s01:Ya", "s10:uyanıyor"], music={"bpm": 94, "transpose": -3})

# ---------------------------------------------------------------- 6. DOOM
story("doom", "Ya Doom Avengers'tan önce gelseydi?",
  ("Ya Doom, Avengers'tan önce gelseydi? 2008'de, daha hiçbir kahraman yokken.",
   [S("latveria", "low", [C("DEMIR", expr="stern", arm=[0.6, -1.4])], [F("lightning", x=-1.6, z=-1)], [T("YA DOOM ÖNCE GELSEYDİ?", color="red", w="Ya")])]),
  [("Latveria'nın kralı bütün dünyaya tek bir mesaj gönderiyor: teslim olun.",
    [S("latveria", "mid", [C("DEMIR", expr="stern", x=-0.7)], [F("news", text="TESLİM OLUN", sub="— Latveria", x=0.8, w="mesaj")])]),
   ("Tony Stark daha zırhını bile yapmamış. Kimse ona karşı koyamıyor.",
    [S("home", "mid", [C("KAH_A", expr="nervous")], tags=[T("ZIRH: YOK", color="grey", w="zırhını")]),
     S("nyc", "wide", [C("CIV0", expr="shock"), C("CIV1", expr="nervous"), C("CIV2", expr="shock")], frm="Kimse")]),
   ("Doom tek bir yılda bütün dünyayı ele geçiriyor. Ama kimseye zarar vermiyor.",
    [S("latveriaPurple", "group", [C("DEMIR", expr="stern", x=0, s=1.1), C("CIV0", x=-1.5, sit=True, expr="nervous"), C("CIV2", x=1.5, sit=True, expr="nervous", mirror=True)],
       tags=[T("DÜNYANIN KRALI", color="purple", w="dünyayı")])]),
   ("Açlık bitiyor. Savaşlar bitiyor. Herkes onun kurallarına uyuyor.",
    [S("nyc", "group", [C("CIV0", expr="smile"), C("CIV1", expr="laugh"), C("CIV2", expr="smile")],
       counter={"label": "DÜNYADAKİ SAVAŞ", "from": 47, "steps": [["Savaşlar", 12], ["Herkes", 0]], "color": "green"})]),
   ("Sonra Loki geliyor. Doom onu tek bir büyüyle geri gönderiyor.",
    [S("nycNight", "mid", [C("KRAL", expr="grin", x=0.8), C("DEMIR", expr="stern", x=-0.8, arm=[0.7, -0.3])], [F("bolt", y=1.75, w="büyüyle", col="#5aff9a")]),
     S("nycNight", "wide", [], [F("suck", y=1.4)], tags=[T("GÜLE GÜLE LOKİ", color="green", w="geri")], frm="geri")]),
   ("Sonra Thanos geliyor. Ve dünya ilk defa gerçek bir rakiple karşılaşıyor.",
    [S("titan", "low", [C("GOLGE", expr="grin", s=1.3)], tags=[T("THANOS", color="purple", w="Thanos")]),
     S("titan", "mid", [C("DEMIR", expr="stern", x=-0.9), C("GOLGE", expr="stern", x=0.9, s=1.2)], [F("lightning", y=1.2)], frm="Ve", kick=["rakiple"])])],
  ("Peki bu savaşı kim kazanıyor dersin?",
   [S("latveriaPurple", "close", [C("DEMIR", expr="stern")])]),
  [("Doom, Thanos'un eldivenini çalıyor. Ve parmağını şıklatıyor.",
    [S("titan", "mid", [C("DEMIR", expr="stern", arm=[0.6, -1.5])], [F("burst", col="#ffd23a", y=2.4, size=0.6, x=0.6, w="şıklatıyor")], kick=["şıklatıyor"])]),
   ("Ama kimseyi yok etmiyor. Sadece Thanos'u.",
    [S("titan", "mid", [C("GOLGE", s=1.2, expr="shock", grey="Sadece")], tags=[T("THANOS: TOZ", color="grey", w="Thanos'u")])]),
   ("Dünya kurtuluyor. Ama artık sonsuza kadar Doom'un dünyası.",
    [S("latveria", "low", [C("DEMIR", expr="stern", arm=[0.6, -1.4])], tags=[T("DOOM'UN DÜNYASI", color="red", w="Doom'un")])])],
  "Sence Doom kötü mü, yoksa dünyanın ihtiyacı olan lider mi?",
  [S("latveria", "mid", [C("PROF", expr="smile", arm=[0.5, -1.0]), C("DEMIR", expr="stern")])],
  share="MARVEL FANI", typed="Doom haklı 👑", flash=["s01:Ya", "s10:şıklatıyor"], music={"bpm": 86, "transpose": -5})
print("ok")
