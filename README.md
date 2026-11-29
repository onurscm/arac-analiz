# Araç Analiz

İhtiyaçlarınıza göre araç öneren ve seçtiğiniz modelleri fiyat ile tüm teknik özellikleriyle yan yana karşılaştıran web uygulaması.

## Özellikler

- **Bana Öner** — 6 adımlık sihirbaz (bütçe, kullanım, yolcu sayısı, kasa tipi, yakıt + evde şarj, öncelikler). Her adımda kaç aracın uyduğu ve öndeki aday canlı 3D önizlemede gösterilir. Sonuçlar uyum puanı ve gerekçelerle listelenir.
- **Karşılaştır** — 3 modele kadar; 20 özellik, satır bazında kazanan vurgusu, oransal çubuklar, “yalnızca farklar” filtresi, 3D yan yana sahne. Seçim URL'de tutulur (`#/karsilastir?ids=corolla,civic`), paylaşılabilir.
- **3D** — Araçlar her modelin gerçek uzunluk/genişlik/yükseklik/aks mesafesinden prosedürel üretilir, kasa tipleri arasında yumuşakça dönüşür. Sürükleyerek döndürülebilir (ataletli).
- **Fotoğraflar** — Tarayıcıda çalışma anında Wikipedia/Wikimedia API'sinden çekilir (serbest lisanslı, atıflı). Bulunamazsa 3D model gösterilir.

## Geliştirme

```bash
npm install
npm run dev      # geliştirme sunucusu
npm test         # öneri motoru birim testleri
npm run build    # üretim derlemesi (dist/)
```

## Veri

- Araçlar: `src/data/cars.ts` — fiyatlar ve değerler **yaklaşık örnek verilerdir**, distribütör fiyat listeleriyle güncellenmelidir.
- Enerji birim fiyatları: aynı dosyada `ENERGY_PRICES`.
- Görsel kaynağı: her araçta `wiki` (İngilizce Wikipedia makale başlığı). Kullanım hakkınız olan bir görsel varsa `imageUrl` ile doğrudan verebilirsiniz.

## Teknoloji

Vite · React · TypeScript · three.js / react-three-fiber / drei · Motion
