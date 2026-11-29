const express = require('express');
const taskRoutes = require('./src/routes/taskRoute');
const { notFoundHandler, errorHandler } = require('./src/middlewares/errorHandler');
const { successResponse } = require('./src/utils/responseHelper');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Root endpoint
app.get('/', (req, res) => {
  return successResponse(res, 200, 'Task Management REST API aktif dan siap digunakan', {
    endpoints: {
      createTask: 'POST /api/tasks',
      readAllTasks: 'GET /api/tasks',
      readTaskDetail: 'GET /api/tasks/:id',
      updateTask: 'PUT /api/tasks/:id',
      deleteTask: 'DELETE /api/tasks/:id'
    }
  });
});

// Pendaftaran route modular
app.use('/api/tasks', taskRoutes);

// 404 dan error handling middleware (dipasang paling akhir)
app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server berjalan pada http://localhost:${PORT}`);
  });
}

module.exports = app;
