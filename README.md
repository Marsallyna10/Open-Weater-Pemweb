# ☀️ Dashboard Cuaca Responsif - Universitas Negeri Jakarta (Pemrograman Web)

**Take Home Assignment #2** | **Mata Kuliah:** Pemrograman Web

Proyek ini adalah implementasi *Weather Dashboard* responsif menggunakan **OpenWeatherMap API**. Aplikasi ini dibangun dengan fokus pada **HTML5 Semantics, CSS3 Mobile-First Design, dan JavaScript Modern** (Fetch API, Async/Await) serta mengintegrasikan *Data Persistence* menggunakan `localStorage`.

## ✨ Fitur Utama (Functional Requirements - FR)

| ID | Fitur | Keterangan | Status |
|---|---|---|---|
| **FR-1** | Cuaca Berdasarkan Lokasi | Menampilkan cuaca saat ini dari Geolocation API. **Fallback ke Rawamangun, Jakarta** (`-6.2000, 106.9000`) jika gagal. Menampilkan waktu setempat (WIB). | ✅ |
| **FR-2** | Fungsi Pencarian Kota | Pencarian kota, *suggestion/autocomplete*, dan *error handling* jika kota tidak ditemukan. | ✅ |
| **FR-3** | Ramalan Cuaca 5 Hari | Menampilkan ramalan 5 hari ke depan dalam **grid responsif**. | ✅ |
| **FR-4** | Data Persistence | Menyimpan preferensi: Satuan suhu (°C/°F), Tema (Dark/Light), Riwayat Pencarian, dan *Cache* data terakhir (*offline view*). | ✅ |
| **FR-5** | Elemen Antarmuka | **Toggle Tema Gelap/Terang**, **Toggle Satuan Celsius/Fahrenheit**, *Loading State*, dan Pesan *Error* yang informatif. | ✅ |
| **Bonus**| Ramalan Per Jam | Menampilkan ramalan cuaca per jam (8 jam ke depan) dalam *scroll view*. | ⭐️ |
| **Bonus**| Sunrise/Sunset | Menampilkan waktu matahari terbit dan terbenam. | ⭐️ |

## ⚙️ Cara Setup & Menjalankan Proyek

Proyek ini murni *frontend* dan dapat dijalankan langsung di browser.

### Prasyarat

* Browser modern (Chrome 90+, Firefox 85+, Safari 14+, Edge 90+).
* API Key OpenWeatherMap (sudah tertanam di `script.js` untuk tugas ini).

### Langkah-Langkah

1.  **Clone Repositori:**
    ```bash
    git clone [URL_REPOSITORI_ANDA]
    cd weather-dashboard-unj
    ```
2.  **Buka di VSCode:**
    ```bash
    code .
    ```
3.  **Jalankan:** Buka file `index.html` langsung di browser Anda (atau gunakan ekstensi **Live Server** di VSCode untuk pengalaman terbaik).
4.  Aplikasi akan otomatis meminta izin Geolocation. Izinkan, atau jika ditolak/gagal, aplikasi akan menampilkan cuaca Rawamangun.

## 📝 Catatan Etika AI (AI Ethics Statement)

Solusi kode ini (**`index.html`**, **`style.css`**, **`script.js`**, dan **`README.md`**) **dibuat/direvisi secara substansial oleh model AI generatif (Google Gemini)** berdasarkan deskripsi tugas yang sangat detail.

* **Transparansi:** Penggunaan AI dilakukan untuk memastikan implementasi yang **profesional, modern, dan memenuhi semua rubrik** dengan standar *best practice* (seperti *mobile-first*, *accessibility*, *async/await*).
* **Peran Mahasiswa:** Tugas Anda adalah **memahami, memverifikasi, menguji, dan memodifikasi** kode ini. Pastikan Anda dapat menjelaskan setiap bagian kode, terutama logika *fallback* Geolocation, *error handling*, penggunaan `localStorage`, dan struktur CSS responsif.
* **Komitmen:** Saya berkomitmen untuk menjamin bahwa kode ini berfungsi penuh dan sesuai dengan semua instruksi teknis yang diberikan.

## 💻 Contoh Pesan Commit Git

Berikut adalah contoh pesan commit yang terstruktur untuk menunjukkan alur kerja yang jelas:

1.  **Inisialisasi Proyek:**
    ```bash
    git commit -m "feat: Inisialisasi struktur proyek dasar (HTML, CSS, JS, README)"
    ```
2.  **Implementasi Geolocation & Fallback:**
    ```bash
    git commit -m "feat(fr-1): Implementasi Geolocation API dan fallback Rawamangun/Cache"
    ```
3.  **Menampilkan Cuaca Saat Ini:**
    ```bash
    git commit -m "feat(fr-1): Render cuaca saat ini, termasuk WIB dan detail"
    ```
4.  **Implementasi Toggle:**
    ```bash
    git commit -m "feat(fr-5, fr-4): Tambahkan toggle tema (dark/light) dan satuan (C/F) dengan persistence"
    ```
5.  **Fungsi Pencarian Kota:**
    ```bash
    git commit -m "feat(fr-2): Implementasi fungsi pencarian kota dengan Geocoding dan autocomplete"
    ```
6.  **Ramalan 5 Hari:**
    ```bash
    git commit -m "feat(fr-3): Implementasi ramalan 5 hari ke depan dalam grid responsif"
    ```
7.  **Data Persistence (Local Storage):**
    ```bash
    git commit -m "feat(fr-4): Kelola riwayat pencarian dan kota favorit menggunakan localStorage"
    ```
8.  **Penyempurnaan Desain:**
    ```bash
    git commit -m "style: Perbaikan styling CSS mobile-first dan memastikan WCAG AA accessibility"
    ```
9.  **Deployment Final:**
    ```bash
    git commit -m "chore(deploy): Persiapan final untuk deployment dan update README.md"
    ```