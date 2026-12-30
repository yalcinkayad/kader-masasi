# Kader Masası

Gökyüzünün 12 evi için iki kişilik, iki telefonla oynanan burç strateji oyunu.

**Oyna:** https://yalcinkayad.github.io/kader-masasi/

- 7 evi ilk alan ya da gizli görevini ilk bitiren kazanır, süre 12 tur.
- İki telefon, ücretsiz herkese açık MQTT aracıları (EMQX, HiveMQ, Mosquitto) üzerinden bağlanır. Mesajlar oda koduyla şifrelenir, oyun için hesap gerekmez.
- Tek telefon, telefona karşı oyun ve alıştırma turu internetsiz de çalışır.
- `engine.js` kurallar, `bot.js` bilgisayar oyuncu, `net.js` bağlantı, `art.js` çizim ve ses, `ui.js` ekranlar.
- Denge, bilgisayar oyuncuların birbirine karşı oynadığı on binlerce oyunla ölçüldü (`olcum/`).

Yazı tipleri Yeseva One ve Onest, SIL Open Font License ile kullanılıyor.
