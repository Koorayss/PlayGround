// Builds "ingilizce-kitapcik.pdf": giriş → üniteler (konu anlatımı + alıştırma) → testler → cevap anahtarı.
// Run: node kitapcik.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const U = [
{
 h: 'Selamlaşma ve tanışma',
 giris: 'İngilizce konuşmaların çoğu kısa bir selamla başlar. Bu ünitede selam vermeyi, kendini tanıtmayı ve karşındakine nasıl olduğunu sormayı öğreneceksin. Bu cümleler her gün işine yarar.',
 hedef: ['Günün saatine göre selam vermek', 'Adını ve nereli olduğunu söylemek', '“Nasılsın?” diye sormak ve cevap vermek'],
 konu: [
  { b: 'Selamlar', t: [
   ['Hello / Hi', 'helou / hay', 'Merhaba'],
   ['Good morning', 'gud morning', 'Günaydın'],
   ['Good afternoon', 'gud aftırnun', 'İyi günler (öğleden sonra)'],
   ['Good evening', 'gud ivning', 'İyi akşamlar'],
   ['Good night', 'gud nayt', 'İyi geceler (vedalaşırken)'],
   ['Goodbye / Bye', 'gudbay / bay', 'Hoşça kal'],
   ['See you!', 'si yu', 'Görüşürüz!']]},
  { b: 'Tanışma kalıpları', t: [
   ['My name is Hasan.', 'may neym iz hasan', 'Benim adım Hasan.'],
   ["What's your name?", 'vats yor neym', 'Adın ne?'],
   ['Nice to meet you.', 'nays tu mit yu', 'Tanıştığıma memnun oldum.'],
   ['Nice to meet you, too.', 'nays tu mit yu tu', 'Ben de memnun oldum.'],
   ['How are you?', 'hau ar yu', 'Nasılsın?'],
   ["I'm fine, thank you. And you?", 'aym fayn, tenk yu. end yu', 'İyiyim, teşekkürler. Ya sen?'],
   ['Where are you from?', 'veır ar yu from', 'Nerelisin?'],
   ["I'm from Turkey.", 'aym from törki', "Türkiye'denim."]]}
 ],
 not: '“I am” konuşmada kısalır: <b>I’m</b> (aym). “What is” de <b>What’s</b> (vats) olur. İngilizler kısaltmalı konuşur, sen de öyle konuş.',
 diy: [['A', 'Good morning! My name is John.', 'Günaydın! Benim adım John.'], ['B', "Good morning, John. I'm Hasan. Nice to meet you.", 'Günaydın John. Ben Hasan. Tanıştığıma memnun oldum.'], ['A', 'Nice to meet you, too. Where are you from?', 'Ben de memnun oldum. Nerelisin?'], ['B', "I'm from Turkey.", "Türkiye'denim."]],
 bos: [['Good ___ ! (sabah)', 'morning'], ['My ___ is Hasan.', 'name'], ['Nice to ___ you.', 'meet'], ["I'm ___ Turkey.", 'from'], ['How ___ you?', 'are']],
 es: [['Good night', 'İyi geceler'], ['Goodbye', 'Hoşça kal'], ['How are you?', 'Nasılsın?'], ['Nice to meet you.', 'Tanıştığıma memnun oldum.'], ['Where are you from?', 'Nerelisin?']],
 cev: [['Benim adım Mehmet.', 'My name is Mehmet.'], ['Nasılsın?', 'How are you?'], ["Türkiye'denim.", "I'm from Turkey."], ['İyiyim, teşekkürler.', "I'm fine, thank you."]],
 konus: 'Aynanın karşısına geç. Önce selam ver, sonra adını, nereli olduğunu ve nasıl olduğunu söyle. Bunu 3 kez, her seferinde biraz daha akıcı söylemeye çalış.',
 test: [
  ['“Günaydın” İngilizcede nasıl söylenir?', ['Good night', 'Good morning', 'Goodbye'], 1],
  ['“What’s your name?” sorusuna hangisi uygun cevaptır?', ["I'm fine.", 'My name is Ali.', "I'm from Turkey."], 1],
  ['Gece vedalaşırken ne dersin?', ['Good night', 'Good morning', 'Hello'], 0],
  ['“___ are you?” — “I’m fine, thanks.”', ['What', 'Where', 'How'], 2],
  ['“Nice to meet you.” cümlesine hangisiyle karşılık verilir?', ['Nice to meet you, too.', 'Good morning.', "I'm sixty."], 0],
  ['“I am” kısaltılınca nasıl yazılır?', ["I'm", "Im'", "I's"], 0]]
},
{
 h: 'Kendini ve aileni anlatma',
 giris: 'Yeni biriyle tanışınca hemen yaşın, işin ve ailen sorulur. Bu ünitede İngilizcenin en önemli fiili olan “to be” (olmak) fiilini ve “have” (sahip olmak) fiilini öğreneceksin.',
 hedef: ['am / is / are kullanmak', 'Yaşını ve işini söylemek', 'Aileni tanıtmak (have / has)'],
 konu: [
  { b: '“to be”: am / is / are', t: [
   ['I am (I’m)', 'ay em (aym)', 'Ben …im'],
   ['You are (You’re)', 'yu ar (yor)', 'Sen …sin / Siz …siniz'],
   ['He is / She is / It is', 'hi iz / şi iz / it iz', 'O …dir (erkek / kadın / eşya)'],
   ['We are (We’re)', 'vi ar (viır)', 'Biz …iz'],
   ['They are (They’re)', 'dey ar (deyır)', 'Onlar …dir'],
   ['I am not tired.', 'ay em not tayırd', 'Yorgun değilim. (olumsuz: not)'],
   ['Are you retired?', 'ar yu ritayırd', 'Emekli misin? (soru: başa al)']]},
  { b: 'have / has: sahip olmak', t: [
   ['I have two children.', 'ay hev tu çildrın', 'İki çocuğum var.'],
   ['We have a small house.', 'vi hev e smol haus', 'Küçük bir evimiz var.'],
   ['My son has a car.', 'may san hez e kar', 'Oğlumun arabası var. (he / she → has)']]},
  { b: 'Aile ve kişisel bilgiler', t: [
   ['wife / husband', 'vayf / hazbınd', 'eş (kadın) / eş (erkek)'],
   ['son / daughter', 'san / dotır', 'oğul / kız evlat'],
   ['children', 'çildrın', 'çocuklar'],
   ['grandson / granddaughter', 'grendsan / grenddotır', 'erkek torun / kız torun'],
   ['brother / sister', 'bradır / sistır', 'erkek kardeş / kız kardeş'],
   ['I am sixty years old.', 'ay em siksti yiırs old', 'Altmış yaşındayım.'],
   ['I am retired.', 'ay em ritayırd', 'Emekliyim.'],
   ['I live in Bursa.', 'ay liv in bursa', "Bursa'da yaşıyorum."]]}
 ],
 not: 'Türkçede “Ben yorgunum” derken ayrı bir fiil yoktur, ama İngilizcede <b>am / is / are</b> asla atlanmaz: “I tired” yanlış, <b>“I am tired”</b> doğru.',
 diy: [['A', 'Are you married?', 'Evli misiniz?'], ['B', 'Yes, I am. I have a wife and two children.', 'Evet. Bir eşim ve iki çocuğum var.'], ['A', 'What do your children do?', 'Çocuklarınız ne iş yapıyor?'], ['B', 'My son is a doctor and my daughter is a teacher.', 'Oğlum doktor, kızım öğretmen.']],
 bos: [['I ___ retired.', 'am'], ['She ___ my wife.', 'is'], ['They ___ my children.', 'are'], ['My son ___ a car.', 'has'], ['We ___ two grandchildren.', 'have']],
 es: [['wife', 'eş (kadın)'], ['son', 'oğul'], ['daughter', 'kız evlat'], ['brother', 'erkek kardeş'], ['grandson', 'erkek torun']],
 cev: [['Ben emekliyim.', 'I am retired.'], ['İki çocuğum var.', 'I have two children.'], ['Kızım öğretmen.', 'My daughter is a teacher.'], ['Altmış yaşındayım.', 'I am sixty years old.']],
 konus: 'Kendini 6 cümleyle anlat: adın, yaşın, nerede yaşadığın, işin ya da emekli olduğun, kaç çocuğun olduğu ve çocuklarının ne iş yaptığı.',
 test: [
  ['He ___ my brother.', ['am', 'is', 'are'], 1],
  ['We ___ at home.', ['is', 'am', 'are'], 2],
  ['She ___ two children.', ['have', 'has', 'is'], 1],
  ['“Kızım” İngilizcede nasıl söylenir?', ['my son', 'my daughter', 'my wife'], 1],
  ['“I am not tired.” ne demektir?', ['Yorgunum.', 'Yorgun değilim.', 'Yorgun musun?'], 1],
  ['“___ you retired?” — “Yes, I am.”', ['Is', 'Are', 'Do'], 1]]
},
{
 h: 'Anlamadığında kurtaran cümleler',
 giris: 'Yeni başlayan biri için en büyük korku, karşısındakini anlamamaktır. Bu ünite bu korkuyu ortadan kaldırır. Burada öğreneceğin cümlelerle hiçbir konuşmada kaybolmazsın. Bu ünitede ayrıca “can” (yapabilmek) kelimesini de öğreneceksin.',
 hedef: ['Anlamadığını kibarca söylemek', 'Tekrar ve yavaş konuşma istemek', '“can” ile rica etmek ve izin istemek'],
 konu: [
  { b: 'Kurtarıcı cümleler', t: [
   ["Sorry, I don't understand.", 'sori, ay dont andırstend', 'Pardon, anlamıyorum.'],
   ['Can you speak slowly, please?', 'ken yu spik slouli, pliz', 'Yavaş konuşabilir misiniz lütfen?'],
   ['Can you repeat that, please?', 'ken yu ripit det, pliz', 'Tekrar eder misiniz lütfen?'],
   ['What does this mean?', 'vat daz dis min', 'Bu ne demek?'],
   ['How do you say “ekmek” in English?', 'hau du yu sey … in inglişh', 'İngilizcede “ekmek” nasıl denir?'],
   ['Can you write it, please?', 'ken yu rayt it, pliz', 'Yazabilir misiniz lütfen?'],
   ['My English is not very good.', 'may inglişh iz not veri gud', 'İngilizcem çok iyi değil.']]},
  { b: 'Nezaket kelimeleri', t: [
   ['please', 'pliz', 'lütfen'],
   ['thank you / thanks', 'tenk yu / tenks', 'teşekkür ederim / teşekkürler'],
   ["you're welcome", 'yor velkım', 'rica ederim'],
   ['Excuse me.', 'ikskyuz mi', 'Affedersiniz. (dikkat çekmek için)'],
   ['Sorry.', 'sori', 'Özür dilerim. / Pardon.']]},
  { b: '“can”: yapabilmek', t: [
   ['I can swim.', 'ay ken svim', 'Yüzebilirim.'],
   ["I can't drive.", 'ay kent drayv', 'Araba süremem.'],
   ['Can you help me?', 'ken yu help mi', 'Bana yardım edebilir misiniz? (rica)'],
   ['Can I sit here?', 'ken ay sit hiır', 'Buraya oturabilir miyim? (izin)']]}
 ],
 not: '“can”dan sonra fiil yalın kalır, hiçbir ek almaz: <b>He can swim</b> (“He can swims” yanlıştır). Yabancılar kibarlığa çok önem verir; cümlenin sonuna <b>please</b> eklemek her şeyi kolaylaştırır.',
 diy: [['A', 'The bus leaves from platform seven at nine fifteen.', 'Otobüs dokuz on beşte yedinci perondan kalkıyor.'], ['B', 'Sorry, I don’t understand. Can you speak slowly, please?', 'Pardon, anlamıyorum. Yavaş konuşabilir misiniz lütfen?'], ['A', 'Of course. Platform seven. Nine fifteen.', 'Tabii. Yedinci peron. Dokuz on beş.'], ['B', 'Thank you very much!', 'Çok teşekkür ederim!']],
 bos: [['Can you speak ___, please? (yavaş)', 'slowly'], ["Sorry, I don't ___.", 'understand'], ['Can you ___ that, please? (tekrar)', 'repeat'], ['What does this ___?', 'mean'], ['___ I sit here?', 'Can']],
 es: [['Excuse me.', 'Affedersiniz.'], ['Thank you.', 'Teşekkür ederim.'], ["You're welcome.", 'Rica ederim.'], ["I can't.", 'Yapamam.'], ['please', 'lütfen']],
 cev: [['Anlamıyorum.', "I don't understand."], ['Tekrar eder misiniz lütfen?', 'Can you repeat that, please?'], ['Yüzebilirim.', 'I can swim.'], ['Bana yardım edebilir misiniz?', 'Can you help me?']],
 konus: 'Bu ünitenin ilk 7 cümlesini bir kâğıda yaz ve cüzdanında taşı. Bir hafta boyunca her gün yüksek sesle oku. Bir aile üyesine hızlı hızlı İngilizce konuşmasını söyle, sen de bu cümlelerle karşılık ver.',
 test: [
  ['Karşındakini anlamadın. Ne dersin?', ["Sorry, I don't understand.", 'Good night.', "I'm fine."], 0],
  ['Can you ___ slowly?', ['speak', 'speaks', 'speaking'], 0],
  ['Birinin dikkatini çekmek için ne dersin?', ['Excuse me.', "You're welcome.", 'Goodbye.'], 0],
  ['“Thank you.” diyen birine ne cevap verirsin?', ['Please.', "You're welcome.", 'Sorry.'], 1],
  ['“Can I sit here?” ne demektir?', ['Buraya oturabilir miyim?', 'Burada oturuyorum.', 'Oturabilir misin?'], 0],
  ['“Yazamıyorum.” İngilizcede nasıl söylenir?', ['I can write.', "I can't write.", 'Can I write?'], 1]]
},
{
 h: 'Sayılar, saat ve günler',
 giris: 'Fiyat sormak, saat öğrenmek ya da randevu almak için sayılar ve günler gerekir. Bu ünitede 0’dan 1000’e kadar sayıları, saati ve haftanın günlerini öğreneceksin.',
 hedef: ['Sayıları söylemek ve anlamak', 'Saati sormak ve söylemek', 'Günleri ve “dün, bugün, yarın”ı kullanmak'],
 konu: [
  { b: 'Sayılar', t: [
   ['0 zero · 1 one · 2 two · 3 three', 'ziro · van · tu · tri', ''],
   ['4 four · 5 five · 6 six · 7 seven', 'for · fayv · siks · sevın', ''],
   ['8 eight · 9 nine · 10 ten', 'eyt · nayn · ten', ''],
   ['11 eleven · 12 twelve', 'ilevın · tvelv', ''],
   ['13 thirteen · 15 fifteen · 18 eighteen', 'törtiin · fiftiin · eytiin', '-teen: on üç–on dokuz'],
   ['20 twenty · 30 thirty · 40 forty · 50 fifty', 'tventi · törti · forti · fifti', '-ty: onlar'],
   ['25 twenty-five · 99 ninety-nine', 'tventi fayv · naynti nayn', 'onlar + birler'],
   ['100 a hundred · 1000 a thousand', 'e handrıd · e tauzınd', '']]},
  { b: 'Saat', t: [
   ['What time is it?', 'vat taym iz it', 'Saat kaç?'],
   ["It's three o'clock.", 'its tri ıklok', 'Saat üç.'],
   ["It's half past three.", 'its haf past tri', 'Saat üç buçuk.'],
   ["It's quarter past three.", 'its kuortır past tri', 'Saat üçü çeyrek geçiyor.'],
   ["It's quarter to four.", 'its kuortır tu for', "Saat dörde çeyrek var."],
   ['at nine o’clock', 'et nayn ıklok', 'saat dokuzda']]},
  { b: 'Günler ve zaman', t: [
   ['Monday · Tuesday · Wednesday', 'mandey · tyuzdey · venzdey', 'Pazartesi · Salı · Çarşamba'],
   ['Thursday · Friday', 'törzdey · fraydey', 'Perşembe · Cuma'],
   ['Saturday · Sunday', 'setırdey · sandey', 'Cumartesi · Pazar'],
   ['today · tomorrow · yesterday', 'tudey · tumorou · yestırdey', 'bugün · yarın · dün'],
   ['on Monday', 'on mandey', 'pazartesi günü'],
   ['in the morning / evening', 'in dı morning / ivning', 'sabah / akşam']]}
 ],
 not: '<b>thirteen</b> (13) ile <b>thirty</b> (30) çok karışır. -teen’de vurgu sondadır (tör-TİİN), -ty’de baştadır (TÖR-ti). Fiyat duyduğunda emin değilsen sor: “Thirteen or thirty?”',
 diy: [['A', 'Excuse me, what time is it?', 'Affedersiniz, saat kaç?'], ['B', "It's half past ten.", 'On buçuk.'], ['A', 'Is the museum open on Sunday?', 'Müze pazar günü açık mı?'], ['B', "Yes, from nine o'clock to five o'clock.", 'Evet, dokuzdan beşe kadar.']],
 bos: [['15 = ___', 'fifteen'], ['40 = ___', 'forty'], ['12 = ___', 'twelve'], ['100 = ___', 'a hundred (one hundred)'], ['3:30 = It’s ___ past three.', 'half']],
 es: [['Monday', 'Pazartesi'], ['Wednesday', 'Çarşamba'], ['Friday', 'Cuma'], ['Sunday', 'Pazar'], ['tomorrow', 'yarın']],
 cev: [['Saat kaç?', 'What time is it?'], ['Saat beş.', "It's five o'clock."], ['Pazartesi görüşürüz.', 'See you on Monday.'], ['Bugün cuma.', 'Today is Friday.']],
 konus: 'Gün boyunca saate her baktığında saati İngilizce söyle. Telefon numaranı ve doğum yılını İngilizce oku (1962 → nineteen sixty-two).',
 test: [
  ['“thirteen” kaçtır?', ['30', '13', '3'], 1],
  ['50 İngilizcede nasıl söylenir?', ['fifteen', 'fifty', 'five'], 1],
  ['“half past seven” saat kaçtır?', ['7:30', '6:30', '7:15'], 0],
  ['“Perşembe” İngilizcede nasıl söylenir?', ['Tuesday', 'Thursday', 'Saturday'], 1],
  ['“yesterday” ne demektir?', ['yarın', 'bugün', 'dün'], 2],
  ['I get up ___ seven o’clock.', ['on', 'at', 'in'], 1]]
},
{
 h: 'Günlük hayat: geniş zaman',
 giris: 'Her gün yaptıklarını, alışkanlıklarını ve sevdiklerini anlatmak için geniş zaman kullanılır. Günlük konuşmanın büyük kısmı bu kalıpla kurulur.',
 hedef: ['Günlük rutini anlatmak', 'he / she ile fiile -s eklemek', 'Olumsuz cümle (don’t) ve soru (Do…?) kurmak'],
 konu: [
  { b: 'Kalıp', t: [
   ['I / You / We / They + fiil', '', 'I drink tea. → Çay içerim.'],
   ['He / She / It + fiil + s', '', 'She drinks tea. → O çay içer.'],
   ["I don't + fiil", 'ay dont', "I don't smoke. → Sigara içmem."],
   ["He doesn't + fiil", 'hi dazınt', "He doesn't smoke. → O sigara içmez."],
   ['Do you + fiil?', 'du yu', 'Do you like fish? → Balık sever misin?'],
   ['Does she + fiil?', 'daz şi', 'Does she work? → O çalışıyor mu?']]},
  { b: 'Günlük fiiller', t: [
   ['get up', 'get ap', 'kalkmak'],
   ['have breakfast', 'hev brekfıst', 'kahvaltı yapmak'],
   ['go to the market', 'go tu dı markıt', 'pazara / markete gitmek'],
   ['walk', 'vok', 'yürümek'],
   ['cook', 'kuk', 'yemek pişirmek'],
   ['read the newspaper', 'rid dı nyuzpeypır', 'gazete okumak'],
   ['watch TV', 'voç tivi', 'TV izlemek'],
   ['go to bed', 'go tu bed', 'yatmak']]},
  { b: 'Sıklık', t: [
   ['always', 'olveyz', 'her zaman'],
   ['usually', 'yujuıli', 'genellikle'],
   ['sometimes', 'samtaymz', 'bazen'],
   ['never', 'nevır', 'asla'],
   ['every day / every morning', 'evri dey / evri morning', 'her gün / her sabah']]}
 ],
 not: 'En sık yapılan hata: he / she ile -s’yi unutmak. <b>My wife cooks</b>, <b>my son lives</b>, <b>he works</b>. Ama doesn’t kullanınca -s düşer: <b>He doesn’t work</b>.',
 diy: [['A', 'What do you do every morning?', 'Her sabah ne yaparsın?'], ['B', 'I get up at seven and I walk in the park.', 'Yedide kalkarım ve parkta yürürüm.'], ['A', 'Do you drink coffee?', 'Kahve içer misin?'], ['B', "No, I don't. I always drink tea.", 'Hayır. Her zaman çay içerim.']],
 bos: [['I ___ tea every morning. (drink)', 'drink'], ['My wife ___ dinner. (cook)', 'cooks'], ['He ___ coffee. (not like)', "doesn't like"], ['___ you watch TV?', 'Do'], ['We ___ in the park. (walk)', 'walk']],
 es: [['get up', 'kalkmak'], ['go to bed', 'yatmak'], ['have breakfast', 'kahvaltı yapmak'], ['watch TV', 'TV izlemek'], ['sometimes', 'bazen']],
 cev: [["Her sabah yedide kalkarım.", 'I get up at seven every morning.'], ['Kahve içmem.', "I don't drink coffee."], ['Eşim kitap okur.', 'My wife reads books.'], ['Futbol sever misin?', 'Do you like football?']],
 konus: 'Bir gününü sabahtan akşama 8 cümleyle anlat: “I get up at… I have breakfast… I go to… In the evening I…”. Sonra aynı günü eşin için anlat (she gets up…).',
 test: [
  ['She ___ in İzmir.', ['live', 'lives', 'living'], 1],
  ['I ___ smoke.', ["doesn't", "don't", 'not'], 1],
  ['___ he work?', ['Do', 'Does', 'Is'], 1],
  ['“never” ne demektir?', ['her zaman', 'bazen', 'asla'], 2],
  ['“I usually walk in the morning.” ne demektir?', ['Sabahları genellikle yürürüm.', 'Sabah yürüdüm.', 'Sabah yürüyeceğim.'], 0],
  ['They ___ TV in the evening.', ['watches', 'watch', 'watching'], 1]]
},
{
 h: 'Alışveriş',
 giris: 'Market, mağaza ve pazar yurt dışında en sık girilen yerlerdir. Bu ünitede fiyat sormayı, ürün istemeyi ve ödeme yapmayı öğreneceksin.',
 hedef: ['Fiyat sormak (How much…?)', 'this / that / these / those kullanmak', 'Ödeme yapmak ve beden sormak'],
 konu: [
  { b: 'Alışveriş kalıpları', t: [
   ['How much is this?', 'hau maç iz dis', 'Bu ne kadar?'],
   ['How much are these?', 'hau maç ar diiz', 'Bunlar ne kadar?'],
   ["I'm looking for a jacket.", 'aym luking for e cekıt', 'Bir ceket arıyorum.'],
   ['Do you have a bigger size?', 'du yu hev e bigır sayz', 'Daha büyük bedeniniz var mı?'],
   ["I'm just looking, thanks.", 'aym cast luking, tenks', 'Sadece bakıyorum, teşekkürler.'],
   ["I'll take it.", 'ayl teyk it', 'Bunu alıyorum.'],
   ['Can I pay by card?', 'ken ay pey bay kard', 'Kartla ödeyebilir miyim?'],
   ['Can I pay in cash?', 'ken ay pey in keş', 'Nakit ödeyebilir miyim?']]},
  { b: 'this / that / these / those', t: [
   ['this', 'dis', 'bu (yakındaki tek şey)'],
   ['that', 'det', 'şu (uzaktaki tek şey)'],
   ['these', 'diiz', 'bunlar'],
   ['those', 'douz', 'şunlar']]},
  { b: 'Kelimeler', t: [
   ['bread · milk · water', 'bred · milk · votır', 'ekmek · süt · su'],
   ['cheese · eggs · fruit', 'çiiz · egz · frut', 'peynir · yumurta · meyve'],
   ['shirt · shoes · jacket', 'şört · şuuz · cekıt', 'gömlek · ayakkabı · ceket'],
   ['small · medium · large', 'smol · midiım · larc', 'küçük · orta · büyük'],
   ['cheap · expensive', 'çiip · ikspensiv', 'ucuz · pahalı'],
   ['receipt', 'risiit', 'fiş']]}
 ],
 not: 'Tek şey için <b>is</b>, birden çok şey için <b>are</b>: “How much <b>is</b> this shirt?” ama “How much <b>are</b> these shoes?”',
 diy: [['A', 'Can I help you?', 'Yardımcı olabilir miyim?'], ['B', 'Yes, how much is this shirt?', 'Evet, bu gömlek ne kadar?'], ['A', "It's twenty-five pounds.", 'Yirmi beş pound.'], ['B', "OK, I'll take it. Can I pay by card?", 'Tamam, alıyorum. Kartla ödeyebilir miyim?']],
 bos: [['How much ___ this shirt?', 'is'], ['How much ___ these shoes?', 'are'], ['Can I pay ___ card?', 'by'], ["I'm looking ___ a jacket.", 'for'], ["It's too ___. (pahalı)", 'expensive']],
 es: [['cheap', 'ucuz'], ['bread', 'ekmek'], ['cheese', 'peynir'], ['eggs', 'yumurta'], ['receipt', 'fiş']],
 cev: [['Bu ne kadar?', 'How much is this?'], ['Sadece bakıyorum.', "I'm just looking."], ['Bunu alıyorum.', "I'll take it."], ['Süt var mı?', 'Do you have milk?']],
 konus: 'Markete gitmeden önce alışveriş listeni İngilizce yaz. Evde biri satıcı, sen müşteri olun: fiyat sor, beden iste, ödeme yap.',
 test: [
  ['Fiyat sormak için ne dersin?', ['How much is it?', 'How old is it?', 'Where is it?'], 0],
  ['“these” ne demektir?', ['bu', 'bunlar', 'şunlar'], 1],
  ['“Nakit ödeyebilir miyim?” İngilizcede nasıl söylenir?', ['Can I pay in cash?', 'Can I pay by card?', 'I pay cash.'], 0],
  ['“expensive” ne demektir?', ['ucuz', 'pahalı', 'büyük'], 1],
  ['Satıcı “Can I help you?” dedi, sen sadece bakıyorsun. Ne dersin?', ["I'm just looking, thanks.", "I'll take it.", 'Goodbye.'], 0],
  ['“large” ne demektir?', ['küçük', 'orta', 'büyük'], 2]]
},
{
 h: 'Kafe ve restoran',
 giris: 'Bir kafede kendi siparişini kendin vermek, yeni öğrenen biri için en güzel ilk başarıdır. Bu ünitede kibarca sipariş vermeyi ve hesap istemeyi öğreneceksin.',
 hedef: ['“I’d like…” ile kibarca istemek', 'Masa, menü ve hesap istemek', 'Garsonun sorularını anlamak'],
 konu: [
  { b: 'Sipariş kalıpları', t: [
   ['A table for two, please.', 'e teybıl for tu, pliz', 'İki kişilik masa lütfen.'],
   ['Can I see the menu, please?', 'ken ay si dı menyu, pliz', 'Menüyü görebilir miyim?'],
   ["I'd like a tea, please.", 'ayd layk e ti, pliz', 'Bir çay istiyorum lütfen.'],
   ['Can I have some water?', 'ken ay hev sam votır', 'Biraz su alabilir miyim?'],
   ['with milk / without sugar', 'viz milk / vizaut şugır', 'sütlü / şekersiz'],
   ["It's delicious!", 'its dilişıs', 'Çok lezzetli!'],
   ['The bill, please.', 'dı bil, pliz', 'Hesap lütfen.']]},
  { b: 'Garsonun soruları', t: [
   ['Are you ready to order?', 'ar yu redi tu ordır', 'Sipariş vermeye hazır mısınız?'],
   ['Anything else?', 'enitink els', 'Başka bir şey?'],
   ['For here or to go?', 'for hiır or tu go', 'Burada mı, paket mi?'],
   ['Still or sparkling?', 'stil or sparkling', 'Sade su mu, maden suyu mu?']]},
  { b: 'Yiyecek ve içecek', t: [
   ['tea · coffee · juice', 'ti · kofi · cuus', 'çay · kahve · meyve suyu'],
   ['soup · salad · chicken', 'suup · selıd · çikın', 'çorba · salata · tavuk'],
   ['fish · meat · rice', 'fiş · miit · rays', 'balık · et · pilav'],
   ['dessert', 'dizört', 'tatlı'],
   ['waiter', 'veytır', 'garson']]}
 ],
 not: '“I want” kaba gelebilir. Her zaman <b>I’d like</b> (ayd layk) ya da <b>Can I have…?</b> de. I’d like = I would like = isterim (kibar).',
 diy: [['A', 'Are you ready to order?', 'Sipariş vermeye hazır mısınız?'], ['B', "Yes. I'd like the chicken soup, please.", 'Evet. Tavuk çorbası istiyorum lütfen.'], ['A', 'Anything to drink?', 'İçecek bir şey?'], ['B', 'A tea without sugar, please.', 'Şekersiz bir çay lütfen.']],
 bos: [["I'd ___ a coffee, please.", 'like'], ['A table ___ two, please.', 'for'], ['Can I have the ___, please? (hesap)', 'bill'], ['Tea ___ sugar, please. (şekersiz)', 'without'], ['___ you ready to order?', 'Are']],
 es: [['soup', 'çorba'], ['fish', 'balık'], ['juice', 'meyve suyu'], ['dessert', 'tatlı'], ['waiter', 'garson']],
 cev: [['Menüyü görebilir miyim?', 'Can I see the menu, please?'], ['Bir çay istiyorum.', "I'd like a tea, please."], ['Hesap lütfen.', 'The bill, please.'], ['Çok lezzetli.', "It's delicious."]],
 konus: 'Evde akşam yemeğinde biri garson olsun. Masa iste, menüye bak, çorba ve içecek sipariş et, sonunda hesabı iste.',
 test: [
  ['Kibarca su istemek için hangisini söylersin?', ['I want water!', "I'd like some water, please.", 'Water.'], 1],
  ['Garson “Anything else?” dedi, başka bir şey istemiyorsun. Ne dersin?', ['No, thank you.', 'Yes, I am.', "I'm fine."], 0],
  ['“bill” ne demektir?', ['menü', 'hesap', 'masa'], 1],
  ['“with milk” ne demektir?', ['sütlü', 'sütsüz', 'süt'], 0],
  ['Garson “Are you ready to order?” dedi. Uygun cevap hangisi?', ["Yes, I'd like the fish, please.", "Yes, I'm from Turkey.", "No, I'm not tired."], 0],
  ['“delicious” ne demektir?', ['lezzetli', 'soğuk', 'pahalı'], 0]]
},
{
 h: 'Yol sorma ve ulaşım',
 giris: 'Yabancı bir şehirde kaybolmak kimsenin başına gelmesini istemediği bir şeydir. Bu ünitede yol sormayı, tarifi anlamayı ve otobüs, tren, taksi kullanmayı öğreneceksin.',
 hedef: ['“Where is…?” ve “Is there…?” ile sormak', 'Sağ, sol, düz gibi tarifleri anlamak', 'Bilet almak ve ulaşım sormak'],
 konu: [
  { b: 'Yol sorma', t: [
   ['Excuse me, where is the station?', 'ikskyuz mi, veır iz dı steyşın', 'Affedersiniz, istasyon nerede?'],
   ['Is there a pharmacy near here?', 'iz deır e farmısi niır hiır', 'Yakında eczane var mı?'],
   ['How do I get to the hotel?', 'hau du ay get tu dı hotel', 'Otele nasıl gidebilirim?'],
   ['Is it far?', 'iz it far', 'Uzak mı?'],
   ["I'm lost.", 'aym lost', 'Kayboldum.']]},
  { b: 'Tarifler', t: [
   ['Go straight on.', 'go streyt on', 'Düz git.'],
   ['Turn left. / Turn right.', 'törn left / törn rayt', 'Sola dön. / Sağa dön.'],
   ["It's on the left / right.", 'its on dı left / rayt', 'Solda / sağda.'],
   ['next to the bank', 'nekst tu dı benk', 'bankanın yanında'],
   ['opposite the park', 'opızit dı park', 'parkın karşısında'],
   ['near / far', 'niır / far', 'yakın / uzak']]},
  { b: 'Ulaşım', t: [
   ['bus · train · taxi', 'bas · treyn · teksi', 'otobüs · tren · taksi'],
   ['station · airport · bus stop', 'steyşın · eırport · bas stop', 'istasyon · havalimanı · durak'],
   ['Which bus goes to the centre?', 'viç bas goz tu dı sentır', 'Merkeze hangi otobüs gider?'],
   ['One ticket to London, please.', 'van tikit tu landın, pliz', "Londra'ya bir bilet lütfen."],
   ['How long does it take?', 'hau long daz it teyk', 'Ne kadar sürer?']]}
 ],
 not: '<b>There is</b> = var (tek), <b>there are</b> = var (çok). Soru için yer değiştir: <b>Is there</b> a toilet here? (Burada tuvalet var mı?)',
 diy: [['A', 'Excuse me, is there a pharmacy near here?', 'Affedersiniz, yakında eczane var mı?'], ['B', 'Yes. Go straight on and turn left. It’s next to the bank.', 'Evet. Düz gidin ve sola dönün. Bankanın yanında.'], ['A', 'Is it far?', 'Uzak mı?'], ['B', 'No, it’s five minutes.', 'Hayır, beş dakika.']],
 bos: [['Excuse me, ___ is the station?', 'where'], ['___ left at the bank.', 'Turn'], ['Go ___ on.', 'straight'], ['Is ___ a pharmacy near here?', 'there'], ['One ___ to London, please.', 'ticket']],
 es: [['left', 'sol'], ['right', 'sağ'], ['near', 'yakın'], ['far', 'uzak'], ['opposite', 'karşısında']],
 cev: [['Havalimanı nerede?', 'Where is the airport?'], ['Yakında eczane var mı?', 'Is there a pharmacy near here?'], ['Sağa dön.', 'Turn right.'], ['Kayboldum.', "I'm lost."]],
 konus: 'Evinden en yakın markete giden yolu İngilizce tarif et: “Go out, turn right, go straight on…”. Sonra birinin sana tarif etmesini iste ve dinleyerek anlamaya çalış.',
 test: [
  ['“Turn left” ne demektir?', ['Sağa dön', 'Sola dön', 'Düz git'], 1],
  ['Is ___ a bank near here?', ['it', 'there', 'where'], 1],
  ['“It’s next to the hotel.” ne demektir?', ['Otelin yanında.', 'Otelin karşısında.', 'Otelden uzak.'], 0],
  ['“far” ne demektir?', ['yakın', 'uzak', 'sağ'], 1],
  ['“Which bus goes to the centre?” ne demektir?', ['Merkeze hangi otobüs gider?', 'Otobüs ne zaman gelir?', 'Otobüs nerede?'], 0],
  ['“How long does it take?” ne demektir?', ['Ne kadar sürer?', 'Ne kadar tutar?', 'Kaç tane?'], 0]]
},
{
 h: 'Geçmiş zaman: dün ne yaptın?',
 giris: 'Sohbetin en doğal sorusu “Dün / hafta sonu ne yaptın?” sorusudur. Bu ünitede geçmişi anlatmayı öğreneceksin: was / were, -ed alan fiiller ve en çok kullanılan düzensiz fiiller.',
 hedef: ['was / were kullanmak', 'Fiillerin geçmiş halini kullanmak', 'didn’t ve Did…? ile olumsuz cümle ve soru kurmak'],
 konu: [
  { b: 'was / were', t: [
   ['I / He / She / It was', 'voz', 'idim / idi'],
   ['You / We / They were', 'vör', 'idin / idik / idiler'],
   ['I was at home yesterday.', 'ay voz et hom yestırdey', 'Dün evdeydim.'],
   ['They were very tired.', 'dey vör veri tayırd', 'Çok yorgundular.']]},
  { b: 'Düzenli fiiller: sonuna -ed', t: [
   ['work → worked', 'vörkt', 'çalıştım'],
   ['watch → watched', 'voçt', 'izledim'],
   ['visit → visited', 'vizitid', 'ziyaret ettim'],
   ['cook → cooked', 'kukt', 'pişirdim']]},
  { b: 'En çok kullanılan düzensiz fiiller', t: [
   ['go → went', 'vent', 'gittim'],
   ['eat → ate · drink → drank', 'eyt · drenk', 'yedim · içtim'],
   ['see → saw · come → came', 'soo · keym', 'gördüm · geldim'],
   ['have → had · buy → bought', 'hed · boot', 'vardı / yaptım · satın aldım'],
   ['get → got · take → took', 'got · tuk', 'aldım / oldu · aldım / götürdüm'],
   ['make → made · sleep → slept', 'meyd · slept', 'yaptım · uyudum']]},
  { b: 'Olumsuz ve soru', t: [
   ["I didn't + yalın fiil", 'ay didınt', "I didn't go. → Gitmedim."],
   ['Did you + yalın fiil?', 'did yu', 'Did you eat? → Yedin mi?'],
   ['yesterday · last week · two days ago', 'yestırdey · last viik · tu deyz ıgou', 'dün · geçen hafta · iki gün önce']]}
 ],
 not: '<b>didn’t</b> ve <b>Did</b> zaten geçmişi gösterir, fiil yalın kalır: “I didn’t <b>go</b>” (I didn’t went yanlış), “Did you <b>see</b>?” (Did you saw yanlış).',
 diy: [['A', 'What did you do yesterday?', 'Dün ne yaptın?'], ['B', 'I went to the market and I bought fruit.', 'Pazara gittim ve meyve aldım.'], ['A', 'Did you see your son?', 'Oğlunu gördün mü?'], ['B', "No, I didn't. He was at work.", 'Hayır, görmedim. İşteydi.']],
 bos: [['I ___ to the market yesterday. (go)', 'went'], ['We ___ a film last night. (watch)', 'watched'], ['She ___ at home. (be)', 'was'], ["I didn't ___ breakfast. (eat)", 'eat'], ['___ you see the doctor?', 'Did']],
 es: [['went', 'gitti'], ['ate', 'yedi'], ['saw', 'gördü'], ['bought', 'satın aldı'], ['came', 'geldi']],
 cev: [['Dün evdeydim.', 'I was at home yesterday.'], ['Oğlumu ziyaret ettim.', 'I visited my son.'], ['Kahvaltı yapmadım.', "I didn't have breakfast."], ['Dün ne yaptın?', 'What did you do yesterday?']],
 konus: 'Her akşam yatmadan önce o günü 5 cümleyle İngilizce anlat: “Today I got up at… I went… I ate… I saw… I watched…”. İstersen deftere de yaz.',
 test: [
  ['“go” fiilinin geçmiş hali hangisidir?', ['goed', 'went', 'gone'], 1],
  ['They ___ tired yesterday.', ['was', 'were', 'are'], 1],
  ["I didn't ___ TV.", ['watched', 'watch', 'watches'], 1],
  ['___ you call your son?', ['Did', 'Do', 'Was'], 0],
  ['“two days ago” ne demektir?', ['iki gün sonra', 'iki gün önce', 'iki gündür'], 1],
  ['“bought” hangi fiilin geçmiş halidir?', ['bring', 'buy', 'be'], 1]]
},
{
 h: 'Gelecek, seyahat ve sağlık',
 giris: 'Son ünitede planlarını anlatmayı, otelde ve doktorda derdini anlatmayı, havadan sohbet etmeyi öğreneceksin. Bu üniteyi bitirince günlük konuşmanın temel taşlarının hepsini görmüş olacaksın.',
 hedef: ['going to / will ile geleceği anlatmak', 'Otelde ve doktorda derdini anlatmak', 'Hava ve fikirler üzerine sohbet etmek'],
 konu: [
  { b: 'Gelecek', t: [
   ["I'm going to visit my son.", 'aym going tu vizit may san', 'Oğlumu ziyaret edeceğim. (planlı)'],
   ["We're going to travel next week.", 'viır going tu trevıl nekst viik', 'Gelecek hafta seyahat edeceğiz.'],
   ['I will call you tomorrow.', 'ay vil kol yu tumorou', 'Seni yarın ararım. (söz, anlık karar)'],
   ['next week · next month · next summer', 'nekst viik · mants · samır', 'gelecek hafta · ay · yaz']]},
  { b: 'Otel ve sağlık', t: [
   ['I have a reservation.', 'ay hev e rezırveyşın', 'Rezervasyonum var.'],
   ['What time is breakfast?', 'vat taym iz brekfıst', 'Kahvaltı saat kaçta?'],
   ['I need a doctor.', 'ay niid e doktır', 'Doktora ihtiyacım var.'],
   ['I have a headache.', 'ay hev e hedeyk', 'Başım ağrıyor.'],
   ['I have a cold.', 'ay hev e kold', 'Nezleyim / Üşüttüm.'],
   ['It hurts here.', 'it hörts hiır', 'Burası acıyor.'],
   ['Where is the pharmacy?', 'veır iz dı farmısi', 'Eczane nerede?']]},
  { b: 'Sohbet', t: [
   ["It's hot / cold today.", 'its hot / kold tudey', 'Bugün hava sıcak / soğuk.'],
   ["It's sunny / rainy.", 'its sani / reyni', 'Güneşli / yağmurlu.'],
   ['I think… / I don’t think so.', 'ay tink / ay dont tink so', 'Bence… / Sanmıyorum.'],
   ["That's great! / That's too bad.", 'dets greyt / dets tu bed', 'Harika! / Çok yazık.'],
   ['Really?', 'riıli', 'Gerçekten mi?']]}
 ],
 not: 'Plan yaptıysan <b>going to</b>, o an karar verdiysen ya da söz veriyorsan <b>will</b>. İkisini karıştırsan da karşındaki anlar; önemli olan konuşmak.',
 diy: [['A', 'What are you going to do next summer?', 'Gelecek yaz ne yapacaksın?'], ['B', "I'm going to visit my daughter in London.", "Londra'daki kızımı ziyaret edeceğim."], ['A', "That's great! The weather is nice in summer.", 'Harika! Yazın hava güzel olur.'], ['B', 'I hope so. I will send you photos.', 'Umarım öyledir. Sana fotoğraf gönderirim.']],
 bos: [["I'm going ___ visit London.", 'to'], ['I ___ call you tomorrow.', 'will'], ['I have a ___. (baş ağrısı)', 'headache'], ["It's very ___ today. (sıcak)", 'hot'], ['We ___ going to travel next week.', 'are']],
 es: [['rainy', 'yağmurlu'], ['cold', 'soğuk / nezle'], ['pharmacy', 'eczane'], ['next week', 'gelecek hafta'], ['reservation', 'rezervasyon']],
 cev: [['Seni yarın arayacağım.', 'I will call you tomorrow.'], ["Gelecek ay İngiltere'ye gideceğim.", "I'm going to go to England next month."], ['Başım ağrıyor.', 'I have a headache.'], ['Bugün hava yağmurlu.', "It's rainy today."]],
 konus: 'Hayalindeki bir seyahati anlat: nereye gideceksin, kimle, ne yapacaksın (I’m going to…). Sonra otelde rezervasyonunu söylediğin ve eczaneden ilaç istediğin iki kısa sahneyi canlandır.',
 test: [
  ["I'm ___ to visit my daughter.", ['go', 'going', 'will'], 1],
  ['“Seni yarın ararım.” İngilizcede nasıl söylenir?', ['I will call you tomorrow.', 'I called you tomorrow.', 'I call you yesterday.'], 0],
  ['“It hurts here.” ne demektir?', ['Burası acıyor.', 'Burası soğuk.', 'Burası güzel.'], 0],
  ['“sunny” ne demektir?', ['yağmurlu', 'güneşli', 'rüzgârlı'], 1],
  ['Otel resepsiyonunda ne dersin?', ['I have a reservation.', 'I have a headache.', 'I have two sons.'], 0],
  ['Kötü bir haber duydun. Ne dersin?', ["That's great!", "That's too bad.", 'Nice to meet you.'], 1]]
}
];

