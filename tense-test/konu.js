// Builds tense-konu-anlatimi.pdf: node konu.js
const {chromium}=require('playwright');
const path=require('path');

// helpers
const box=(t,b)=>`<div class="box"><div class="bt">${t}</div>${b}</div>`;
const f=s=>`<div class="f">${s}</div>`;
const ex=a=>`<ul class="ex">${a.map(([e,t])=>`<li><span>${e}</span>${t?`<em>${t}</em>`:''}</li>`).join('')}</ul>`;
const warn=s=>`<div class="warn"><b>Dikkat!</b> ${s}</div>`;
const tip=s=>`<div class="tip"><b>Sınav ipucu</b> ${s}</div>`;
const tbl=(h,rows)=>`<table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const sig=a=>`<div class="sig">${a.map(x=>`<span>${x}</span>`).join('')}</div>`;
let no=0;const h=t=>`<h2><span>${++no}</span>${t}</h2>`;

const body=`
<div class="top"><div class="tag">KONU</div><div class="t"><h1>Tenses · Zamanlar</h1><p>Konu anlatımı · Testi çözmeden önce oku</p></div></div>

<p class="lead">İngilizcede zaman seçerken iki soruya cevap ararsın: <b>Eylem ne zaman oluyor?</b> (geçmiş, şimdi, gelecek) ve <b>eylemin şekli ne?</b> (genel/tamamlanmış mı, süren mi, başka bir andan önce bitmiş mi). Testteki soruların neredeyse hepsi, cümlede bu iki soruyu cevaplayan bir <b>ipucu kelimeyi</b> bulmana dayanır.</p>

${h('Genel bakış: 12 zaman bir tabloda')}
${tbl(['','Simple (genel / tamamlanmış)','Continuous (süren)','Perfect (bir andan önce bitmiş)','Perfect Continuous (bir ana kadar süren)'],[
['<b>Present</b>','I work','I am working','I have worked','I have been working'],
['<b>Past</b>','I worked','I was working','I had worked','I had been working'],
['<b>Future</b>','I will work','I will be working','I will have worked','I will have been working']])}
<p class="small">Yapıyı ezberlemenin kısa yolu: <b>Continuous = be + V-ing</b>, <b>Perfect = have + V3</b>, <b>Perfect Continuous = have been + V-ing</b>. Zamanı belirleyen, baştaki yardımcı fiildir (am/was/will be, have/had/will have).</p>

${h('Simple Present (Geniş zaman)')}
${f('özne + V1 (he/she/it → V1 + s/es) · olumsuz: don\'t / doesn\'t + V1')}
${tbl(['Kullanım','Örnek'],[
['Alışkanlık, rutin','My father <u>washes</u> his car every Sunday.'],
['Genel / bilimsel gerçek','Water <u>boils</u> at 100 °C.'],
['Tarife, program (gelecek anlamında)','Our flight <u>leaves</u> at 6:45 tomorrow.'],
['Zaman ve koşul cümlelerinde gelecek anlamı','I\'ll call you as soon as I <u>arrive</u>.']])}
${sig(['always','usually','often','every day / week','never','on Sundays'])}
${warn('<b>Durum fiilleri</b> (know, believe, understand, love, like, want, need, own, belong, seem) normalde continuous olmaz: <s>I am knowing him</s> → I <u>know</u> him.')}

${h('Present Continuous (Şimdiki zaman)')}
${f('özne + am / is / are + V-ing')}
${tbl(['Kullanım','Örnek'],[
['Şu an olan eylem','Look! It <u>is raining</u>.'],
['Geçici durum, istisna','He usually drinks coffee, but today he <u>is drinking</u> tea.'],
['Ayarlanmış, kesinleşmiş gelecek plan','We <u>are flying</u> to Rome next week. (biletler alındı)']])}
${sig(['now','right now','at the moment','Look! / Listen!','today (istisna)','these days'])}

