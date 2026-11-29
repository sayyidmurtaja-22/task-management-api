const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');
const taskRepository = require('../src/repositories/taskRepository');

let server;
let baseUrl;

const request = async (path, options = {}) => {
  const res = await fetch(`${baseUrl}${path}`, options);
  const body = await res.json();
  return { status: res.status, headers: res.headers, body };
};

describe('Task Management REST API', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    taskRepository.reset();
  });

  it('GET / mengembalikan info API dengan status 200', async () => {
    const { status, headers, body } = await request('/');
    assert.equal(status, 200);
    assert.match(headers.get('content-type'), /application\/json/);
    assert.equal(body.status, 'success');
    assert.ok(body.data.endpoints);
  });

  it('GET /api/tasks menampilkan seluruh daftar tugas', async () => {
    const { status, body } = await request('/api/tasks');
    assert.equal(status, 200);
    assert.equal(body.status, 'success');
    assert.equal(body.data.length, 2);
    assert.equal(body.data[0].id, 1);
  });

  it('POST /api/tasks menambahkan tugas baru dengan status 201 dan allowlist field', async () => {
    const { status, body } = await request('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 999,
        role: 'admin',
        title: '  Belajar Express Router  ',
        description: '  Memisahkan route dan controller  ',
        completed: false
      })
    });

    assert.equal(status, 201);
    assert.equal(body.status, 'success');
    assert.equal(body.data.id, 3);
    assert.equal(body.data.title, 'Belajar Express Router');
    assert.equal(body.data.description, 'Memisahkan route dan controller');
    assert.equal(body.data.completed, false);
    assert.equal(body.data.role, undefined);
  });

  it('GET /api/tasks/:id menampilkan detail tugas berdasarkan ID', async () => {
    const { status, body } = await request('/api/tasks/1');
    assert.equal(status, 200);
    assert.equal(body.status, 'success');
    assert.equal(body.data.id, 1);
    assert.equal(body.data.title, 'Menyelesaikan modul REST API');
  });

  it('PUT /api/tasks/:id memperbarui tugas berdasarkan ID dan mengabaikan field di luar allowlist', async () => {
    const { status, body } = await request('/api/tasks/1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: 500,
        title: 'Modul REST API Selesai',
        completed: true,
        isAdmin: true
      })
    });

    assert.equal(status, 200);
    assert.equal(body.status, 'success');
    assert.equal(body.data.id, 1);
    assert.equal(body.data.title, 'Modul REST API Selesai');
    assert.equal(body.data.completed, true);
    assert.equal(body.data.isAdmin, undefined);
  });

  it('DELETE /api/tasks/:id menghapus tugas dan ID baru tetap stabil tidak dipakai ulang', async () => {
    const delRes = await request('/api/tasks/2', { method: 'DELETE' });
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.status, 'success');
    assert.equal(delRes.body.data.id, 2);

    const checkDeleted = await request('/api/tasks/2');
    assert.equal(checkDeleted.status, 404);

    const created = await request('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Tugas setelah penghapusan' })
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.id, 3);
  });

  it('POST /api/tasks tanpa title mengembalikan 400 Bad Request', async () => {
    const { status, body } = await request('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: 'Tanpa judul' })
    });

    assert.equal(status, 400);
    assert.equal(body.status, 'error');
    assert.ok(Array.isArray(body.errors));
  });

  it('POST /api/tasks dengan title kosong dan completed bukan boolean mengembalikan 400', async () => {
    const { status, body } = await request('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '   ', completed: 'ya' })
    });

    assert.equal(status, 400);
    assert.equal(body.status, 'error');
    assert.equal(body.errors.length, 2);
  });

  it('POST /api/tasks dengan format JSON rusak mengembalikan 400', async () => {
    const { status, body } = await request('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{ "title": "Rusak" '
    });

    assert.equal(status, 400);
    assert.equal(body.status, 'error');
    assert.match(body.message, /JSON/i);
  });

  it('GET /api/tasks/:id dengan ID tidak valid mengembalikan 400', async () => {
    const { status, body } = await request('/api/tasks/abc');
    assert.equal(status, 400);
    assert.equal(body.status, 'error');
  });

  it('GET, PUT, dan DELETE untuk ID tidak ditemukan mengembalikan 404', async () => {
    const getRes = await request('/api/tasks/999');
    assert.equal(getRes.status, 404);
    assert.equal(getRes.body.status, 'error');

    const putRes = await request('/api/tasks/999', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Tidak ada' })
    });
    assert.equal(putRes.status, 404);
    assert.equal(putRes.body.status, 'error');

    const delRes = await request('/api/tasks/999', { method: 'DELETE' });
    assert.equal(delRes.status, 404);
    assert.equal(delRes.body.status, 'error');
  });

  it('PUT /api/tasks/:id tanpa field allowlist yang valid mengembalikan 400', async () => {
    const { status, body } = await request('/api/tasks/1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: 100 })
    });

    assert.equal(status, 400);
    assert.equal(body.status, 'error');
  });

  it('Endpoint tidak dikenal mengembalikan 404 dengan format JSON konsisten', async () => {
    const { status, body } = await request('/api/unknown');
    assert.equal(status, 404);
    assert.equal(body.status, 'error');
  });
});
