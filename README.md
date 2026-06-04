# Restaurant Review App Backend

Bu proje FastAPI ile yazilmis basit bir restoran yorumlama API'sidir.
Veritabani olarak SQLite kullanir.

## Klasor Yapisi

```text
restaurant-review-app/
+-- app/
|   +-- main.py
|   +-- database.py
|   +-- models.py
|   +-- schemas.py
|   +-- auth.py
|   +-- routers/
|       +-- users.py
|       +-- restaurants.py
|       +-- reviews.py
+-- requirements.txt
+-- .env
+-- README.md
```

## Dosyalar

- `app/main.py`: FastAPI uygulamasini baslatir ve router dosyalarini baglar.
- `app/database.py`: SQLite baglantisini, tablo olusturmayi ve basit SQLite guncellemelerini yonetir.
- `app/models.py`: SQLAlchemy tablolarini tanimlar.
- `app/schemas.py`: API'ye gelen ve API'den donen veri sekillerini tanimlar.
- `app/auth.py`: Sifre hashleme, JWT token olusturma ve kullanici dogrulama islemlerini yapar.
- `app/routers/users.py`: Register ve login endpointlerini icerir.
- `app/routers/restaurants.py`: Restaurant ekleme, listeleme ve detay endpointlerini icerir.
- `app/routers/reviews.py`: Restaurant yorumlarini ekleme, listeleme, guncelleme ve silme endpointlerini icerir.

## Ana Endpointler

- `POST /auth/register`: Yeni kullanici olusturur.
- `POST /auth/login`: Giris yapar ve JWT token doner.
- `POST /restaurants`: Yeni restaurant olusturur. Token gerekir.
- `POST /restaurants/{id}/image`: Restaurant fotografi yukler. Token gerekir.
- `GET /restaurants`: Restaurant listesini `average_rating` ve `review_count` ile doner.
- `GET /restaurants/{id}`: Tek restaurant detayini doner.
- `POST /restaurants/{id}/favorite`: Restaurant'i favorilere ekler. Token gerekir.
- `DELETE /restaurants/{id}/favorite`: Restaurant'i favorilerden kaldirir. Token gerekir.
- `GET /me/favorites`: Giris yapan kullanicinin favori restaurantlarini listeler. Token gerekir.
- `POST /restaurants/{id}/reviews`: Restaurant icin yorum ekler. Token gerekir.
- `GET /restaurants/{id}/reviews`: Restaurant yorumlarini listeler.
- `PUT /reviews/{id}`: Kendi yorumunu gunceller. Token gerekir.
- `DELETE /reviews/{id}`: Kendi yorumunu siler. Token gerekir.
- `GET /auth/me`: Giris yapan kullaniciyi ve `is_admin` bilgisini doner.
- `GET /admin/reviews`: Tum yorumlari admin panel icin listeler. Admin token gerekir.
- `GET /admin`: Frontend admin panel sayfasidir.

## Restaurant Filtreleme ve Siralama Ornekleri

Restoran adinda arama:

```text
http://127.0.0.1:8000/restaurants?search=kebab
```

Sehre gore filtreleme:

```text
http://127.0.0.1:8000/restaurants?city=Istanbul
```

Mutfak turune gore filtreleme:

```text
http://127.0.0.1:8000/restaurants?cuisine_type=Turkish
```

Minimum puana gore filtreleme:

```text
http://127.0.0.1:8000/restaurants?min_rating=4
```

Puana gore siralama:

```text
http://127.0.0.1:8000/restaurants?sort_by=rating
```

Yorum sayisina gore siralama:

```text
http://127.0.0.1:8000/restaurants?sort_by=review_count
```

En yeni restoranlari once gosterme:

```text
http://127.0.0.1:8000/restaurants?sort_by=newest
```

Filtreleri birlikte kullanma:

```text
http://127.0.0.1:8000/restaurants?city=Istanbul&cuisine_type=Turkish&min_rating=4&sort_by=rating
```

## Local Development

Backend icin birinci terminal:

