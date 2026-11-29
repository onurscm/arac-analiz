# Araç Analiz

İhtiyaçlarınıza göre araç öneren ve seçtiğiniz modelleri fiyat ile tüm teknik özellikleriyle yan yana karşılaştıran web uygulaması.

## Özellikler

- **Bana Öner** — 6 adımlık sihirbaz (bütçe, kullanım, yolcu sayısı, kasa tipi, yakıt + evde şarj, öncelikler). Her adımda kaç aracın uyduğu ve öndeki aday canlı 3D önizlemede gösterilir. Sonuçlar uyum puanı ve gerekçelerle listelenir.
- **Karşılaştır** — 3 modele kadar; 20 özellik, satır bazında kazanan vurgusu, oransal çubuklar, “yalnızca farklar” filtresi, 3D yan yana sahne. Araç seçici marka → model olarak gruplanır. Seçim URL'de tutulur (`#karsilastir--corolla--civic`), paylaşılabilir.
- **3D marka ve model adları** — Araç görseli yerine marka ve model adı, aracın boya renginde ekstrüde 3D yazı olarak gösterilir (Inter Display Bold, SIL OFL 1.1; gereken karakterlerle alt kümelenmiş, `scripts/build-font.mjs`). Araç değişince yazı devrilip yenisi kalkar; imleçle hafifçe eğilir. Telefonda karşılaştırılan adlar alt alta dizilir.
- **Resmi satış sitesi** — Öneri kartlarında, karşılaştırma kartlarında ve tablonun sonunda resmi siteye yeni sekmede açılan bağlantı.

## Geliştirme

```bash
npm install
npm run dev      # geliştirme sunucusu
npm test         # öneri motoru birim testleri
npm run build    # üretim derlemesi (dist/)
npm run build:single  # tek HTML dosyası (dist-single/app.html) — telefonda paylaşım için
```

## Veri

- Araçlar: `src/data/cars.ts` — fiyatlar ve değerler **yaklaşık örnek verilerdir**, distribütör fiyat listeleriyle güncellenmelidir.
- Enerji birim fiyatları: aynı dosyada `ENERGY_PRICES`.
- Resmi siteler: aynı dosyada `BRAND_SITES` (markanın resmi Türkiye sitesi). Modele özel doğrulanmış bir sayfa varsa araca `url` alanı eklenir; bağlantı o zaman doğrudan modele gider. **Adresler elle girilmiştir; yayına almadan önce kontrol edin.**

## Teknoloji

Vite · React · TypeScript · three.js / react-three-fiber / drei · Motion
