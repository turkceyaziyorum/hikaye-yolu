# Hikâye Yolu

Tür odaklı hikâye yazma için oyunlaştırılmış, öğrencinin kendi hızında ilerlediği dijital uygulama (1. hafta).

- Beş aşama, haritada beş ada olarak görünür. Bir etkinlik bitmeden sonraki açılmaz.
- Kurulum ya da derleme gerekmez. Düz HTML, CSS ve JavaScript ile yazılmıştır; GitHub Pages'ta doğrudan çalışır.
- Veriler Supabase projesine kaydedilir: `ogdnvneqmcauihwgaiqb`.

## Klasör yapısı

| Dosya | İçerik |
| --- | --- |
| `index.html` | Giriş noktası |
| `css/style.css` | Görünüm |
| `js/config.js` | Supabase adresi ve herkese açık anahtar |
| `js/icerik-hafta1.js` | 1. haftanın etkinlikleri (hikâye metinleri Supabase'te) |
| `js/app.js` | Uygulama motoru (harita, etkinlik türleri, kayıt) |
| `supabase/schema.sql` | Veritabanı şeması |

## Öğrenci ekleme

Öğrenciler ad yerine kodla giriş yapar; veritabanında öğrencinin adı tutulmaz. Kodu eklemek için Supabase panelinde **SQL Editor** açılır ve şu komut çalıştırılır:

```sql
insert into ogrenciler (kod, takma_ad, grup) values
  ('SU-01', 'Ada', 'A'),
  ('SU-02', 'Deniz', 'A');
```

`DENEME1` kodu test içindir.

## Öğretmen için veriler

Etkinlik kayıtları (süre, deneme sayısı, doğru oranı, yardım kullanımı, yanıtlar):

```sql
select o.kod, k.etkinlik, k.sure_sn, k.deneme, k.dogru_orani, k.yardim, k.yanit
from etkinlik_kayitlari k join ogrenciler o on o.id = k.ogrenci_id order by o.kod, k.olusturma;
```

Öğrenci hikâyeleri:

- `yazilar` tablosunda `asama = 4` satırları öğrencinin yazdığı hikâyelerdir.
- `asama = 5` satırları öz değerlendirme listesini ve düzeltme öncesi/sonrası metni içerir.

Öğretmen geri bildirimi şu komutla yazılır:

```sql
update yazilar set ogretmen_geri_bildirim = 'Yıldız 1: … Yıldız 2: … Dilek: …'
where hafta = 1 and asama = 4 and ogrenci_id = (select id from ogrenciler where kod = 'SU-01');
```

Öğrenci uygulamayı bir sonraki açışında haritanın üstünde “Öğretmeninden mektup var!” kartını görür.

## Test modu

Adresin sonuna `?test=1` eklenince bütün etkinlikler açılır.

## GitHub Pages'ta yayımlama

1. GitHub'da yeni bir depo oluşturun, örneğin `hikaye-yolu`.
2. Bu klasördeki dosyaları depoya yükleyin.
3. **Settings → Pages** bölümünde Source olarak `main` dalını ve `/ (root)` klasörünü seçin.
4. Uygulama `https://<kullanıcı-adı>.github.io/hikaye-yolu/` adresinde açılır.

## Hikâye metinleri

Hikâye metinleri (MEB ve Morpa yayınları) telif nedeniyle bu depoda bulunmaz. Supabase'teki `metinler` tablosunda tutulur.

- Uygulama metinleri yalnızca geçerli bir öğrenci koduyla giriş yapıldıktan sonra yükler.
- Yüklenen metinler internet kesilirse kullanılmak üzere cihazda saklanır.
- Bu yüzden depo herkese açık olsa bile metinler herkese açık olmaz.

Yeni haftanın metni SQL Editor'de şöyle eklenir:

```sql
insert into metinler (hafta, anahtar, veri) values (2, 'yeni_hikaye', '{
  "baslik": "…", "kaynak": "…", "gorsel": "📘",
  "paragraflar": ["Birinci paragraf…", "İkinci paragraf…"],
  "sozluk": {"sözcük": {"tr": "Türkçe açıklama", "sv": "isveççe"}}
}');
```

İçerik dosyasındaki `metin: 'yeni_hikaye'` alanı bu `anahtar` değeriyle aynı olmalıdır.

## Bilinen sınırlar

- Sesli okuma tarayıcının Türkçe sesini kullanır. Cihazda Türkçe ses yoksa okuma başka bir dilin sesiyle yapılabilir.
- Resimler şimdilik emoji sahneleridir. İleride gerçek görsellerle değiştirilebilir.
- 3. aşama (birlikte yazma) bu sürümde öğrencinin Damla ile birlikte, rehberli biçimde yazdığı bireysel bir etkinliktir. Sınıfta ortak panoda yapılan sürüm ayrıca planlanabilir.