${h('Simple Past (Geçmiş zaman)')}
${f('özne + V2 · olumsuz/soru: didn\'t / did + V1')}
<p>Geçmişte <b>belirli bir zamanda</b> olmuş ve bitmiş eylem. Zaman ifadesi verilmişse ya da söylenen kişi/dönem artık yoksa Simple Past kullanılır.</p>
${ex([['Fleming <u>discovered</u> penicillin in 1928.',''],['Shakespeare <u>wrote</u> many plays.','yazar yaşamıyor, dönem bitti'],['Yesterday I <u>came</u> home, <u>had</u> dinner and <u>went</u> to bed.','ardışık eylemler']])}
${sig(['yesterday','last week / year','... ago','in 1928','when I was a child','in the 16th century'])}
${box('Geçmiş alışkanlık: used to / would',`
${ex([['People <u>used to rely</u> on public phone boxes.','eskiden öyleydi, artık değil'],['When we were young, we <u>would play</u> in the street for hours.','tekrarlanan eylem']])}
<p class="small"><b>would</b> sadece tekrarlanan eylemler için kullanılır, durumlar için kullanılmaz: <s>I would live in Ankara</s> → I <u>used to live</u> in Ankara.</p>`)}

${h('Past Continuous (Geçmişte süren eylem)')}
${f('özne + was / were + V-ing')}
<div class="tl"><div class="bar">was having a bath ─────────────</div><div class="pt">✕ phone rang</div></div>
${tbl(['Kullanım','Örnek'],[
['Geçmişte belirli bir anda süren eylem','What <u>were</u> you <u>doing</u> at 10 o\'clock last night?'],
['Başka bir eylemle kesilen süren eylem','<u>While</u> I <u>was having</u> a bath, the phone <u>rang</u>.'],
['Aynı anda süren iki eylem','I <u>was cooking</u> while he <u>was reading</u>.']])}
${tip('<b>while</b> genelde süren eylemin (Past Continuous), <b>when</b> genelde araya giren kısa eylemin (Simple Past) önüne gelir.')}

${h('Present Perfect (Yakın geçmiş / deneyim)')}
${f('özne + have / has + V3')}
<p>Geçmişte olmuş ama <b>şimdiyle bağlantısı olan</b> eylem. Ne zaman olduğu söylenmez ya da zaman dilimi hâlâ bitmemiştir.</p>
${tbl(['Kullanım','Örnek'],[
['Geçmişte başlayıp hâlâ süren durum (since / for)','I <u>have known</u> him since 2015.'],
['Hayat deneyimi (ever / never)','<u>Have</u> you ever <u>eaten</u> sushi?'],
['Sonucu şimdi görülen eylem','I <u>have lost</u> my keys. I can\'t find them.'],
['Bitmemiş zaman dilimi','I <u>have been</u> to the gym twice this week.'],
['It is the first / second time ...','It is the first time I <u>have</u> ever <u>seen</u> such a performance.']])}
${sig(['since','for','ever','never','yet','already','just','so far','up to now','recently','throughout history'])}
${box('since ve for farkı',`${tbl(['since + başlangıç noktası','for + süre'],[['since 2015, since Monday, since I graduated','for ten years, for two hours, for ages']])}
${f('Present Perfect + <b>since</b> + Simple Past')}
${ex([['Ever since the internet <u>became</u> available, the way we access information <u>has changed</u>.',''],['She <u>has worked</u> here since she <u>graduated</u>.','']])}`)}
${box('Present Perfect mi, Simple Past mı?',tbl(['Present Perfect','Simple Past'],[
['I <u>have visited</u> Paris. (ne zaman olduğu önemli değil)','I <u>visited</u> Paris last summer. (zaman belli)'],
['She <u>has lost</u> her bag. (hâlâ kayıp)','She <u>lost</u> her bag yesterday.'],
['Since then, antibiotics <u>have saved</u> millions of lives.','In 1928, Fleming <u>noticed</u> a mould.']]))}
${warn('<b>ago, last, yesterday, in 1990</b> gibi belirli geçmiş zaman ifadeleri Present Perfect ile kullanılmaz: <s>I have seen him yesterday.</s>')}

