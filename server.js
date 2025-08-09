const express = require('express');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

// Настройка базы данных
const adapter = new FileSync('db.json');
const db = low(adapter);

// Инициализация базы данных
db.defaults({ users: [] }).write();

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Регистрация пользователя
app.post('/register', async (req, res) => {
  const { email, password } = req.body;
  
  if (db.get('users').find({ email }).value()) {
    return res.status(400).json({ error: 'User already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: uuidv4(),
    email,
    password: hashedPassword,
    profile: {
      name: '',
      age: 0,
      profession: '',
      experience: 0,
      education: '',
      sociability: 0,
      hobbies: [],
      value: 0
    },
    friends: [],
    friendRequests: [],
    activities: []
  };

  db.get('users').push(newUser).write();
  res.json({ success: true, userId: newUser.id });
});

// Аутентификация
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.get('users').find({ email }).value();

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  res.json({ success: true, userId: user.id });
});

// Получение данных пользователя
app.get('/user/:id', (req, res) => {
  const user = db.get('users').find({ id: req.params.id }).value();
  if (!user) return res.status(404).json({ error: 'User not found' });
  
  const { password, ...userData } = user;
  res.json(userData);
});

// Обновление профиля
app.put('/profile/:userId', (req, res) => {
  const user = db.get('users').find({ id: req.params.userId });
  if (!user.value()) return res.status(404).json({ error: 'User not found' });

  user.assign({ profile: { ...user.value().profile, ...req.body } }).write();
  res.json({ success: true });
});

// Добавление активности
app.post('/activity/:userId', (req, res) => {
  const user = db.get('users').find({ id: req.params.userId });
  if (!user.value()) return res.status(404).json({ error: 'User not found' });

  const newActivity = {
    id: uuidv4(),
    ...req.body,
    date: new Date().toISOString()
  };

  user.get('activities').push(newActivity).write();
  res.json({ success: true });
});

// Система друзей
app.post('/friends/request', (req, res) => {
  const { fromUserId, toEmail } = req.body;
  const fromUser = db.get('users').find({ id: fromUserId }).value();
  const toUser = db.get('users').find({ email: toEmail }).value();

  if (!fromUser || !toUser) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (toUser.friendRequests.some(req => req.from === fromUserId && req.status === 'pending')) {
    return res.status(400).json({ error: 'Request already sent' });
  }

  db.get('users')
    .find({ email: toEmail })
    .get('friendRequests')
    .push({
      id: uuidv4(),
      from: fromUserId,
      fromEmail: fromUser.email,
      status: 'pending',
      date: new Date().toISOString()
    })
    .write();

  res.json({ success: true });
});

// Подтверждение заявки
app.post('/friends/accept', (req, res) => {
  const { userId, requestId } = req.body;
  const user = db.get('users').find({ id: userId });
  if (!user.value()) return res.status(404).json({ error: 'User not found' });

  const requestIndex = user.get('friendRequests').value()
    .findIndex(req => req.id === requestId && req.status === 'pending');
  
  if (requestIndex === -1) return res.status(404).json({ error: 'Request not found' });

  const request = user.get('friendRequests').value()[requestIndex];
  const friend = db.get('users').find({ id: request.from });
  if (!friend.value()) return res.status(404).json({ error: 'Friend not found' });

  user.get('friendRequests').nth(requestIndex).assign({ status: 'accepted' }).write();
  
  if (!user.get('friends').value().includes(request.from)) {
    user.get('friends').push(request.from).write();
  }
  
  if (!friend.get('friends').value().includes(userId)) {
    friend.get('friends').push(userId).write();
  }

  res.json({ success: true });
});

// Запуск сервера
app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});

// Формула расчета стоимости
function calculateUserValue(profile) {
  let value = 0;
  value += profile.age * 10;
  value += profile.experience * 200;
  
  const educationBonus = {
    'school': 0, 'bachelor': 200, 'master': 300, 'phd': 500
  };
  value += educationBonus[profile.education] || 0;
  
  value += profile.hobbies.length * 100;
  value += profile.sociability * 50;
  return value;
}