# Portfolio Module 8: Task Management REST API

## 1. Project Overview
**Task Management REST API** adalah layanan backend berbasis **Node.js** dan **Express** yang dirancang untuk mengelola daftar tugas (*task*) melalui kontrak komunikasi REST API berformat JSON. Proyek ini menerapkan seluruh operasi CRUD (**Create, Read All, Read Detail, Update, Delete**), arsitektur kode berlapis yang rapi, validasi input dengan *allowlist field*, penanganan error terpusat dengan status code HTTP yang sesuai, serta penyimpanan *in-memory* menggunakan array dengan ID auto-increment yang stabil.

---

## 2. Project Screenshots

### Gambar 1: Struktur Folder, Daftar Endpoint, Route Modular, dan Entry Point (`app.js`)
![Struktur Proyek dan Entry Point](screenshots/01-struktur-dan-entrypoint.png)
*Keterangan: Menunjukkan pemisahan lapisan proyek (`app.js`, `routes`, `controllers`, `services`, `repositories`, `middlewares`, `utils`), pemetaan 5 endpoint CRUD dengan `express.Router()`, serta konfigurasi entry point yang ramping.*

### Gambar 2: Implementasi Validasi Input, Allowlist Field, dan Error Handling
![Validasi Input dan Error Handling](screenshots/02-validasi-dan-error-handling.png)
*Keterangan: Menunjukkan aturan bisnis dan validasi input pada `taskService.js` (termasuk allowlist field `title`, `description`, `completed`), error handler terpusat 4 parameter pada `errorHandler.js`, serta penyeragaman format JSON di `responseHelper.js`.*

---

## 3. API Testing Evidence

Seluruh endpoint diuji langsung terhadap server Express yang berjalan di `http://localhost:3000` menggunakan `curl -i` dan tes otomatis `node --test`.

| Skenario | Method & Endpoint | Status HTTP | Hasil |
| :--- | :--- | :---: | :--- |
| Create Task | `POST /api/tasks` | `201 Created` | Tugas baru tersimpan dengan ID stabil (`3`) |
| Read All Tasks | `GET /api/tasks` | `200 OK` | Menampilkan seluruh daftar tugas |
| Read Task Detail | `GET /api/tasks/3` | `200 OK` | Menampilkan detail tugas ID `3` |
| Update Task | `PUT /api/tasks/3` | `200 OK` | Memperbarui `title` dan `completed` |
| Delete Task | `DELETE /api/tasks/3` | `200 OK` | Menghapus tugas ID `3` dan mengembalikan data terhapus |
| Input Tidak Valid | `POST /api/tasks` (`title` kosong, `completed` bukan boolean) | `400 Bad Request` | Ditolak dengan daftar pesan validasi di field `errors` |
| Format JSON Rusak | `POST /api/tasks` (payload JSON tidak utuh) | `400 Bad Request` | Ditangani error middleware menjadi JSON rapi |
| Tugas Tidak Ditemukan | `GET /api/tasks/999` | `404 Not Found` | Pesan konsisten bahwa tugas ID `999` tidak ditemukan |
| ID Tidak Valid | `GET /api/tasks/abc` | `400 Bad Request` | Menolak ID non-numerik |
| Endpoint Tidak Dikenal | `GET /api/unknown` | `404 Not Found` | Ditangani `notFoundHandler` dengan format JSON konsisten |

### Gambar 3: Bukti Uji Skenario Berhasil (Create, Read All, Read Detail)
![Bukti Uji Create dan Read](screenshots/03-uji-crud-create-read.png)
*Keterangan: Hasil request `curl -i` untuk `POST /api/tasks` (`201 Created`), `GET /api/tasks` (`200 OK`), dan `GET /api/tasks/3` (`200 OK`) beserta header `Content-Type: application/json` dan body JSON.*

### Gambar 4: Bukti Uji Skenario Berhasil (Update dan Delete Task)
![Bukti Uji Update dan Delete](screenshots/04-uji-crud-update-delete.png)
*Keterangan: Hasil request `curl -i` untuk `PUT /api/tasks/3` (`200 OK`) yang memperbarui judul dan status selesai, serta `DELETE /api/tasks/3` (`200 OK`) untuk menghapus tugas.*

