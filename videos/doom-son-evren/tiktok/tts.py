import json, sys, torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
lines = json.load(open('lines.json'))
m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
import sys
ONLY=sys.argv[1:]
for l in lines:
    if ONLY and l["id"] not in ONLY: continue
    out = f"sound/{l['id']}.wav"
    w = m.generate(l['text'], language_id='tr')
    ta.save(out, w, m.sr)
    print('done', l['id'], w.shape[-1]/m.sr, flush=True)
