"""Chatterbox Multilingual ile her segmenti Türkçe seslendirir -> audio/sXX.wav"""
import json, sys, pathlib, time
import torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

here = pathlib.Path(__file__).parent
out = here / "audio"; out.mkdir(exist_ok=True)
segs = json.loads((here / "script.json").read_text())["segments"]
only = set(sys.argv[1:])
import os; torch.manual_seed(int(os.environ.get("SEED", "7")))
model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
for s in segs:
    if only and s["id"] not in only:
        continue
    t = time.time()
    wav = model.generate(s["tts"], language_id="tr", exaggeration=0.6, cfg_weight=0.5, temperature=0.7)
    ta.save(str(out / f"{s['id']}.wav"), wav, model.sr)
    print(s["id"], f"{wav.shape[-1]/model.sr:.1f}s audio in {time.time()-t:.0f}s", flush=True)
