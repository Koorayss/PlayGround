# WhatsApp Web Mesaj Otomasyonu

Tek bir mesajı WhatsApp Web üzerinden **Annem**, **Babam** ve **Aile** grubuna otomatik gönderir.

## Kurulum (bir kez)

```bash
pip install playwright
python -m playwright install chromium
```

## Ayar

`gonder.py` içindeki `ALICILAR` listesindeki isimleri, telefonunda kayıtlı oldukları
isimlerle **birebir aynı** yap (ör. `"Annem ❤️"`, `"Aile Grubu"`).

## Kullanım

```bash
python gonder.py "Merhaba! Bu akşam 8'de oradayım."
python gonder.py --dosya mesaj.txt          # çok satırlı mesaj
python gonder.py --alici "Annem" "Selam"    # sadece belirli kişiye
python gonder.py --onaysiz "Selam"          # onay sormadan gönder
```

İlk çalıştırmada açılan Chrome penceresinde QR kodu telefonundan okut
(WhatsApp → Ayarlar → Bağlı cihazlar → Cihaz bağla). Oturum `whatsapp-profil/`
klasöründe saklanır; bu klasörü kimseyle paylaşma.

> Not: WhatsApp arayüzü değişirse `gonder.py` başındaki seçiciler (`ARAMA_KUTUSU`,
> `MESAJ_KUTUSU`) güncellenmeli.
