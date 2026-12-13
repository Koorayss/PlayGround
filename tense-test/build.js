// Builds tense-testi.pdf: node build.js
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');

// [soru, [A,B,C,D,E], cevap, açıklama]
const S1=[
["By the time the rescue team ---- the village, most of the residents ---- to safer areas.",["reached / had already been evacuated","reaches / have already been evacuated","had reached / were already evacuating","was reaching / are already evacuated","will reach / had already evacuated"],"A","Geçmişteki bir andan (reached) önce tamamlanmış ve edilgen bir eylem: Past Perfect Passive."],
["Ever since the internet ---- widely available, the way people access information ---- dramatically.",["has become / changed","became / has changed","had become / changes","becomes / had changed","was becoming / will change"],"B","since + Simple Past, ana cümle Present Perfect."],
["Scientists ---- the effects of climate change on coral reefs for decades, but only recently ---- they begun to understand the full extent of the damage.",["studied / did","are studying / were","have been studying / have","had studied / had","study / are"],"C","for decades + hâlâ süren: Present Perfect Continuous. \"Only recently\" başta olunca devrik yapı: have they begun."],
["The ancient city, which ---- by an earthquake in the 4th century, ---- by archaeologists in 1952.",["has been destroyed / is discovered","is destroyed / had been discovered","was destroying / discovered","had been destroyed / was rediscovered","destroyed / has been discovered"],"D","Önce yıkılma (Past Perfect Passive), sonra 1952'de keşif (Simple Past Passive)."],
["I ---- to call you last night, but my phone ---- out of battery.",["am going / runs","will go / has run","went / was running","have gone / ran","was going / had run"],"E","Geçmişte gerçekleşmeyen niyet: was going to. Şarj ondan önce bitmişti: Past Perfect."],
["This time next year, she ---- her degree and ---- in a law firm.",["completes / works","will have completed / will be working","has completed / is working","completed / worked","had completed / would work"],"B","Gelecekteki andan önce bitmiş olacak: Future Perfect. O anda sürüyor olacak: Future Continuous."],
["Hardly ---- the meeting started when the fire alarm went off.",["did","has","had","was","does"],"C","Hardly ... when kalıbı: Hardly + had + özne + V3 (devrik Past Perfect)."],
["The company's profits ---- steadily since the new manager ---- over two years ago.",["rose / has taken","are rising / takes","had risen / was taking","have been rising / took","will rise / had taken"],"D","since öncesi Present Perfect Continuous, since sonrası Simple Past (ago)."],
["When I ---- him at the airport, he ---- for over twenty hours and looked exhausted.",["meet / has travelled","was meeting / travelled","have met / was travelling","had met / travels","met / had been travelling"],"E","Geçmişteki bir ana kadar süren eylem: Past Perfect Continuous."],
["Unless the government ---- urgent measures, unemployment ---- even higher next year.",["takes / will rise","will take / rises","has taken / rose","had taken / has risen","is taking / had risen"],"A","Type 1 conditional: Unless + Simple Present, will + V1."],
["No sooner ---- the house than it began to pour with rain.",["we had left","had we left","we left","have we left","were we leaving"],"B","No sooner ... than: devrik Past Perfect (had + özne + V3)."],
["By the end of this month, the engineers ---- on the bridge for exactly three years.",["work","worked","have worked","will have been working","had been working"],"D","By + gelecek an + süre (for): Future Perfect Continuous."],
["Throughout history, humans ---- to explain natural phenomena through myths, long before modern science ----.",["tried / has emerged","have tried / emerged","try / had emerged","had tried / emerges","were trying / would emerge"],"B","Throughout history (bugüne kadar): Present Perfect. Bilimin ortaya çıkışı geçmişte: Simple Past."],
["She ---- in three different countries before she finally ---- in Istanbul in 2015.",["lived / settles","has lived / settled","had lived / settled","was living / has settled","lives / will settle"],"C","2015'ten önceki deneyim: Past Perfect; 2015: Simple Past."],
["The patient ---- his medication regularly for the past month, so his condition ---- considerably.",["takes / improved","took / improves","is taking / had improved","had taken / will improve","has been taking / has improved"],"E","for the past month: Present Perfect Continuous; şu anki sonuç: Present Perfect."],
["While the researchers ---- the data, they ---- a serious error in the calculations.",["were analysing / discovered","analysed / were discovering","have analysed / discover","analyse / had discovered","had analysed / are discovering"],"A","While + süren eylem (Past Continuous), araya giren olay (Simple Past)."],
["It is the first time I ---- such a moving performance.",["see","saw","have ever seen","had seen","am seeing"],"C","It is the first time + Present Perfect."],
["It was the first time she ---- abroad, so she was a bit nervous.",["has travelled","had travelled","travels","is travelling","will travel"],"B","It was the first time + Past Perfect."],
["Look at those dark clouds! I'm sure it ---- any minute now.",["rains","rained","has rained","is going to rain","had rained"],"D","Görünen kanıta dayalı tahmin: be going to."],
["The new airport ---- by the time the Olympic Games begin.",["is completing","has been completed","was completed","had been completed","will have been completed"],"E","by the time + Simple Present (gelecek): Future Perfect Passive."],
["Since its foundation in 1923, the Republic of Turkey ---- significant social and economic transformations.",["undergoes","underwent","has undergone","had undergone","is undergoing"],"C","since + geçmiş tarih, etkisi bugüne kadar: Present Perfect."],
["He told me that he ---- the novel twice and ---- to read it again.",["has read / plans","reads / planned","read / has planned","had read / was planning","was reading / will plan"],"D","Reported speech: zaman bir derece geriye kayar (have read → had read, am planning → was planning)."],
["Every time I ---- that song, I remember my childhood.",["hear","will hear","heard","had heard","am hearing"],"A","Tekrarlanan genel durum, ana cümle Simple Present: hear."],
["The museum ---- closed for renovation since last October, and it ---- until next spring.",["was / reopened","is / had reopened","had been / reopens","has been / won't reopen","will be / hasn't reopened"],"D","since: Present Perfect; until next spring: gelecek (won't)."],
["Our flight ---- at 6:45 tomorrow morning, so we ---- a taxi at 4.",["left / took","has left / have taken","leaves / are taking","had left / had taken","was leaving / were taking"],"C","Tarifeli gelecek: Simple Present; ayarlanmış plan: Present Continuous."],
["Before mobile phones ---- common, people ---- on landlines and public phone boxes.",["have become / relied","become / had relied","were becoming / have relied","had become / rely","became / used to rely"],"E","Geçmişteki durum: Simple Past; artık olmayan geçmiş alışkanlık: used to."],
["I ---- this report since nine o'clock this morning, and I still ---- it.",["have been writing / haven't finished","wrote / didn't finish","am writing / don't finish","had written / hadn't finished","write / won't finish"],"A","since + hâlâ süren eylem: Present Perfect Continuous; still + olumsuz Present Perfect."],
["When the police arrived, the burglars ----, but they ---- fingerprints everywhere.",["escaped / leave","have escaped / had left","had already escaped / had left","were escaping / have left","escape / were leaving"],"C","Polis gelmeden önce tamamlanan iki eylem: Past Perfect."],
["By the time you read this letter, I ---- the country.",["leave","will have left","left","have left","had left"],"B","By the time + Simple Present (gelecek): Future Perfect."],
["The professor ---- at this university for 30 years when he ---- last year.",["has taught / retires","taught / has retired","is teaching / had retired","was teaching / will retire","had been teaching / retired"],"E","Geçmişteki bir ana (retired) kadar süren eylem: Past Perfect Continuous."],
];
const S2=[
[["Ayşe","You look exhausted. What's wrong?"],["Mert","----"],["Ayşe","No wonder you're tired. You should get some rest."],["I'll go to the gym tomorrow.","I had a lovely holiday last month.","I've been preparing for my exams all week.","I'm going to visit my grandparents next weekend.","I never stay up late on weekdays."],"C","Şu anki yorgunluğun sebebi, bir süredir devam eden eylem: Present Perfect Continuous."],
[["Customer","Excuse me, is the 10:30 train to Ankara on time?"],["Officer","----"],["Customer","Oh no! I'll have to take the next one, then."],["Yes, it always leaves exactly on time.","It will arrive in Ankara at noon.","Trains usually run on time here.","I'm afraid it has just left.","You can buy your ticket at that machine."],"D","Müşterinin \"bir sonrakine binmem gerek\" cevabı trenin az önce kalktığını gösterir: has just left."],
[["Can","Have you finished reading the book I lent you?"],["Elif","----"],["Can","Take your time; I'm in no hurry."],["Not yet. I've only read half of it so far.","Yes, I returned it to you yesterday.","I had read it before you lent it to me.","I'll have finished it by last week.","I never read novels."],"A","Not yet + so far: henüz bitmemiş, Present Perfect."],
[["Teacher","Why didn't you hand in your homework yesterday?"],["Student","----"],["Teacher","All right, but make sure you bring it tomorrow."],["I'll do it next week.","I do my homework every day.","I have never liked homework.","I've been doing it since this morning.","I had done it, but I left it at home by mistake."],"E","Dünden önce yapılmıştı ama getirilmedi: Past Perfect."],
[["Selin","What will you be doing at 8 o'clock tonight?"],["Burak","----"],["Selin","Then I'll call you after the match."],["I watched the match yesterday.","I'll be watching the football match with my friends.","I had already watched it before you called.","I've been watching matches all day.","I usually watch matches on Sundays."],"B","Future Continuous soruya Future Continuous cevap: I'll be watching."],
];
const S3=[
["I started working here five years ago.",["I will have worked here for five years.","I had worked here for five years.","I haven't worked here for five years.","I have been working here for five years.","I was working here five years ago."],"D","Beş yıl önce başladı (ve sürüyor) = beş yıldır çalışıyorum: Present Perfect Continuous."],
["The last time I saw Elif was in 2019.",["I haven't seen Elif since 2019.","I have seen Elif since 2019.","I saw Elif for 2019.","I didn't see Elif until 2019.","I had seen Elif since 2019."],"A","The last time ... was = ... since: haven't seen since 2019."],
["It's three years since they moved to Izmir.",["They moved to Izmir for three years.","They are moving to Izmir in three years.","They have lived in Izmir for three years.","They had lived in Izmir three years before.","They will have moved to Izmir in three years."],"C","It's ... since = Present Perfect + for: have lived for three years."],
["I have never eaten such a delicious meal.",["I never eat delicious meals.","I had eaten a more delicious meal before.","This meal is less delicious than the others I have eaten.","I will never eat such a delicious meal again.","It's the most delicious meal I have ever eaten."],"E","never ... such = the most ... ever."],
["As soon as she finished the exam, she left the room.",["She had left the room before she finished the exam.","No sooner had she finished the exam than she left the room.","She was leaving the room while she was finishing the exam.","She has finished the exam, but she hasn't left the room yet.","She will leave the room as soon as she finishes the exam."],"B","As soon as = No sooner had ... than (devrik Past Perfect)."],
];
const P1="Penicillin, one of the most important discoveries in medicine, (41) ---- by accident. In 1928, Alexander Fleming (42) ---- on a study of bacteria when he noticed that a mould (43) ---- on one of his culture plates while he was away on holiday. Around the mould, the bacteria (44) ----. Since then, antibiotics (45) ---- millions of lives worldwide.";
const P2="For centuries, people (46) ---- that the Earth was the centre of the universe. However, in the 16th century, Copernicus (47) ---- a theory which placed the Sun at the centre. At first, his ideas (48) ---- by the Church, but over time they gained acceptance. Today, scientists (49) ---- that our solar system is just one of billions in the universe, and in the coming decades, new telescopes (50) ---- us to learn even more about distant galaxies.";
const S4=[
[["is made","has made","was made","had made","will be made"],"C","1928'de olmuş, edilgen: Simple Past Passive."],
[["was working","works","has worked","will work","has been working"],"A","when ile kesilen, süren geçmiş eylem: Past Continuous."],
[["grows","has grown","will grow","had grown","is growing"],"D","Fark etmeden (noticed) önce tamamlanmış: Past Perfect."],
[["have been destroyed","are destroyed","will be destroyed","destroy","had been destroyed"],"E","Fark edilmeden önce yok edilmişti, edilgen: Past Perfect Passive."],
[["save","have saved","saved","had saved","were saving"],"B","Since then (o zamandan beri): Present Perfect."],
[["believe","have believed","will believe","believed","are believing"],"D","Geçmişte artık sürmeyen inanç: Simple Past."],
[["proposed","proposes","has proposed","will propose","had been proposing"],"A","16. yüzyıl, tamamlanmış olay: Simple Past."],
[["rejected","have been rejected","are rejected","will be rejected","were rejected"],"E","Fikirler reddedildi (edilgen), geçmiş: Simple Past Passive."],
[["knew","had known","know","were knowing","will have known"],"C","Today + genel gerçek: Simple Present."],
[["allowed","will allow","had allowed","have allowed","were allowing"],"B","in the coming decades: gelecek, will."],
];

