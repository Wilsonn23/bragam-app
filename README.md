# Tugas II4011 Transformasi Digital

## BRAGAm
<p align="center">
  <img width="256" height="256" alt="image" src="https://github.com/user-attachments/assets/67c48fa1-9d9a-40ad-9834-2c955499b420" />
</p>

Aplikasi *mobile* ini dikembangkan dalam rangka memenuhi Tugas II4011 Transformasi Digital.

**Kelompok 12**

Anggota:
1. Wilson / 18223012
2. Favian Rafi Laftiyanto / 18223036
3. Derick Amadeus Budiono / 18223090
4. Ahmad Aditya Ar Rasyid / 18224023
5. Rezky Muhammad Hafiz B. / 18224033

### A. Deskripsi
BRAGAm adalah aplikasi *mobile* berbasis lokasi (*location-based smart tourism & trip planner*) yang dirancang untuk memandu wisatawan menjelajahi koridor bersejarah Jalan Braga, Kota Bandung.

Proyek ini dibangun untuk mengatasi minimnya informasi kontekstual saat wisatawan berjalan kaki di kawasan Jalan Braga serta memudahkan penyusunan rencana kunjungan (*itinerary*) secara terpadu. Aplikasi ini mengintegrasikan deteksi radius GPS (*geofencing*) secara *real-time* untuk memunculkan informasi destinasi secara otomatis, panduan narasi suara (*audio guide*), rekomendasi tempat berbasis preferensi dan cuaca, navigasi rute antartitik, pencarian destinasi manual dengan kategori atau nama destinasi, histori kunjungan, hingga penyusunan rencana kunjungan (*trip plan*).

### B. Fitur Utama
1. **Eksplorasi Peta & Notifikasi *Geofence* Real-Time**: Peta interaktif koridor Jalan Braga dengan pelacakan GPS *foreground* yang secara otomatis memicu kartu notifikasi *Point of Interest* (POI) beserta mekanisme *cooldown* ketika pengguna memasuki radius destinasi agar notifikasi tidak spam jika terdapat lebih dari satu POI terdekat dalam satu waktu.

2. **Panduan Suara Naratif (*Audio Guide*)**: Pemutar audio terintegrasi pada setiap destinasi yang menyajikan kisah sejarah dan latar belakang budaya tempat-tempat ikonik di Jalan Braga secara imersif.

3. ***Trip Planner* & Navigasi Rute**: Fitur penyusunan daftar kunjungan (*itinerary*), pengaturan ulang urutan destinasi, ringkasan rute perjalanan, serta penunjuk arah menuju lokasi tujuan.

4. **Rekomendasi Destinasi Terpersonalisasi**: Modul rekomendasi yang menyaring dan mengurutkan destinasi wisata maupun kuliner berdasarkan preferensi pengguna serta kondisi cuaca terkini.

5. **Pencarian POI Manual, Informasi Detail POI, Ulasan & *Bookmark***: Halaman profil lengkap untuk setiap destinasi tervalidasi (deskripsi, daftar menu, dan kisaran harga), dilengkapi fitur autentikasi akun, pencarian POI manual dengan nama atau kategori POI, penyimpanan tempat favorit (*bookmark*), riwayat kunjungan, serta pemberian rating dan ulasan.

### C. Technology Stack yang Digunakan
- *Mobile Frontend*: React Native, Expo SDK 58, Expo Router, JavaScript / TypeScript.
- Peta, Lokasi & Multimedia: `react-native-maps`, `expo-location` (*foreground GPS & geofencing*), `expo-audio` (*audio guide player*), `react-native-svg`.
- *Backend & REST API*: Node.js, Express 5, PostgreSQL (Supabase), Swagger UI / OpenAPI 3.0.
- *Dataset*: CSV (`dataset_poi_braga_pb03.csv`), JSON (`pb08-narration-scripts.json`).
- *Testing & Build*: Node.js Test Runner (`node --test`), ESLint, Expo Application Services (EAS Build).

### D. Struktur Repositori
```
├── backend/
│   ├── migrations/
│   │   ├── 20261116_poi_address_approximations.sql
│   │   ├── 20261116_poi_addresses.sql
│   │   ├── 20261121_poi_ratings.sql
│   │   ├── 20261123_user_preferences.sql
│   │   ├── 20261124_sync_poi_rating_columns.sql
│   │   └── 20261127_poi_menu_items.sql
│   ├── routes/
│   │   ├── auth.js
│   │   ├── pois.js
│   │   ├── preferences.js
│   │   ├── ratings.js
│   │   ├── userData.js
│   │   └── users.js
│   ├── seeds/
│   │   ├── poi_menu_items.sql
│   │   └── shared-citywalk-gps.sql
│   ├── tests/
│   ├── .env.example                    // Contoh .env backend
│   ├── API.md
│   ├── openapi.js
│   ├── package.json
│   ├── schema.sql
│   ├── server.js                       // Server lokal (untuk testing lokal)
│   └── session.js
├── data/
│   ├── dataset_poi_braga_pb03.csv      // Dataset Lokal POI BRAGAm
│   ├── pb08-narration-scripts.json     // Script Narasi POI
│   └── README.md
├── mobile/
│   ├── assets/
│   │   ├── audio/                      // Aset Audio POI
│   │   ├── figma/
│   │   ├── pb06/
│   │   └── splash/                     // Aset Gambar Aplikasi BRAGAm
│   ├── scripts/
│   │   └── generate-poi-snapshot.py
│   ├── src/
│   │   ├── app/                        // Algoritma Router dan GPS
│   │   ├── audio/                      // Audio Player
│   │   ├── components/                 // Komponen-komponen Aplikasi BRAGAm
│   │   ├── config/                     // Konfigurasi API (Vercel)
│   │   ├── constants/                  // Nilai-nilai konstan
│   │   ├── hooks/                      // Trigger Geofence dan GPS
│   │   ├── location/                   // Algoritma Geofencing
│   │   ├── poi/                        // Kode Seputar POI
│   │   ├── recommendation/             // Algoritma Rekomendasi
│   │   ├── screens/                    // Layar Aplikasi BRAGAm
│   │   ├── services/                   // Algoritma service pengguna (Login, Preferensi, dll.)
│   │   └── utils/                      // Seputar Navigasi Rute
│   ├── tests/
│   ├── app.json                        // Setting Build APK
│   ├── App.js                          // MainApp Aplikasi BRAGAm
│   ├── eas.json                        // Setting EAS
│   └── package.json
├── DESIGN.md
├── UX-CONTRACT.md
└── README.md
```

