"""Chatterbox Multilingual (English) -> audio/<video>/<scene>[_tt].wav. usage: tts.py [video/scene ...]; SEED env"""
import json, sys, os, pathlib, time, torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
here = pathlib.Path(__file__).parent; only = set(sys.argv[1:])
torch.set_num_threads(int(os.environ.get("TH", "4")))
model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
for v, segs in json.loads((here/"scripts.json").read_text()).items():
    (here/"audio"/v).mkdir(parents=True, exist_ok=True)
    for sid, *txt in segs:
        for suf, x in zip(("", "_tt"), txt):
            p = here/"audio"/v/f"{sid}{suf}.wav"; k = f"{v}/{sid}{suf}"
            if (only and k not in only) or (not only and p.exists()): continue
            torch.manual_seed(int(os.environ.get("SEED", "7"))); t = time.time()
            w = model.generate(x, language_id="en", exaggeration=0.65, cfg_weight=0.45, temperature=0.7)
            ta.save(str(p), w, model.sr); print(k, f"{w.shape[-1]/model.sr:.1f}s in {time.time()-t:.0f}s", flush=True)
