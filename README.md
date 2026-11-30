# Oyun v20 — Yeniden yapılandırma

Bu sürümde aşağıdaki değişiklikler yapıldı:

- **Kareden Filmi Bil:** Film havuzu 85 kayda çıkarıldı. TMDB film backdropları, Wikimedia Commons ve Openverse yedekli çoklu kaynak sistemiyle farklı kareler sırayla gösterilir; poster/kapak kullanımı hedeflenmez.
- **Hangisi Daha Büyük?:** İki nesneden biri gerçek ölçüsüyle referans olur. Oyuncular diğer nesnenin boyunu kaydırıcıyla ayarlar. En yakın tahmin en yüksek puanı alır.
- **En Nadir Cevap:** Sayısal yükseklik tahmini kaldırıldı. Her tur açık uçlu soru sorulur; daha az tekrarlanan ve daha özgün cevaplar daha fazla puan alır.
- **Ünlü Yüzü Birleştir:** Her turda farklı iki ünlünün fotoğrafı aynı yüz alanında canvas üzerinde harmanlanır; oyuncular birleşimi oluşturan ikiliyi bulur.
- **Yeni oyunlar:** “Bu Hangi Animasyon?” ve “Garip Dünya Rekorları” eklendi.
- **Yeni içerikler:** Animasyon ve rekor oyunlarında 40 soru; temel soru havuzlarında 23 ek içerik ve 85 filmlik film kataloğu eklendi.

## Çalıştırma

```bash
npm install
npm start
```

Node.js 18+ gerekir. Render için `PORT` ortam değişkeni sunucu tarafından kullanılır.

## Test

```bash
npm test
```

v20 testleri; oyun akışı, puanlama, medya yedekleri, yeni içerikler ve sunucu smoke testlerini kapsar.