const OKUMA = 'My name is Mehmet. I am sixty-three years old and I live in Bursa. I am retired. I have a wife and two children. My son lives in Germany. Every morning I get up at seven and I walk in the park. Yesterday I went to the market and I bought fruit and bread. Next summer I am going to visit my son.';
const GENEL = [
 ['Where does Mehmet live?', ['in Germany', 'in Bursa', 'in Istanbul'], 1],
 ['What does he do every morning?', ['He walks in the park.', 'He goes to work.', 'He watches TV.'], 0],
 ['What did he buy yesterday?', ['milk and eggs', 'fruit and bread', 'a shirt'], 1],
 ['What is he going to do next summer?', ['visit his son', 'buy a car', 'go to the market'], 0],
 ['My wife ___ tea every day.', ['drink', 'drinks', 'drank'], 1],
 ['___ is the toilet?', ['What', 'Where', 'Who'], 1],
 ['I ___ in London last year.', ['am', 'was', 'will'], 1],
 ['Can you speak ___, please?', ['slow', 'slowly', 'slowing'], 1],
 ['“How much is it?” sorusunun cevabı hangisidir?', ["It's ten pounds.", "It's ten o'clock.", "I'm ten."], 0],
 ['They ___ from Turkey.', ['is', 'am', 'are'], 2],
 ['“Excuse me, where is the station?” sorusunun cevabı hangisidir?', ['Go straight on and turn right.', "I'm fine, thanks.", "You're welcome."], 0],
 ["I didn't ___ the film.", ['saw', 'see', 'seen'], 1]
];