${h('Present Perfect Continuous')}
${f('özne + have / has been + V-ing')}
${tbl(['Kullanım','Örnek'],[
['Geçmişte başlayıp hâlâ süren eylemin süresi','She <u>has been waiting</u> for three hours.'],
['Az önce biten eylemin şimdiki sonucu','I\'m tired; I <u>have been working</u> all day.'],
['How long sorusu','How long <u>have</u> you <u>been learning</u> English?']])}
${tip('Hem süre hem sonuç varsa ikisi birlikte gelebilir: The patient <u>has been taking</u> his medicine for a month, so his condition <u>has improved</u>. Süreç Perfect Continuous, sonuç Present Perfect olur.')}

${h('Past Perfect (Geçmişin geçmişi)')}
${f('özne + had + V3')}
<div class="tl"><div class="pt">✕ train left</div><div class="bar">──────────────</div><div class="pt">✕ we got to the station</div></div>
<p>Geçmişteki iki olaydan <b>önce olanı</b> gösterir.</p>
${tbl(['Kalıp','Örnek'],[
['By the time + Simple Past, Past Perfect','By the time we <u>got</u> there, the train <u>had left</u>.'],
['before / after / when','When she got home, she realised she <u>had left</u> her bag on the bus.'],
['It was the first time ...','It was the first time she <u>had travelled</u> abroad.'],
['Önceki süre (for) + sonraki olay','He <u>had lived</u> in London for ten years before he <u>moved</u> to Paris.']])}
${warn('Farkında olma fiillerinden (realised, noticed, found out, remembered) sonra, ondan önce olmuş olay Past Perfect olur: he noticed that a mould <u>had grown</u>.')}

${h('Past Perfect Continuous')}
${f('özne + had been + V-ing')}
<p>Geçmişteki bir ana <b>kadar süren</b> eylem; genelde bir sebep ya da süre vurgulanır.</p>
${ex([['We <u>had been waiting</u> for two hours when the bus finally came.',''],['She was tired because she <u>had been studying</u> all night.',''],['The professor <u>had been teaching</u> for 30 years when he <u>retired</u>.','']])}

${h('Gelecek zamanı anlatmanın yedi yolu')}
${tbl(['Yapı','Ne zaman','Örnek'],[
['<b>will</b> + V1','Anlık karar, tahmin (I think, probably), söz','I think it <u>will be</u> a nice day tomorrow.'],
['<b>be going to</b> + V1','Önceden verilmiş niyet; <b>görünen kanıta dayalı</b> tahmin','Look at those clouds! It <u>is going to rain</u>.'],
['<b>Present Continuous</b>','Ayarlanmış plan (randevu, bilet)','We <u>are taking</u> a taxi at 4.'],
['<b>Simple Present</b>','Tarife, program','The film <u>starts</u> at 8 p.m.'],
['<b>will be</b> + V-ing','Gelecekte belirli bir anda sürüyor olacak','This time tomorrow I <u>will be lying</u> on a beach.'],
['<b>will have</b> + V3','Gelecekteki bir andan önce bitmiş olacak','By 2030 they <u>will have found</u> a cure.'],
['<b>will have been</b> + V-ing','Gelecekteki bir ana kadar süren süre','By the end of the month, they <u>will have been working</u> for three years.']])}
${sig(['this time tomorrow / next year → will be V-ing','by + gelecek zaman → will have V3','by the time + Simple Present → will have V3'])}
${box('Geçmişte gelecek: was going to',`<p>Geçmişte niyet edilen ama gerçekleşmeyen eylem:</p>${ex([['I <u>was going to call</u> you last night, but my phone <u>had run</u> out of battery.','']])}`)}

