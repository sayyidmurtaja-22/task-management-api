# Task Management REST API

Proyek portofolio **Module 8: REST API dan Proyek Backend** menggunakan **Node.js** dan **Express**.

## Fitur Utama
- **Create Task** (`POST /api/tasks`)
- **Read All Tasks** (`GET /api/tasks`)
- **Read Task Detail** (`GET /api/tasks/:id`)
- **Update Task** (`PUT /api/tasks/:id`)
- **Delete Task** (`DELETE /api/tasks/:id`)
- Validasi input dan allowlist field (`title`, `description`, `completed`)
- Penanganan error terpusat (`400 Bad Request`, `404 Not Found`, `500 Internal Server Error`) dengan format JSON konsisten
- Penyimpanan in-memory array dengan ID auto-increment stabil

## Struktur Proyek
```text
task-management-api/
├── app.js
├── package.json
├── src/
│   ├── routes/taskRoute.js
│   ├── controllers/taskController.js
│   ├── services/taskService.js
│   ├── repositories/taskRepository.js
│   ├── middlewares/errorHandler.js
│   └── utils/responseHelper.js
├── test/
│   └── api.test.js
└── portfolio/
    ├── PORTFOLIO.md
    ├── portfolio.html
    └── screenshots/
```

## Cara Menjalankan
```bash
npm install
npm start
```
Server berjalan di `http://localhost:3000`.

## Menjalankan Pengujian Otomatis
```bash
npm test
```

## Contoh Pengujian dengan curl
```bash
# 1. Read All Tasks (200)
curl -i http://localhost:3000/api/tasks

# 2. Create Task (201)
curl -i -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Siapkan dokumen portofolio","description":"Ambil screenshot uji API","completed":false}'

# 3. Read Task Detail (200)
curl -i http://localhost:3000/api/tasks/3

# 4. Update Task (200)
curl -i -X PUT http://localhost:3000/api/tasks/3 \
  -H "Content-Type: application/json" \
  -d '{"title":"Dokumen portofolio selesai","completed":true}'

# 5. Delete Task (200)
curl -i -X DELETE http://localhost:3000/api/tasks/3

# 6. Skenario Gagal: Input Tidak Valid (400)
curl -i -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":""}'

# 7. Skenario Gagal: Task Tidak Ditemukan (404)
curl -i http://localhost:3000/api/tasks/999
```

## Dokumen Portofolio
Lihat [portfolio/PORTFOLIO.md](portfolio/PORTFOLIO.md) atau buka [portfolio/portfolio.html](portfolio/portfolio.html) di browser untuk tampilan rapi siap cetak ke PDF.