// deterministic shuffle for matching exercises
const perm = [[2,0,4,1,3],[3,1,4,0,2],[1,3,0,4,2],[4,2,0,3,1],[2,4,1,0,3]];
const L = 'abc', LE = 'abcde';
const esc = s => String(s).replace(/&(?![a-z]+;)/g, '&amp;');

let body = '';

// Cover
body += `<section class="cover">
 <div class="ctop">A1 → günlük konuşma</div>
 <h1>İngilizce<br>çalışma kitapçığı</h1>
 <p class="lead">Konu anlatımı, alıştırmalar ve testlerle 10 ünite</p>
 <div class="bubbles">
  <div class="bb l">Hello! How are you?<small>Merhaba! Nasılsın?</small></div>
  <div class="bb r">I'm fine, thank you!<small>İyiyim, teşekkürler!</small></div>
  <div class="bb l">Where are you from?<small>Nerelisin?</small></div>
  <div class="bb r">I'm from Turkey.<small>Türkiye'denim.</small></div>
 </div>
 <div class="name">Adı soyadı: ...........................................................</div>
</section>`;

// Contents
const toc = [['Giriş: Bu kitapçık nasıl kullanılır', 'g'], ...U.map((u, i) => [`Ünite ${i + 1}: ${u.h}`, 'u' + (i + 1)]), ['Testler', 'testler'], ['Cevap anahtarı', 'cevap']];
body += `<section class="pg"><h2>İçindekiler</h2><ol class="toc">${toc.map(t => `<li><a href="#${t[1]}">${t[0]}</a></li>`).join('')}</ol>
<div class="box"><b>Kitapçığın düzeni:</b> Önce <b>Giriş</b> bölümünü oku. Sonra üniteleri sırayla çalış. Her ünitede önce <b>Konuya giriş</b>, ardından <b>Konu anlatımı</b> ve <b>Alıştırmalar</b> var. Tüm üniteler bitince en sondaki <b>Testler</b> bölümünü çöz ve <b>Cevap anahtarı</b> ile kontrol et.</div></section>`;