${h('Zaman ve koşul bağlaçları')}
<p><b>when, as soon as, before, after, until, by the time, every time, if, unless</b> ile başlayan yan cümlede <b>will kullanılmaz</b>. Gelecek anlamı Simple Present (ya da Present Perfect) ile verilir. <b>will</b> ana cümlede olur.</p>
${f('Bağlaç + Simple Present, &nbsp;will / will have V3')}
${ex([['I\'ll call you as soon as I <u>arrive</u>.','<s>as soon as I will arrive</s>'],['Unless the government <u>takes</u> measures, unemployment <u>will rise</u>.','unless = if not'],['By the time you <u>read</u> this letter, I <u>will have left</u> the country.',''],['The airport <u>will have been completed</u> by the time the Games <u>begin</u>.','']])}
${tbl(['Bağlaç','Geçmişte','Gelecekte'],[
['by the time','By the time we <u>got</u> there, the train <u>had left</u>.','By the time you <u>read</u> this, I <u>will have left</u>.'],
['when','When I <u>arrived</u>, they <u>were having</u> dinner.','When I <u>arrive</u>, I <u>will call</u> you.'],
['as soon as','As soon as he <u>heard</u> the news, he <u>called</u> his mother.','As soon as he <u>hears</u> it, he <u>will call</u>.']])}

${h('Her zamanda edilgen (passive)')}
${f('be (zamana göre çekimlenir) + V3')}
${tbl(['Zaman','Etken','Edilgen'],[
['Simple Present','They <u>make</u> it.','It <u>is made</u>.'],
['Present Continuous','They <u>are making</u> it.','It <u>is being made</u>.'],
['Simple Past','They <u>rejected</u> his ideas.','His ideas <u>were rejected</u>.'],
['Present Perfect','They <u>have completed</u> it.','It <u>has been completed</u>.'],
['Past Perfect','An earthquake <u>had destroyed</u> the city.','The city <u>had been destroyed</u>.'],
['Future','They <u>will build</u> it.','It <u>will be built</u>.'],
['Future Perfect','They <u>will have completed</u> it.','It <u>will have been completed</u>.']])}
${tip('Şıklarda edilgen ve etken karışıksa önce özneye bak: özne eylemi <b>yapıyor</b> mu, eylem ona <b>yapılıyor</b> mu? "The residents ---- to safer areas" → sakinler tahliye edildi: <u>had been evacuated</u>.')}

${h('Devrik (inversion) yapılar')}
<p>Olumsuz ya da kısıtlayıcı bir zarf cümlenin başına gelince yardımcı fiil özneden önce gelir (soru düzeni).</p>
${tbl(['Kalıp','Anlam','Örnek'],[
['<b>Hardly / Scarcely</b> had + özne + V3 <b>when</b> ...','... yapar yapmaz','Hardly <u>had</u> the meeting <u>started</u> when the alarm went off.'],
['<b>No sooner</b> had + özne + V3 <b>than</b> ...','... yapar yapmaz','No sooner <u>had we left</u> the house than it began to rain.'],
['<b>Only recently</b> have + özne + V3','ancak yakın zamanda','Only recently <u>have they begun</u> to understand it.'],
['<b>Never</b> have + özne + V3','hiç ... -medim','Never <u>have I seen</u> such a mess.']])}
${warn('Eşleşmeyi unutma: <b>Hardly → when</b>, <b>No sooner → than</b>. Bu kalıplarda yardımcı fiil hemen her zaman <b>had</b> olur.')}

${h('Dolaylı anlatımda (reported speech) zaman kayması')}
<p>Aktarma fiili geçmişteyse (said, told, asked), aktarılan cümlenin zamanı bir derece geriye kayar.</p>
${tbl(['Doğrudan','Dolaylı'],[
['Simple Present: "I <u>live</u> here."','Simple Past: He said he <u>lived</u> there.'],
['Present Continuous: "I <u>am planning</u> ..."','Past Continuous: he <u>was planning</u> ...'],
['Present Perfect: "I <u>have read</u> it twice."','Past Perfect: he <u>had read</u> it twice.'],
['Simple Past: "I <u>saw</u> it."','Past Perfect: he <u>had seen</u> it.'],
['will: "I <u>will</u> come."','would: he said he <u>would</u> come.']])}

