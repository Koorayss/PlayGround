"""trim silences, shorten long pauses -> audio_trim/, word timings (faster-whisper) -> timelines (YouTube + _tt)."""
import json, pathlib, re, difflib, sys, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
here = pathlib.Path(__file__).parent; M = WhisperModel("base.en", device="cpu", compute_type="int8")
NUM = {"3":"three","2":"two","1":"one","10":"ten","95":"ninety"}
nz = lambda x: (lambda y: NUM.get(y, y))(re.sub(r"[^a-z0-9]", "", x.lower()))
def trim(x, sr):
    h = int(.01*sr); n = len(x)//h; e = np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)); on = e > max(.006, e.max()*.035)
    i = np.where(on)[0]; a, b = max(0, i[0]-3), min(n, i[-1]+8); keep = []; q = 0
    for k in range(a, b):
        q = 0 if on[k] else q+1
        if q <= 24: keep.append(k)            # inner pauses capped at 0.24 s
    y = np.concatenate([x[k*h:(k+1)*h] for k in keep]); f = int(.01*sr); y[:f] *= np.linspace(0,1,f); y[-f:] *= np.linspace(1,0,f); return y
bad = 0
for v, segs in [(k,x) for k,x in json.loads((here/"scripts.json").read_text()).items() if k in sys.argv[1:]]:
    done = {}
    for suf in ("", "_tt"):
        t = 0.05; out = []
        for sid, *txt in segs:
            alt = suf and len(txt) > 1; name = sid + ("_tt" if alt else ""); cap = txt[1] if alt else txt[0]
            if name not in done:
                x, sr = sf.read(here/"audio"/v/f"{name}.wav", dtype="float32"); y = trim(x, sr)
                (here/"audio_trim"/v).mkdir(parents=True, exist_ok=True); sf.write(here/"audio_trim"/v/f"{name}.wav", y, sr)
                z = np.interp(np.arange(int(len(y)*16000/sr))*sr/16000, np.arange(len(y)), y).astype(np.float32); d = len(y)/sr
                H = [w for r in M.transcribe(z, language="en", word_timestamps=True)[0] for w in r.words]
                A, B = [nz(w) for w in cap.split()], [nz(w.word) for w in H]; st = [None]*len(A)
                for op, a0, a1, b0, b1 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
                    if op == "equal" or (op == "replace" and a1-a0 == b1-b0):
                        for q in range(a1-a0): st[a0+q] = H[b0+q].start
                if len(B) > len(A) and B[:len(A)] == A:   # TTS repeated itself after the line: cut there
                    y = y[:int(min(H[len(A)].start-.03, H[len(A)-1].end+.12)*sr)]; y[-int(.02*sr):] *= np.linspace(1, 0, int(.02*sr)); sf.write(here/"audio_trim"/v/f"{name}.wav", y, sr); d = len(y)/sr; B = B[:len(A)]
                    print("cut repeat", v, name, round(d, 2))
                if d - H[-1].end > .45:   # noise after the last word
                    print("tail cut", v, name, round(d-H[-1].end, 2)); y = y[:int((H[-1].end+.2)*sr)]; y[-int(.05*sr):] *= np.linspace(1, 0, int(.05*sr)); sf.write(here/"audio_trim"/v/f"{name}.wav", y, sr); d = len(y)/sr
                gaps = [(H[q].word, round(H[q+1].start-H[q].end, 2)) for q in range(len(H)-1) if H[q+1].start-H[q].end > .45]
                if gaps: print("gap", v, name, gaps)
                r = difflib.SequenceMatcher(None, " ".join(A), " ".join(B)).ratio()
                if r < .93: bad += 1; print("CHECK", v, name, f"{r:.2f}", " ".join(w.word for w in H))
                st[0] = 0.0
                for q in range(len(A)):
                    if st[q] is None:
                        nx = next((k for k in range(q+1, len(A)) if st[k] is not None), None); e = st[nx] if nx else d*.96; m = (nx or len(A))-q+1; st[q] = st[q-1]+(e-st[q-1])/m
                    st[q] = max(st[q], st[q-1]+.04) if q else 0.0
                done[name] = (d, st)
            d, st = done[name]
            out.append({"id": sid, "scene": sid, "file": name, "start": round(t,3), "dur": round(d,3), "words": [{"w": w, "t": round(t+s,3)} for w, s in zip(cap.split(), st)]}); t += d+.1
        p = here/"../fasulye-evren/src/en/tl"; p.mkdir(exist_ok=True); json.dump({"segments": out, "total": round(t+.25,3)}, open(p/f"{v}{suf}.json","w"), indent=1); print(v+suf, round(t+.25,1), "s")
print("suspicious lines:", bad)