// Giriş
body += `<section class="pg" id="g"><div class="kicker">Giriş</div><h2>Bu kitapçık nasıl kullanılır</h2>
<p>Bu kitapçığın amacı, temel İngilizceyi günlük hayatta kullanabileceğin seviyeye getirmektir: kendini tanıtmak, alışveriş yapmak, sipariş vermek, yol sormak ve basit bir sohbet etmek. Kusursuz gramer şart değil. Önemli olan, söylediğinin anlaşılması.</p>
<h3>Çalışma planı</h3>
<table class="t"><tr><th>Süre</th><th>Ne yapılacak</th></tr>
<tr><td>Her gün 25 dakika</td><td>5 dk önceki günün tekrarı · 10 dk yeni konu · 10 dk yüksek sesle konuşma</td></tr>
<tr><td>Her ünite 1 hafta</td><td>1.–2. gün konu anlatımı · 3.–4. gün alıştırmalar · 5.–6. gün konuşma görevi · 7. gün tekrar</td></tr>
<tr><td>Toplam 10–12 hafta</td><td>10 ünite, ardından 1–2 hafta genel tekrar ve testler</td></tr></table>
<h3>Okunuşlar hakkında</h3>
<p>Kelimelerin yanında, nasıl okunduklarını Türkçe harflerle yaklaşık olarak yazdık (örneğin <i>How are you?</i> → <i>hau ar yu</i>). Bu yazımlar sadece yardımcıdır. Doğru söylenişi duymak için kelimeyi Google Çeviri’ye yazıp hoparlör düğmesine bas ve 3 kez tekrar et.</p>
<h3>Türkçede olmayan birkaç ses</h3>
<table class="t"><tr><th>Harf</th><th>Nasıl söylenir</th><th>Örnek</th></tr>
<tr><td>th</td><td>Dilin ucu dişlerin arasında, “t / d” ile “s / z” arası bir ses</td><td>thank you, this, three</td></tr>
<tr><td>w</td><td>Dudaklar yuvarlak, “v” ile “u” arası (kitapta “v” yazdık)</td><td>water, what, where</td></tr>
<tr><td>-ed</td><td>Çoğu zaman “t” ya da “d” gibi okunur, ayrı hece olmaz</td><td>worked (vörkt), cooked (kukt)</td></tr>
<tr><td>Okunmayan harfler</td><td>Bazı harfler hiç okunmaz</td><td>know (nou), half (haf), listen (lisın)</td></tr></table>
<h3>Altın kural: cümle dizilişi</h3>
<div class="box">Türkçede fiil sonda gelir: <b>Ben – çay – içerim.</b> İngilizcede ortada gelir: <b>I – drink – tea.</b> Sıra şöyledir: <b>Kim + ne yapar + neyi / nerede</b>.</div>
<h3>Faydalı alışkanlıklar</h3>
<ul><li><b>Gölge tekrar:</b> Bir cümleyi dinle, hemen ardından aynı tonla söyle.</li>
<li><b>Kendine anlat:</b> O an ne yapıyorsan İngilizce söyle (“I’m making tea”).</li>
<li><b>Evi etiketle:</b> Eşyaların üzerine İngilizce adlarını yazıp yapıştır (door, fridge, window).</li>
<li><b>Hata yapmaktan korkma:</b> “I go yesterday” desen de karşındaki seni anlar. Önce konuş, düzeltmeyi sonra yaparsın.</li>
<li><b>Ek kaynaklar:</b> Duolingo (günde 10 dk), BBC Learning English, YouTube’da “English for beginners”.</li></ul>
</section>`;