### E. Cara Menggunakan Aplikasi
Aplikasi Mobile BRAGAm dapat digunakan pada *device* dengan OS Android dan memerlukan koneksi internet dalam penggunaannya. Berikut tahapan penggunaan Aplikasi BRAGAm:
1. Tekan "BRAGAm v1.1" pada bagian "Release" di repositori ini.
2. Unduh, lalu *install* file "BRAGAm_v1.1.apk" pada *device mobile smartphone* Anda.
3. Nyalakan GPS pada *device* Anda dan pastikan *device* Anda terhubung dengan koneksi internet.
4. Masuk ke Aplikasi BRAGAm.
5. Anda dapat masuk dengan Login (apabila telah memiliki akun) atau Register (apabila belum memiliki akun).
6. Aplikasi BRAGAm siap digunakan untuk jalan-jalan di Jl. Braga!

### F. *Screenshot* Aplikasi

#### *Splash Screen*
<p align="center">
  <img width="260" alt="Splash Screen" src="https://github.com/user-attachments/assets/63a8de24-0387-433d-9822-5ff90e6570a9" />
</p>

#### *Login/Register*
<p align="center">
  <img width="260" alt="Login Screen" src="https://github.com/user-attachments/assets/9ec03f5c-685d-4fa5-8396-3307e07ebeea" />
  <img width="260" alt="Register Screen" src="https://github.com/user-attachments/assets/ba6bc847-641a-4bb4-916f-a72b8e58cb4d" />
</p>

#### *Homescreen*
<p align="center">
  <img width="260" alt="Homescreen 1" src="https://github.com/user-attachments/assets/69935b5e-cb54-430d-8a20-34848695147d" />
  <img width="260" alt="Homescreen 2" src="https://github.com/user-attachments/assets/34eb93c8-11d9-40cf-a8e6-7ec3536ec954" />
</p>

#### *Explore Page*
<p align="center">
  <img width="260" alt="Explore Page" src="https://github.com/user-attachments/assets/a3f94f79-23f0-4cda-b8d6-7a48eabdac43" />
  <img width="260" alt="Single POI Route Navigation" src="https://github.com/user-attachments/assets/f01d2ebd-2434-4b41-a9be-43e12e8e7d9f" />
</p>

#### *Search* POI
<p align="center">
  <img width="260" alt="Search POI" src="https://github.com/user-attachments/assets/67baee6f-c4a9-4d14-b7bc-1c8c186b9823" />
</p>

#### POI *Detail Information*
<p align="center">
  <img width="260" alt="POI Detail 1" src="https://github.com/user-attachments/assets/5ae00709-5531-48d3-b7d8-5ad0105112c5" />
  <img width="260" alt="POI Detail 2" src="https://github.com/user-attachments/assets/11867276-43f0-4011-a751-88466edb87af" />
</p>
<p align="center">
  <img width="260" alt="POI Detail 3" src="https://github.com/user-attachments/assets/6f9c7b17-bf15-43ab-a94a-7dc93d72974a" />
  <img width="260" alt="POI Detail 4" src="https://github.com/user-attachments/assets/cfc823dc-fbe3-4e59-b59a-8a0bf87529a5" />
</p>

#### *Trip Planner/Itinerary Builder Page*
<p align="center">
  <img width="260" alt="Trip Planner 1" src="https://github.com/user-attachments/assets/36815639-4fe5-439c-96f3-c48a1469f9bf" />
  <img width="260" alt="Trip Planner 2" src="https://github.com/user-attachments/assets/b742f66f-33e9-4667-9e98-3235c85916df" />
</p>
<p align="center">
  <img width="260" alt="Trip Planner 3" src="https://github.com/user-attachments/assets/a168a795-3874-40cf-9012-7cf12912b43a" />
  <img width="260" alt="Trip Planner 4" src="https://github.com/user-attachments/assets/bf2b1f51-f70d-45bb-a2d6-6ee6df05dc41" />
</p>

#### *Trip Route Navigation*
<p align="center">
  <img width="260" alt="Trip Route Navigation" src="https://github.com/user-attachments/assets/b4e6426a-d7e0-40e7-83d3-6d99daaa4802" />
</p>

#### Histori Kunjungan
<p align="center">
  <img width="260" alt="POI History" src="https://github.com/user-attachments/assets/ea80af16-ae8f-4d2c-ae40-1695f431adcf" />
</p>

#### Lihat Ulasan
<p align="center">
  <img width="260" alt="Review History" src="https://github.com/user-attachments/assets/52ea32c6-5108-45a1-80f6-e8276a1bd478" />
</p>

#### *Account Setting/Profile*
<p align="center">
  <img width="260" alt="Account Setting and Profile" src="https://github.com/user-attachments/assets/81f90636-8d17-4e04-b0af-44a8af918144" />
</p>
