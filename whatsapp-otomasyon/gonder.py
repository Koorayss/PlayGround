#!/usr/bin/env python3
"""
WhatsApp Web ile bir mesajı birden çok kişiye / gruba otomatik gönderir.

Kullanım:
    python gonder.py "Merhaba, akşam yemeğe geliyorum!"
    python gonder.py --dosya mesaj.txt
    python gonder.py                 # mesajı terminalden sorar

İlk çalıştırmada açılan tarayıcıda telefonunla QR kodu okut
(WhatsApp > Bağlı cihazlar > Cihaz bağla). Oturum "whatsapp-profil"
klasöründe saklanır, sonraki çalıştırmalarda tekrar okutman gerekmez.
"""
import argparse
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright, TimeoutError as PWTimeout

# WhatsApp'ta kayıtlı oldukları isimlerin AYNISI olmalı.
ALICILAR = [
    "Annem",
    "Babam",
    "Aile",
]

PROFIL_KLASORU = Path(__file__).with_name("whatsapp-profil")
SOHBET_LISTESI = "#pane-side"
ARAMA_KUTUSU = 'div[contenteditable="true"][data-tab="3"]'
MESAJ_KUTUSU = 'footer div[contenteditable="true"]'


def mesaji_al(args) -> str:
    if args.mesaj:
        return " ".join(args.mesaj)
    if args.dosya:
        return Path(args.dosya).read_text(encoding="utf-8").strip()
    print("Göndermek istediğin mesajı yaz (bitirince boş satırda Enter):")
    satirlar = []
    for satir in sys.stdin:
        if not satir.strip():
            break
        satirlar.append(satir.rstrip("\n"))
    return "\n".join(satirlar)


def sohbeti_ac(page, isim: str) -> None:
    kutu = page.locator(ARAMA_KUTUSU)
    kutu.click()
    page.keyboard.press("Control+A")
    page.keyboard.press("Backspace")
    kutu.type(isim, delay=50)
    # Sonuç listesinde tam isim eşleşmesine tıkla
    sonuc = page.locator(f'{SOHBET_LISTESI} span[title="{isim}"]').first
    sonuc.wait_for(timeout=10_000)
    sonuc.click()
    page.locator(MESAJ_KUTUSU).wait_for(timeout=10_000)


def mesaj_yaz(page, mesaj: str) -> None:
    kutu = page.locator(MESAJ_KUTUSU)
    kutu.click()
    satirlar = mesaj.split("\n")
    for i, satir in enumerate(satirlar):
        page.keyboard.insert_text(satir)  # emoji ve Türkçe karakterler için
        if i < len(satirlar) - 1:
            page.keyboard.press("Shift+Enter")
    page.keyboard.press("Enter")


def main():
    p = argparse.ArgumentParser(description="WhatsApp Web toplu mesaj")
    p.add_argument("mesaj", nargs="*", help="Gönderilecek mesaj")
    p.add_argument("--dosya", help="Mesajı bu metin dosyasından oku")
    p.add_argument("--alici", action="append",
                   help="Alıcı ismi (birden çok kez verilebilir). Verilmezse ALICILAR listesi kullanılır.")
    p.add_argument("--onaysiz", action="store_true", help="Göndermeden önce onay sorma")
    args = p.parse_args()

    mesaj = mesaji_al(args)
    if not mesaj:
        sys.exit("Mesaj boş, çıkılıyor.")
    alicilar = args.alici or ALICILAR

    print(f"\nMesaj:\n---\n{mesaj}\n---\nAlıcılar: {', '.join(alicilar)}")
    if not args.onaysiz and input("Gönderilsin mi? (e/h): ").strip().lower() not in ("e", "evet", "y"):
        sys.exit("İptal edildi.")

    with sync_playwright() as pw:
        ctx = pw.chromium.launch_persistent_context(
            str(PROFIL_KLASORU), headless=False, viewport={"width": 1280, "height": 900}
        )
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        page.goto("https://web.whatsapp.com")

        print("WhatsApp Web yükleniyor... (gerekirse QR kodu telefonla okut)")
        try:
            page.locator(SOHBET_LISTESI).wait_for(timeout=180_000)
        except PWTimeout:
            ctx.close()
            sys.exit("Giriş yapılamadı (3 dk içinde QR okutulmadı).")

        basarisiz = []
        for isim in alicilar:
            try:
                sohbeti_ac(page, isim)
                mesaj_yaz(page, mesaj)
                print(f"✔ Gönderildi: {isim}")
                time.sleep(2)
            except PWTimeout:
                print(f"✘ Bulunamadı / gönderilemedi: {isim}")
                basarisiz.append(isim)

        time.sleep(3)  # son mesajın gitmesi için
        ctx.close()

    if basarisiz:
        sys.exit(f"Gönderilemeyenler: {', '.join(basarisiz)}")
    print("Tamamlandı.")


if __name__ == "__main__":
    main()