// Units
U.forEach((u, i) => {
  const n = i + 1, p = perm[i % perm.length];
  body += `<section class="pg unit" id="u${n}"><div class="uhead"><span>Ünite ${n}</span><h2>${u.h}</h2></div>
  <div class="part">1 · Konuya giriş</div>
  <p class="intro">${u.giris}</p>
  <div class="goals"><b>Bu ünitede öğreneceklerin:</b><ul>${u.hedef.map(x => `<li>${x}</li>`).join('')}</ul></div>
  <div class="part">2 · Konu anlatımı</div>
  ${u.konu.map(k => `<h3>${k.b}</h3><table class="t ph"><tr><th>İngilizce</th><th>Okunuşu</th><th>Türkçe</th></tr>${k.t.map(r => `<tr><td class="en">${esc(r[0])}</td><td class="ok">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</table>`).join('')}
  <div class="box"><b>Dikkat:</b> ${u.not}</div>
  <h3>Örnek konuşma</h3>
  <div class="dia">${u.diy.map(d => `<div class="dl"><b>${d[0]}:</b> <span class="en">${esc(d[1])}</span><br><small>${esc(d[2])}</small></div>`).join('')}</div>
  <div class="part pb">3 · Alıştırmalar</div>
  <h3>A. Boşlukları doldur</h3>
  <ol class="ex">${u.bos.map(b => `<li>${esc(b[0])}</li>`).join('')}</ol>
  <h3>B. Eşleştir</h3>
  <div class="match"><ol>${u.es.map(e => `<li>${esc(e[0])}</li>`).join('')}</ol><ol type="a">${p.map(j => `<li>${esc(u.es[j][1])}</li>`).join('')}</ol></div>
  <p class="ans">1 – ___ &nbsp; 2 – ___ &nbsp; 3 – ___ &nbsp; 4 – ___ &nbsp; 5 – ___</p>
  <h3>C. İngilizceye çevir</h3>
  <ol class="ex lines">${u.cev.map(c => `<li>${esc(c[0])}<div class="line"></div></li>`).join('')}</ol>
  <h3>D. Konuşma görevi</h3>
  <div class="box speak">${u.konus}</div>
  <div class="check">Bu üniteyi bitirdim: ☐ &nbsp;&nbsp; Tarih: ....................</div>
  </section>`;
});

// Tests
const mc = (q, k) => `<li><div class="q">${esc(q[0])}</div><div class="opts">${q[1].map((o, j) => `<span>${L[j]}) ${esc(o)}</span>`).join('')}</div></li>`;
body += `<section class="pg" id="testler"><div class="kicker">Testler</div><h2>Ünite testleri</h2>
<p>Her ünitenin testini, o üniteyi bitirdikten bir hafta sonra çöz. Doğru seçeneği yuvarlak içine al. 5 ya da 6 doğru yaptıysan bir sonraki üniteye geç. 4 ya da daha az doğru yaptıysan üniteyi bir kez daha tekrar et.</p>
${U.map((u, i) => `<div class="test"><h3>Test ${i + 1} · ${u.h}</h3><ol>${u.test.map(mc).join('')}</ol><div class="score">Doğru sayısı: ..... / 6</div></div>`).join('')}
<div class="test final"><h3>Genel test · Tüm üniteler</h3>
<p><b>Metni oku, ilk 4 soruyu metne göre cevapla.</b></p><div class="box read">${OKUMA}</div>
<ol>${GENEL.map(mc).join('')}</ol><div class="score">Doğru sayısı: ..... / 12 &nbsp;·&nbsp; 10 ve üzeri: günlük konuşmaya hazırsın!</div></div>
</section>`;

// Answer key
body += `<section class="pg key" id="cevap"><div class="kicker">Cevap anahtarı</div><h2>Cevaplar</h2>
<h3>Alıştırmalar</h3>
${U.map((u, i) => { const p = perm[i % perm.length]; const m = u.es.map((_, k) => `${k + 1}–${LE[p.indexOf(k)]}`).join(', ');
 return `<div class="kb"><b>Ünite ${i + 1}</b><br>A: ${u.bos.map((b, k) => `${k + 1}) ${esc(b[1])}`).join(' · ')}<br>B: ${m}<br>C: ${u.cev.map((c, k) => `${k + 1}) ${esc(c[1])}`).join(' · ')}</div>`; }).join('')}