const L="ABCDE";
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const blank=s=>esc(s).replace(/----/g,'<span class="bl">----</span>');
const opts=o=>`<ol class="op">${o.map((x,i)=>`<li><b>${L[i]})</b> ${blank(x)}</li>`).join('')}</ol>`;
let n=0;const key=[];
const q=(body,o,a,e)=>{n++;key.push([n,a,e]);return `<div class="q"><span class="no">${n}.</span><div>${body}${opts(o)}</div></div>`};
const sec=(t,ins)=>`<div class="sec"><h3>${t}</h3><p>${ins}</p></div>`;

let qs='';
qs+=sec('Bölüm 1 · Cümle tamamlama','1 – 30. sorularda, cümlede boş bırakılan yerlere uygun düşen ifadeyi bulunuz.');
S1.forEach(([t,o,a,e])=>qs+=q(`<p>${blank(t)}</p>`,o,a,e));
qs+=sec('Bölüm 2 · Diyalog tamamlama','31 – 35. sorularda, karşılıklı konuşmanın boş bırakılan kısmını tamamlayan ifadeyi bulunuz.');
S2.forEach(([a1,a2,a3,o,a,e])=>qs+=q(`<div class="dlg">${[a1,a2,a3].map(([w,s])=>`<div><i>${w}:</i> ${blank(s)}</div>`).join('')}</div>`,o,a,e));
qs+=sec('Bölüm 3 · Anlamca en yakın cümle','36 – 40. sorularda, verilen cümleye anlamca en yakın cümleyi bulunuz.');
S3.forEach(([t,o,a,e])=>qs+=q(`<p class="given">${esc(t)}</p>`,o,a,e));
qs+=sec('Bölüm 4 · Paragraf tamamlama','41 – 50. sorularda, aşağıdaki parçalarda numaralanmış yerlere uygun düşen ifadeyi bulunuz.');
qs+=`<div class="pas">${blank(P1)}</div>`;
S4.slice(0,5).forEach(([o,a,e])=>qs+=q('',o,a,e));
qs+=`<div class="pas">${blank(P2)}</div>`;
S4.slice(5).forEach(([o,a,e])=>qs+=q('',o,a,e));

