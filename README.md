# Tugas II4011 Transformasi Digital

## BRAGAm
Aplikasi *mobile* ini dikembangkan dalam rangka memenuhi Tugas II4011 Transformasi Digital.

**Kelompok 1**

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
#### *Login/Register*
#### *Homescreen*
#### *Explore Page*
#### *Search* POI
#### POI *Detail Information*
#### *Trip Planner/Itinerary Builder Page*
#### *Trip Route Navigation*
#### *Account Setting/Profile*