<h3>Testler</h3>
<table class="t keyt"><tr><th>Test</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr>
${U.map((u, i) => `<tr><td>Test ${i + 1}</td>${u.test.map(q => `<td>${L[q[2]]}</td>`).join('')}</tr>`).join('')}</table>
<p><b>Genel test:</b> ${GENEL.map((q, k) => `${k + 1}) ${L[q[2]]}`).join(' · ')}</p>
</section>`;

const css = `
@page{size:A4;margin:16mm 15mm 18mm}@page:first{margin:0}
*{box-sizing:border-box}
body{font-family:Lexend,'DejaVu Sans',sans-serif;font-size:11.5pt;line-height:1.5;color:#121a33;margin:0}
h1{font-size:40pt;line-height:1.05;margin:0 0 12px}
h2{font-size:22pt;line-height:1.1;margin:0 0 10px;color:#1f3a93}
h3{font-size:13pt;margin:16px 0 6px;color:#1f3a93;break-after:avoid}
p{margin:0 0 8px}
.pg{break-before:page}
.cover{height:296mm;background:#1f3a93;color:#fff;padding:34mm 22mm 24mm;display:flex;flex-direction:column}
.ctop{display:inline-block;background:#ffcf3f;color:#121a33;padding:4px 12px;border-radius:99px;font-weight:600;align-self:flex-start;margin-bottom:22px}
.cover .lead{font-size:15pt;color:#dfe5ff}
.bubbles{margin:26px 0 auto;background:#fff;border-radius:18px;padding:18px;display:flex;flex-direction:column;gap:10px}
.bb{max-width:75%;padding:10px 14px;border-radius:14px;font-weight:600;font-size:13pt;color:#121a33}
.bb small{display:block;font-weight:400;font-size:10pt;color:#4b5475}
.bb.l{background:#e9eefc;align-self:flex-start}.bb.r{background:#ffcf3f;align-self:flex-end}
.name{font-size:12pt;color:#dfe5ff}
.toc{font-size:13pt;line-height:2}.toc a{color:#121a33;text-decoration:none}
.kicker{display:inline-block;background:#ffcf3f;padding:2px 10px;border-radius:99px;font-weight:600;font-size:10pt;margin-bottom:8px}
.box{background:#eef2fc;border-radius:10px;padding:10px 14px;margin:10px 0;break-inside:avoid}
.box.speak{background:#fff4cc}
.box.read{background:#fff4cc;font-size:12pt;line-height:1.6}
table.t{width:100%;border-collapse:collapse;margin:4px 0 8px;break-inside:avoid}
.t th{background:#1f3a93;color:#fff;text-align:left;padding:5px 8px;font-weight:600;font-size:10.5pt}
.t td{padding:5px 8px;border-bottom:1px solid #d9dff0;vertical-align:top}
.t tr{break-inside:avoid}
.ph td.en{font-weight:600;width:38%}.ph td.ok{font-style:italic;color:#3456c4;width:28%}
.uhead{background:#1f3a93;color:#fff;border-radius:14px;padding:14px 18px;margin-bottom:12px}
.uhead span{color:#ffcf3f;font-weight:600}.uhead h2{color:#fff;margin:2px 0 0}
.part{font-weight:700;font-size:14pt;border-bottom:3px solid #ffcf3f;padding-bottom:2px;margin:16px 0 8px;break-after:avoid}
.part.pb{break-before:page}
.intro{font-size:12pt}
.goals ul{margin:4px 0 0;padding-left:20px}
.dia{background:#f6f8fe;border-radius:10px;padding:10px 14px;break-inside:avoid}
.dl{margin:4px 0}.dl .en{font-weight:600}.dl small{color:#5a6382;font-size:10pt}
.ex li{margin:10px 0;font-size:12pt}
.lines li{margin-bottom:14px}.line{border-bottom:1px dotted #8a93b3;height:22px}
.match{display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:12pt}.match li{margin:6px 0}
.ans{font-size:12pt;letter-spacing:.5px}
.check{margin-top:16px;color:#5a6382}
.test{break-inside:avoid;margin-bottom:10px}
.test ol{padding-left:22px;margin:4px 0}.test li{margin:6px 0;break-inside:avoid}
.q{font-weight:600}
.opts{display:flex;flex-wrap:wrap;gap:4px 22px}
.score{color:#5a6382;font-size:10.5pt;text-align:right}
.final{break-before:page}
.kb{margin:6px 0 8px;font-size:10.5pt;break-inside:avoid}
.keyt td,.keyt th{text-align:center}
`;

const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>İngilizce çalışma kitapçığı</title>
<link href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;600;700&display=swap" rel="stylesheet"><style>${css}</style></head><body>${body}</body></html>`;

(async () => {
  const out = path.join(__dirname, 'ingilizce-kitapcik.pdf');
  fs.writeFileSync(path.join(__dirname, 'kitapcik.html'), html);
  const b = await chromium.launch();
  const pg = await b.newPage();
  await pg.setContent(html, { waitUntil: 'networkidle' }).catch(() => {});
  await pg.evaluate(() => document.fonts.ready);
  console.log('Lexend loaded:', await pg.evaluate(() => document.fonts.check('12px Lexend')));
  await pg.pdf({ path: out, format: 'A4', printBackground: true, displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:8pt;width:100%;text-align:center;color:#8a93b3"><span class="pageNumber"></span></div>',
    preferCSSPageSize: true });
  await b.close();
  console.log('wrote', out);
})();
