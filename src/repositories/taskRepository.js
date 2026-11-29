// ponytail: in-memory array sesuai Portfolio Guide; ganti ke database jika butuh persistensi
let nextId = 1;
let tasks = [];

const create = ({ title, description = '', completed = false }) => {
  const now = new Date().toISOString();
  const task = {
    id: nextId++,
    title,
    description,
    completed,
    createdAt: now,
    updatedAt: now
  };
  tasks.push(task);
  return { ...task };
};

const reset = () => {
  nextId = 1;
  tasks = [];
  create({
    title: 'Menyelesaikan modul REST API',
    description: 'Membangun Task Management API dengan Node.js dan Express',
    completed: false
  });
  create({
    title: 'Menguji seluruh endpoint CRUD',
    description: 'Verifikasi skenario berhasil dan gagal menggunakan curl',
    completed: false
  });
};

const findAll = () => tasks.map((task) => ({ ...task }));

const findById = (id) => {
  const task = tasks.find((item) => item.id === id);
  return task ? { ...task } : null;
};

const updateById = (id, updates) => {
  const index = tasks.findIndex((item) => item.id === id);
  if (index === -1) return null;

  tasks[index] = {
    ...tasks[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };

  return { ...tasks[index] };
};

const deleteById = (id) => {
  const index = tasks.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const [removed] = tasks.splice(index, 1);
  return { ...removed };
};

reset();

module.exports = {
  findAll,
  findById,
  create,
  updateById,
  deleteById,
  reset
};