${h('Anlamca eş cümleler (dönüşümler)')}
${tbl(['Verilen cümle','Eş anlamlısı'],[
['I started working here five years ago.','I <u>have been working</u> here for five years.'],
['The last time I saw Elif was in 2019.','I <u>haven\'t seen</u> Elif since 2019.'],
['It\'s three years since they moved to Izmir.','They <u>have lived</u> in Izmir for three years.'],
['I have never eaten such a delicious meal.','It\'s the most delicious meal I <u>have ever eaten</u>.'],
['As soon as she finished, she left.','No sooner <u>had she finished</u> than she left.'],
['I haven\'t seen him for ages.','It\'s ages since I <u>last saw</u> him.']])}

${h('Soru çözme stratejisi')}
<ol class="steps">
<li><b>İpucu kelimeyi bul.</b> since, for, by the time, ago, this time tomorrow, so far, yet, while gibi kelimeler cevabın yarısını verir.</li>
<li><b>Zaman çizgisini kur.</b> Cümlede iki olay varsa hangisinin önce olduğunu belirle. Geçmişte önce olan Past Perfect, sonra olan Simple Past olur.</li>
<li><b>İki boşluklu sorularda kesin olan boşluktan başla.</b> Birinci boşluk için yanlış olan şıkları ele, kalanlarda ikinci boşluğa bak.</li>
<li><b>Bağlaçtan sonra will arama.</b> when, as soon as, by the time, unless'tan sonra gelecek anlamında Present gelir.</li>
<li><b>Etken mi edilgen mi, kontrol et.</b> Özne eylemi yapmıyorsa be + V3 gerekir.</li>
<li><b>Diyalog sorularında boşluktan sonraki cümleyi oku.</b> Cevap çoğu zaman oradaki tepkiye uyan cümledir ("Oh no! I'll take the next one" → has just left).</li>
</ol>

${h('İpucu kelime → zaman tablosu')}
${tbl(['İpucu','Genellikle','Örnek'],[
['every day, usually, always','Simple Present','She <u>goes</u> to school every day.'],
['now, Look!, at the moment','Present Continuous','Look! It <u>is raining</u>.'],
['ago, last, yesterday, in 1928','Simple Past','I <u>heard</u> a noise last night.'],
['while / at 10 last night','Past Continuous','They <u>were playing</u> when it started to rain.'],
['since, for, ever, never, yet, so far','Present Perfect (Continuous)','They <u>have been</u> married since 2010.'],
['by the time + Past, before (geçmiş)','Past Perfect','The thief <u>had escaped</u> by the time ...'],
['this time tomorrow / next year','Future Continuous','I <u>will be lying</u> on a beach.'],
['by + gelecek zaman, by the time + Present','Future Perfect','I <u>will have finished</u> by Friday.'],
['Hardly ... when / No sooner ... than','devrik Past Perfect','No sooner <u>had we left</u> ...']])}