```powershell
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

Backend adresleri:

```text
http://127.0.0.1:8000
http://127.0.0.1:8000/docs
```

Frontend icin ikinci terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Frontend adresi:

```text
http://localhost:3000
```

Not: Backend ve frontend ayni anda acik kalmali.

## Test Komutlari

Backend:

```powershell
python -m compileall app tests
pytest -q
```

Frontend:

```powershell
cd frontend
npm.cmd run build
```

## Token Alma ve Swagger Authorize Kullanimi

1. Swagger'da `POST /auth/register` endpointini ac.
2. Asagidaki gibi bir kullanici olustur:

```json
{
  "username": "demo",
  "email": "demo@example.com",
  "password": "secret123"
}
```

3. Swagger'da sag ustteki `Authorize` butonuna tikla.
4. Acilan formda:
   - `username`: `demo`
   - `password`: `secret123`
5. `Authorize` butonuna bas.
6. Artik kilitli endpointleri kullanabilirsin:
   - `POST /restaurants`
   - `POST /restaurants/{id}/reviews`
   - `PUT /reviews/{id}`
   - `DELETE /reviews/{id}`

Not: Bir kullanici ayni restorana sadece bir yorum yapabilir.

## Restaurant Fotograf Yukleme

Frontend'de `Restoran Ekle` sayfasinda fotograf secersen once onizleme gorunur.
Form kaydedilince restaurant olusturulur, sonra fotograf backend'e yuklenir.

Backend fotografi `uploads/` klasorune kaydeder ve restaurant icin `image_url`
alanini doldurur.

Fotograf yoksa frontend varsayilan restoran gorselini kullanir:

```text
frontend/public/default-restaurant.svg
```

## Favoriler Kullanimi

Favoriler sistemi sadece giris yapan kullanicilar icindir. Frontend'de restoran
kartlarindaki `Favori` butonuna veya restoran detay sayfasindaki favori butonuna
basarak restoran favorilere eklenir ya da favorilerden kaldirilir.

Favorilerim sayfasi:

```text
http://localhost:3000/favorites
```

Backend endpointleri:

```text
POST http://127.0.0.1:8000/restaurants/1/favorite
DELETE http://127.0.0.1:8000/restaurants/1/favorite
GET http://127.0.0.1:8000/me/favorites
```

Bu endpointlerin hepsinde JWT token gerekir. Swagger'da once `Authorize`
butonuyla giris yap, sonra bu endpointleri dene.

## Harita Kullanimi

Restaurant kaydinda `latitude` ve `longitude` alanlari opsiyoneldir. Bu alanlari
doldurursan frontend haritada restoranin konumunu gosterir.

Ornek koordinatlar:

```json
{
  "latitude": 41.0082,
  "longitude": 28.9784
}
```

Frontend'de:

- Ana sayfada restoranlarin konumlarini gosteren kucuk bir harita vardir.
- Restoran detay sayfasinda tek restoran icin harita gorunur.
- Marker'a tiklayinca restoran adi ve ortalama puani gorunur.

Harita icin `leaflet` ve `react-leaflet` kullanilir. Next.js SSR hatasi
olmamasi icin harita componenti client-side dynamic import ile yuklenir.

## Deploy Hazirligi

Production'da `.env` dosyasini GitHub'a yukleme. Bunun yerine hosting panelinde
environment variable olarak gir.

Backend icin gerekli env degerleri:

```text
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DB_NAME
SECRET_KEY=uzun-rastgele-guvenli-bir-deger
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
CORS_ORIGINS=https://frontend-domainin.vercel.app
```

Frontend icin gerekli env degeri:

```text
NEXT_PUBLIC_API_URL=https://backend-domainin.onrender.com
```

### Backend Render

1. Render'da yeni bir Web Service olustur.
2. Repository olarak bu projeyi sec.
3. Build command:

```text
pip install -r requirements.txt
```

4. Start command:

```text
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

5. Render Environment bolumune `DATABASE_URL`, `SECRET_KEY`,
   `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES` ve `CORS_ORIGINS` ekle.

Bu projede ayrica `render.yaml` dosyasi vardir. Render Blueprint kullanirsan
build command, start command ve env anahtarlari bu dosyadan okunabilir.

### Database PostgreSQL

Render'da PostgreSQL database olusturup verilen connection string'i backend
`DATABASE_URL` olarak kullanabilirsin. SQLite local gelistirme icin kalir,
production'da PostgreSQL kullanmak daha dogrudur.

Render bazen URL'i `postgres://...` olarak verir. Backend bunu otomatik olarak
SQLAlchemy'nin bekledigi `postgresql://...` formatina cevirir.

### Frontend Vercel

1. Vercel'de frontend klasorunu deploy et.
2. Root directory olarak `frontend` sec.
3. Build command varsayilan olarak kalabilir:

```text
npm run build
```

4. Environment Variables bolumune sunu ekle:

```text
NEXT_PUBLIC_API_URL=https://backend-domainin.onrender.com
```

5. Backend'deki `CORS_ORIGINS` degerine Vercel domainini ekle.

Ornek:

```text
CORS_ORIGINS=https://senin-projen.vercel.app
```

### Guvenlik Notlari

- `SECRET_KEY` kesinlikle `change-this-secret-key` gibi tahmin edilebilir bir
  deger olmamali.
- Upload endpointi sadece JPG, PNG, WEBP ve GIF kabul eder.
- Maksimum upload boyutu 2 MB'dir.
- Admin endpointleri admin olmayan kullanicilara kapali kalir.

## Admin Kullanimi

Admin kullanicilar restoran silebilir ve herhangi bir yorumu silebilir.
Normal kullanicilar restoran silemez; sadece kendi yorumlarini silebilir.

Bir kullaniciyi admin yapmak icin once register olustur, sonra terminalde:

```powershell
$env:ADMIN_USERNAME="KULLANICI_ADI"
.\.venv\Scripts\python.exe -c "import os; from app.database import SessionLocal; from app.models import User; db=SessionLocal(); username=os.environ['ADMIN_USERNAME']; user=db.query(User).filter(User.username==username).first(); assert user is not None, 'Kullanici bulunamadi'; user.is_admin=True; db.commit(); db.close(); print(f'{username} admin yapildi')"
```

Sonra frontend'de giris yap ve admin panelini ac:

```text
http://localhost:3000/admin
```

## Manuel Token Alma

Swagger yerine terminalden token almak istersen:

```powershell
Invoke-RestMethod -Uri http://127.0.0.1:8000/auth/login -Method Post -Body "username=demo&password=secret123" -ContentType "application/x-www-form-urlencoded"
```

Donen `access_token` degeri JWT token'dir. Korumali endpointlerde su header ile kullanilir:

```text
Authorization: Bearer TOKEN_DEGERI
```

## GitHub'a Yukleme

GitHub'da bos bir repository olustur. Sonra proje klasorunde su komutlari sirayla
calistir:

```powershell
git init
git add .
git commit -m "Initial restaurant review app"
git branch -M main
git remote add origin https://github.com/KULLANICI_ADIN/REPO_ADIN.git
git push -u origin main
```

`git add .` komutu `.gitignore` dosyasina uyar. Yani `.env`,
`restaurant_review.db`, `frontend/node_modules`, `frontend/.next` ve upload
dosyalari GitHub'a yuklenmez.