const cnt={};key.forEach(k=>cnt[k[1]]=(cnt[k[1]]||0)+1);console.log('dağılım',cnt,'toplam',n);

const html=`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><style>
@page{size:A4;margin:14mm 12mm 16mm}
*{box-sizing:border-box}
body{margin:0;font:9.4pt/1.38 Inter,sans-serif;color:#111}
.top{display:grid;grid-template-columns:auto 1fr auto;align-items:stretch;border:2px solid #c8102e;margin-bottom:10px}
.top .tag{background:#c8102e;color:#fff;padding:8px 14px;font:800 22pt/1 'Inter Display',Inter,sans-serif;display:flex;align-items:center}
.top .t{padding:7px 14px}.top h1{margin:0;font:800 15pt/1.1 'Inter Display',Inter,sans-serif}
.top .t p{margin:2px 0 0;color:#444}
.top .f{border-left:2px solid #c8102e;padding:6px 12px;font-size:8.5pt;color:#444;display:grid;gap:4px;min-width:170px}
.top .f span{border-bottom:1px solid #999;padding-bottom:1px}
.cols{column-count:2;column-gap:9mm;column-rule:1px solid #bbb}
.sec{break-inside:avoid;background:#f1f1f1;border-left:4px solid #c8102e;padding:5px 8px;margin:0 0 9px}
.sec h3{margin:0;font:700 10pt/1.2 Inter,sans-serif;color:#c8102e}.sec p{margin:2px 0 0;font-size:8.6pt;font-style:italic}
.q{display:grid;grid-template-columns:22px 1fr;break-inside:avoid;margin-bottom:9px}
.no{font-weight:800}
.q p{margin:0 0 4px}
.bl{letter-spacing:1px;font-weight:600}
.op{list-style:none;margin:0;padding:0}.op li{padding-left:18px;text-indent:-18px}.op b{display:inline-block;width:18px;text-indent:0}
.dlg{margin-bottom:4px}.dlg i{font-weight:600;font-style:normal}
.given{font-weight:600;font-style:italic}
.pas{break-inside:avoid;border:1px solid #888;padding:7px 9px;margin:0 0 10px;text-align:justify;line-height:1.55}
.key{break-before:page}
.key h2{font:800 15pt 'Inter Display',Inter,sans-serif;margin:0 0 8px;color:#c8102e}
.grid{display:grid;grid-template-columns:repeat(10,1fr);border-top:1px solid #333;border-left:1px solid #333;margin-bottom:14px}
.grid div{border-right:1px solid #333;border-bottom:1px solid #333;padding:3px 0;text-align:center;font-size:9pt}
.grid b{display:block;font-size:7.5pt;color:#666;font-weight:600}
.sol{column-count:2;column-gap:8mm;font-size:8pt;line-height:1.35}
.sol div{break-inside:avoid;margin-bottom:3px}.sol b{color:#c8102e}
</style></head><body>
<div class="top"><div class="tag">TEST</div><div class="t"><h1>Tenses · Zamanlar</h1><p>Konu tarama testi · 50 soru · Önerilen süre: 60 dakika</p></div>
<div class="f"><span>Ad Soyad:</span><span>Tarih:</span><span>Doğru: &nbsp;&nbsp;&nbsp;&nbsp; Yanlış: &nbsp;&nbsp;&nbsp;&nbsp; Net:</span></div></div>
<div class="cols">${qs}</div>
<div class="key"><h2>Cevap anahtarı</h2>
<div class="grid">${key.map(([i,a])=>`<div><b>${i}</b>${a}</div>`).join('')}</div>
<h2>Kısa çözümler</h2><div class="sol">${key.map(([i,a,e])=>`<div><b>${i}. ${a}</b> ${esc(e)}</div>`).join('')}</div></div>
</body></html>`;
fs.writeFileSync(path.join(__dirname,'tense-testi.html'),html);
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.setContent(html,{waitUntil:'load'});
await p.pdf({path:path.join(__dirname,'tense-testi.pdf'),format:'A4',printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',
footerTemplate:'<div style="width:100%;font:8px Inter,sans-serif;color:#666;text-align:center">Tenses · Konu tarama testi — <span class="pageNumber"></span> / <span class="totalPages"></span></div>',margin:{top:'14mm',bottom:'16mm',left:'12mm',right:'12mm'}});
await b.close();})();
