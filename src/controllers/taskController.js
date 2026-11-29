const taskService = require('../services/taskService');
const { successResponse } = require('../utils/responseHelper');

const createTask = (req, res, next) => {
  try {
    const task = taskService.createTask(req.body);
    return successResponse(res, 201, 'Tugas berhasil dibuat', task);
  } catch (err) {
    return next(err);
  }
};

const getAllTasks = (req, res, next) => {
  try {
    const tasks = taskService.getAllTasks();
    return successResponse(res, 200, 'Berhasil mengambil daftar tugas', tasks);
  } catch (err) {
    return next(err);
  }
};

const getTaskById = (req, res, next) => {
  try {
    const task = taskService.getTaskById(req.params.id);
    return successResponse(res, 200, 'Berhasil mengambil detail tugas', task);
  } catch (err) {
    return next(err);
  }
};

const updateTask = (req, res, next) => {
  try {
    const task = taskService.updateTask(req.params.id, req.body);
    return successResponse(res, 200, 'Tugas berhasil diperbarui', task);
  } catch (err) {
    return next(err);
  }
};

const deleteTask = (req, res, next) => {
  try {
    const deleted = taskService.deleteTask(req.params.id);
    return successResponse(res, 200, 'Tugas berhasil dihapus', deleted);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask
};
