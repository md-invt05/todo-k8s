const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Порт приложения
const PORT = process.env.PORT || 3000;

// Строка подключения к MongoDB (по умолчанию на сервис mongo в k8s)
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://mongo:27017/todosdb';

// Middleware
app.use(cors());
app.use(express.json());

// Подключение к MongoDB через mongoose
mongoose
  .connect(MONGODB_URI, {
    // новые параметры для драйвера
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => {
    console.log('✅ Connected to MongoDB');
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1); // завершаем приложение, если не удалось подключиться
  });

// Схема и модель Todo
const todoSchema = new mongoose.Schema({
  title: { type: String, required: true },   // текст задачи
  completed: { type: Boolean, default: false }, // выполнена ли
  createdAt: { type: Date, default: Date.now }  // дата создания
});

const Todo = mongoose.model('Todo', todoSchema);

// Вспомогательная функция проверки ObjectId
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// ---------- REST API ----------

// GET /todos — получить список задач
app.get('/todos', async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) {
    console.error('Error in GET /todos:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// POST /todos — создать новую задачу
app.post('/todos', async (req, res) => {
  try {
    const { title } = req.body;

    if (!title || typeof title !== 'string') {
      return res
        .status(400)
        .json({ message: 'Field "title" is required and must be a string' });
    }

    const todo = new Todo({ title });
    const saved = await todo.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('Error in POST /todos:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// GET /todos/:id — получить задачу по id
app.get('/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid id format' });
    }

    const todo = await Todo.findById(id);
    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.json(todo);
  } catch (err) {
    console.error('Error in GET /todos/:id:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// PUT /todos/:id — обновить задачу
app.put('/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid id format' });
    }

    const { title, completed } = req.body;

    const update = {};
    if (typeof title === 'string') {
      update.title = title;
    }
    if (typeof completed === 'boolean') {
      update.completed = completed;
    }

    const updated = await Todo.findByIdAndUpdate(id, update, {
      new: true
    });

    if (!updated) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.json(updated);
  } catch (err) {
    console.error('Error in PUT /todos/:id:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE /todos/:id — удалить задачу
app.delete('/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid id format' });
    }

    const deleted = await Todo.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.json({ message: 'Todo deleted successfully' });
  } catch (err) {
    console.error('Error in DELETE /todos/:id:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Запуск HTTP-сервера
app.listen(PORT, () => {
  console.log(`🚀 TODO API is running on port ${PORT}`);
});

