import json, subprocess, wave, re
lines = json.load(open('lines.json'))
GAP = 0.1
t = 0.0
tl = []
inputs = []
for l in lines:
    out = f"sound/{l['id']}_t.wav"
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f"sound/{l['id']}.wav",'-af',
      'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02:stop_periods=-1:stop_duration=0.22:stop_threshold=-45dB:stop_silence=0.09,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,aresample=44100',
      '-ac','1',out],check=True)
    with wave.open(out) as w: d = w.getnframes()/w.getframerate()
    words = l['text'].split()
    tot = sum(len(re.sub(r'\W','',x))+1 for x in words)
    ws, c = [], t
    for x in words:
        dd = (len(re.sub(r'\W','',x))+1)/tot*d
        ws.append({'w':x,'s':round(c,3),'e':round(c+dd,3)}); c += dd
    tl.append({'id':l['id'],'start':round(t,3),'end':round(t+d,3),'words':ws})
    inputs.append(out); t += d + GAP
total = round(t,3)
# concat with gaps via adelay
fc = ''.join(f"[{i}:a]adelay={int(x['start']*1000)}:all=1[a{i}];" for i,x in enumerate(tl))
fc += ''.join(f"[a{i}]" for i in range(len(tl))) + f"amix=inputs={len(tl)}:normalize=0,alimiter=limit=0.95[o]"
cmd = ['ffmpeg','-y','-loglevel','error']
for f in inputs: cmd += ['-i',f]
cmd += ['-filter_complex',fc,'-map','[o]','-t',str(total),'sound/voice.wav']
subprocess.run(cmd,check=True)
json.dump({'total':total,'lines':tl}, open('src/timeline.json','w'), ensure_ascii=False, indent=1)
open('src/timeline.js','w').write('window.TL='+json.dumps({'total':total,'lines':tl},ensure_ascii=False)+';')
print('total',total,[ (x['id'],x['start'],x['end']) for x in tl])
