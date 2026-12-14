"""faster-whisper ile kelime zamanlaması + telaffuz kontrolü -> ../fasulye-evren/src/thanos2/timeline.json"""
import json, wave, pathlib
from faster_whisper import WhisperModel
import soundfile as sf, numpy as np
def a16(p):
    x, sr = sf.read(str(p), dtype="float32")
    if x.ndim > 1: x = x.mean(1)
    return np.interp(np.arange(int(len(x) * 16000 / sr)) * sr / 16000, np.arange(len(x)), x).astype(np.float32)
here = pathlib.Path(__file__).parent
segs = json.loads((here/"script.json").read_text())["segments"]
m = WhisperModel("small", device="cpu", compute_type="int8")
GAP, T0 = 0.35, 0.5
t = T0; out = []
for s in segs:
    p = here/"audio"/f"{s['id']}.wav"
    with wave.open(str(p)) as w: d = w.getnframes()/w.getframerate()
    res, _ = m.transcribe(a16(p), language="tr", word_timestamps=True)
    heard = []; 
    for r in res:
        for wd in r.words: heard.append((wd.word.strip(), wd.start, wd.end))
    print(s["id"], f"{d:.1f}s |", " ".join(h[0] for h in heard))
    # caption kelimelerini duyulan kelime zamanlarına sırayla eşle (sayılar farklıysa orantılı)
    cap = s["caption"].split(); n, k = len(cap), len(heard)
    import difflib, unicodedata
    norm = lambda x: "".join(ch for ch in unicodedata.normalize("NFKD", x.lower().replace("ı","i")) if ch.isalnum())
    # DP alignment: caption word i -> heard word j (monotonic), cost = 1 - similarity
    INF = 1e9; D = [[INF]*(k+1) for _ in range(n+1)]; B = [[None]*(k+1) for _ in range(n+1)]; D[0][0] = 0
    for i in range(n+1):
        for j in range(k+1):
            if D[i][j] >= INF: continue
            if i < n and j < k:
                c = 1 - difflib.SequenceMatcher(None, norm(cap[i]), norm(heard[j][0])).ratio()
                if D[i][j] + c < D[i+1][j+1]: D[i+1][j+1] = D[i][j] + c; B[i+1][j+1] = (i, j, "m")
            if i < n and D[i][j] + 0.8 < D[i+1][j]: D[i+1][j] = D[i][j] + 0.8; B[i+1][j] = (i, j, "c")
            if j < k and D[i][j] + 0.6 < D[i][j+1]: D[i][j+1] = D[i][j] + 0.6; B[i][j+1] = (i, j, "h")
    st = [None]*n; i, j = n, k
    while (i, j) != (0, 0):
        pi, pj, op = B[i][j]
        if op == "m": st[pi] = heard[pj][1]
        i, j = pi, pj
    last = 0.0
    for i2 in range(n):  # unmatched caption words: interpolate between neighbours
        if st[i2] is None:
            nxt = next((st[x] for x in range(i2+1, n) if st[x] is not None), d * 0.95)
            st[i2] = (last + nxt) / 2
        st[i2] = max(st[i2], last); last = st[i2]
    words = [{"w": c, "t": round(t + st[i2], 3)} for i2, c in enumerate(cap)]
    out.append({"id": s["id"], "scene": s["scene"], "start": round(t,3), "dur": round(d,3), "words": words})
    t += d + GAP
json.dump({"segments": out, "total": round(t+1.0, 3)}, open(here/"../fasulye-evren/src/thanos2/timeline.json","w"), ensure_ascii=False, indent=1)
print("total", t+1.0)
