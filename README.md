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

**Araçlar `src/data/cars.csv` dosyasındadır**: 27 marka, 114 model; her model için en çok tercih edilen tek donanım seviyesi. Dosya Excel ile açılıp düzenlenebilir (virgüllü ya da Türkçe Excel'in noktalı virgüllü CSV çıktısı, ondalık virgül dahil okunur).

> Fiyatlar ve teknik değerler **yaklaşık**tır ve güncel fiyat listelerinden alınmamıştır. Yayına almadan önce distribütörlerin resmi fiyat listeleriyle güncelleyin.

| Sütun | Açıklama |
| --- | --- |
| `id` | Benzersiz kimlik; küçük harf, rakam ve tek tire (paylaşım linklerinde kullanılır) |
| `brand`, `model`, `trim`, `year` | Marka, model, donanım, model yılı |
| `body` | `hatchback`, `sedan`, `suv`, `station`, `mpv` |
| `price` | Anahtar teslim liste fiyatı, TL |
| `fuel` / `transmission` | `benzin`, `dizel`, `hibrit`, `elektrik` / `manuel`, `otomatik` |
| `powerHp`, `torqueNm`, `accel`, `topSpeed` | hp, Nm, 0–100 km/s (sn), km/s |
| `consumption` | L/100 km; elektrikli araçta kWh/100 km |
| `rangeKm` | Elektrikli menzil (yalnızca elektrikli araçlarda, zorunlu) |
| `trunkL`, `seats`, `lengthMm`, `widthMm`, `heightMm`, `wheelbaseMm` | Bagaj, koltuk, ölçüler |
| `ncap`, `warrantyYears` | Euro NCAP yıldızı (0 = test yok), garanti yılı |
| `color` | 3D yazının boya rengi, `#rrggbb` |
| `url` | (İsteğe bağlı) modele özel resmi sayfa; boşsa markanın sitesine gidilir |

Hatalı bir satır, `npm test` ve uygulama açılışında satır numarası ve alan adıyla bildirilir.

- Enerji birim fiyatları: `src/data/cars.ts` içinde `ENERGY_PRICES`.
- Resmi siteler: aynı dosyada `BRAND_SITES`. Yeni bir marka eklerseniz buraya da sitesini ekleyin (test bunu denetler). **Adresler elle girilmiştir; yayına almadan önce kontrol edin.**
- 3D yazı fontu yalnızca gereken karakterleri içerir. Verideki yeni bir harf eksikse test uyarır; `node scripts/build-font.mjs <font.otf> src/three/inter-display-bold.json` ile yeniden üretin.

## Teknoloji

Vite · React · TypeScript · three.js / react-three-fiber / drei · Motion