### Gambar 5: Bukti Uji Skenario Gagal (Validasi Input 400 dan Not Found 404)
![Bukti Uji Skenario Gagal](screenshots/05-uji-skenario-gagal.png)
*Keterangan: Hasil request `curl -i` pada 5 skenario gagal: validasi input kosong/salah tipe (`400`), JSON tidak valid (`400`), ID tidak valid (`400`), tugas tidak ditemukan (`404`), dan route tidak dikenal (`404`).*

### Gambar 6: Verifikasi Otomatis Seluruh Skenario (`npm test`)
![Hasil Pengujian Otomatis](screenshots/06-uji-otomatis-node-test.png)
*Keterangan: Hasil eksekusi `node --test` yang memverifikasi 13 skenario (CRUD lengkap, ID tetap stabil pasca penghapusan, proteksi allowlist field, validasi 400, dan penanganan 404) dengan hasil 13 pass dan 0 fail.*

---

## 4. Project Description

### A. Implementasi Fitur CRUD
1. **Create Task (`POST /api/tasks`)**: Membuat tugas baru dengan field `title` (wajib), `description` (opsional, default `""`), dan `completed` (opsional, default `false`). Server menambahkan `id` stabil (auto-increment counter yang tidak dipakai ulang setelah penghapusan), `createdAt`, dan `updatedAt`, lalu mengembalikan status `201 Created`.
2. **Read All Tasks (`GET /api/tasks`)**: Mengembalikan seluruh daftar tugas dari penyimpanan in-memory dalam format array JSON dengan status `200 OK`.
3. **Read Task Detail (`GET /api/tasks/:id`)**: Mengambil satu tugas berdasarkan parameter `id`. Mengembalikan `200 OK` jika ditemukan atau `404 Not Found` jika tidak ada.
4. **Update Task (`PUT /api/tasks/:id`)**: Memperbarui field yang diizinkan pada tugas berdasarkan `id`, memperbarui timestamp `updatedAt`, dan mengembalikan data terbaru dengan status `200 OK`.
5. **Delete Task (`DELETE /api/tasks/:id`)**: Menghapus tugas berdasarkan `id` dan mengembalikan data yang dihapus dengan status `200 OK`.

### B. Validasi Input dan Allowlist Field
- **Validasi ID**: Parameter `:id` diverifikasi dengan pola angka bulat positif (`/^[1-9]\d*$/`). ID non-numerik atau tidak valid langsung ditolak dengan `400 Bad Request`.
- **Validasi Payload**: `title` pada pembuatan wajib berupa string tidak kosong (diproses dengan `.trim()`), `description` harus string, dan `completed` harus boolean. Pada operasi `PUT`, minimal satu field yang valid harus dikirim.
- **Allowlist Field**: Hanya field `title`, `description`, dan `completed` yang diproses dari `req.body`. Properti internal seperti `id`, `createdAt`, atau field asing lainnya diabaikan sehingga client tidak bisa memanipulasi data internal.

### C. Error Handling dan Konsistensi Response
- **Format Respons Seragam**: Seluruh respons sukses memakai struktur `{ status: "success", message, data }`, sedangkan respons error memakai `{ status: "error", message, errors? }` melalui `src/utils/responseHelper.js`.
- **Error Middleware Terpusat**: Dipasang paling akhir di `app.js` dengan 4 parameter `(err, req, res, next)` untuk menangani:
  - Kesalahan parsing JSON (`SyntaxError`) dari `express.json()` -> `400 Bad Request`.
  - Kesalahan domain/validasi (`AppError`) -> `400 Bad Request` atau `404 Not Found`.
  - Endpoint tidak terdaftar (`notFoundHandler`) -> `404 Not Found`.
  - Kesalahan tak terduga -> `500 Internal Server Error` tanpa membocorkan stack trace ke client.
