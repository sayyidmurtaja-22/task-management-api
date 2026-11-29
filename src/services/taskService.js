const taskRepository = require('../repositories/taskRepository');
const { AppError } = require('../utils/responseHelper');

const POSITIVE_INT_PATTERN = /^[1-9]\d*$/;

const parseTaskId = (rawId) => {
  const str = String(rawId);
  if (!POSITIVE_INT_PATTERN.test(str)) {
    throw new AppError(400, 'ID tugas tidak valid', ['ID harus berupa angka bulat positif']);
  }
  return Number(str);
};

const ensureObjectBody = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError(400, 'Input tidak valid', ['Request body harus berupa objek JSON']);
  }
};

const createTask = (body) => {
  ensureObjectBody(body);

  const errors = [];
  const { title, description, completed } = body;

  if (typeof title !== 'string' || title.trim().length === 0) {
    errors.push('Field title wajib diisi dan berupa teks tidak kosong');
  }

  if (description !== undefined && typeof description !== 'string') {
    errors.push('Field description harus berupa teks');
  }

  if (completed !== undefined && typeof completed !== 'boolean') {
    errors.push('Field completed harus berupa boolean (true/false)');
  }

  if (errors.length > 0) {
    throw new AppError(400, 'Validasi input gagal', errors);
  }

  return taskRepository.create({
    title: title.trim(),
    description: description !== undefined ? description.trim() : '',
    completed: completed !== undefined ? completed : false
  });
};

const getAllTasks = () => {
  return taskRepository.findAll();
};

const getTaskById = (rawId) => {
  const id = parseTaskId(rawId);
  const task = taskRepository.findById(id);

  if (!task) {
    throw new AppError(404, `Tugas dengan ID ${id} tidak ditemukan`);
  }

  return task;
};

const updateTask = (rawId, body) => {
  const id = parseTaskId(rawId);
  ensureObjectBody(body);

  const errors = [];
  const updates = {};

  // Allowlist field: hanya title, description, dan completed yang boleh diubah
  if (body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      errors.push('Field title harus berupa teks tidak kosong');
    } else {
      updates.title = body.title.trim();
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      errors.push('Field description harus berupa teks');
    } else {
      updates.description = body.description.trim();
    }
  }

  if (body.completed !== undefined) {
    if (typeof body.completed !== 'boolean') {
      errors.push('Field completed harus berupa boolean (true/false)');
    } else {
      updates.completed = body.completed;
    }
  }

  if (errors.length > 0) {
    throw new AppError(400, 'Validasi input gagal', errors);
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError(400, 'Validasi input gagal', [
      'Minimal satu field valid (title, description, atau completed) harus dikirim'
    ]);
  }

  const updated = taskRepository.updateById(id, updates);
  if (!updated) {
    throw new AppError(404, `Tugas dengan ID ${id} tidak ditemukan`);
  }

  return updated;
};

const deleteTask = (rawId) => {
  const id = parseTaskId(rawId);
  const deleted = taskRepository.deleteById(id);

  if (!deleted) {
    throw new AppError(404, `Tugas dengan ID ${id} tidak ditemukan`);
  }

  return deleted;
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask
};