${h('Sık yapılan hatalar')}
${tbl(['Yanlış','Doğru','Neden'],[
['<s>I am knowing him for years.</s>','I <u>have known</u> him for years.','Durum fiili + for: Present Perfect'],
['<s>I have seen her yesterday.</s>','I <u>saw</u> her yesterday.','Belirli geçmiş zaman: Simple Past'],
['<s>I\'ll call you when I will arrive.</s>','... when I <u>arrive</u>.','Zaman bağlacından sonra will gelmez'],
['<s>I live here since 2015.</s>','I <u>have lived</u> here since 2015.','since: Present Perfect'],
['<s>No sooner had we left when ...</s>','No sooner had we left <u>than</u> ...','No sooner → than'],
['<s>It is the first time I see this.</s>','It is the first time I <u>have seen</u> this.','It is the first time + Present Perfect'],
['<s>The city destroyed by an earthquake.</s>','The city <u>was destroyed</u> ...','Şehir eylemi yapmıyor: edilgen']])}
<p class="end">Şimdi testi çözebilirsin. Önce soruları bu sırayla çöz, sonra yanlışlarının açıklamalarını bu kağıttaki ilgili bölümle karşılaştır.</p>
`;

const html=`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><style>
*{box-sizing:border-box}
body{margin:0;font:9.8pt/1.45 Inter,sans-serif;color:#111}
.top{display:grid;grid-template-columns:auto 1fr;border:2px solid #c8102e;margin-bottom:10px}
.top .tag{background:#c8102e;color:#fff;padding:8px 14px;font:800 22pt/1 'Inter Display',Inter,sans-serif;display:flex;align-items:center}
.top .t{padding:7px 14px}.top h1{margin:0;font:800 15pt/1.1 'Inter Display',Inter,sans-serif}.top .t p{margin:2px 0 0;color:#444}
.lead{font-size:10.3pt;margin:0 0 6px}
h2{display:flex;align-items:center;gap:8px;font:800 13pt/1.2 'Inter Display',Inter,sans-serif;margin:16px 0 6px;padding-bottom:3px;border-bottom:2px solid #c8102e;break-after:avoid}
h2 span{background:#c8102e;color:#fff;border-radius:4px;min-width:22px;height:22px;display:inline-grid;place-items:center;font-size:10pt}
p{margin:4px 0}.small{font-size:8.8pt;color:#333}
.f{display:inline-block;background:#111;color:#fff;font:600 9.4pt 'JetBrains Mono',monospace;padding:3px 10px;border-radius:4px;margin:2px 0 6px}
table{width:100%;border-collapse:collapse;margin:4px 0 8px;font-size:9pt;break-inside:avoid}
th{background:#f1f1f1;text-align:left;padding:4px 6px;border:1px solid #bbb;font-weight:700}
td{padding:4px 6px;border:1px solid #ccc;vertical-align:top}
u{text-decoration:none;font-weight:700;color:#c8102e}
s{color:#888}
.ex{margin:4px 0 8px;padding-left:16px}.ex li{margin:2px 0}.ex em{color:#666;font-size:8.6pt;margin-left:8px}
.sig{display:flex;flex-wrap:wrap;gap:4px;margin:2px 0 8px}.sig span{border:1px solid #c8102e;color:#c8102e;border-radius:99px;padding:0 8px;font-size:8.4pt;font-weight:600}
.box{border:1px solid #999;border-radius:6px;padding:6px 10px;margin:8px 0;break-inside:avoid}
.bt{font-weight:800;margin-bottom:2px}
.warn{background:#fdecee;border-left:4px solid #c8102e;padding:5px 9px;margin:6px 0;font-size:9pt;break-inside:avoid}
.tip{background:#eef3ff;border-left:4px solid #2438c9;padding:5px 9px;margin:6px 0;font-size:9pt;break-inside:avoid}
.tip b{color:#2438c9}.warn b{color:#c8102e}
.tl{display:flex;align-items:center;gap:8px;font:600 8.8pt Inter;margin:4px 0 6px;color:#333}
.tl .bar{color:#c8102e}.tl .pt{background:#111;color:#fff;border-radius:3px;padding:1px 6px}
.steps{padding-left:18px}.steps li{margin:3px 0}
.end{margin-top:14px;font-weight:600;border-top:1px solid #bbb;padding-top:8px}
</style></head><body>${body}</body></html>`;

(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.setContent(html,{waitUntil:'load'});
await p.pdf({path:path.join(__dirname,'tense-konu-anlatimi.pdf'),format:'A4',printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',
footerTemplate:'<div style="width:100%;font:8px Inter,sans-serif;color:#666;text-align:center">Tenses · Konu anlatımı — <span class="pageNumber"></span> / <span class="totalPages"></span></div>',margin:{top:'14mm',bottom:'16mm',left:'14mm',right:'14mm'}});
await b.close();})();
