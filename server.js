require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');

const User = require('./models/User');
const Booking = require('./models/Booking');
const { authenticate, authorizeRoles } = require('./middleware/auth');
const swaggerDocument = require('./swagger');

const app = express();
app.use(cors());
app.use(express.json());

// Swagger UI құжаттамасы (/api-docs)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/', (req, res) => {
  res.json({
    service: 'Smart Parking REST API',
    docs: '/api-docs',
    status: 'Running'
  });
});

// ================= 1. АУТЕНТИФИКАЦИЯ =================

// Тіркелу (POST /auth/register)
app.post('/auth/register', async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Барлық өрістерді толтырыңыз.' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Бұл email бұрын тіркелген.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = role === 'Admin' ? 'Admin' : 'User';

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      role: userRole
    });

    res.status(201).json({
      message: 'Пайдаланушы сәтті тіркелді',
      user: { id: user._id, username: user.username, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: 'Сервер қатесі', error: err.message });
  }
});

// Жүйеге кіру (POST /auth/login)
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Email немесе құпиясөз қате.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Email немесе құпиясөз қате.' });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Жүйеге сәтті кірдіңіз',
      token,
      role: user.role
    });
  } catch (err) {
    res.status(500).json({ message: 'Сервер қатесі', error: err.message });
  }
});

// ================= 2. РӨЛДІК РЕСУРСТАР (RBAC) =================

// Брондауларды алу: User — тек өзінікін, Admin — барлығын көреді
app.get('/bookings', authenticate, async (req, res) => {
  try {
    const filter = req.user.role === 'Admin' ? {} : { owner: req.user.id };
    const bookings = await Booking.find(filter).populate('owner', 'username email role');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Деректерді алу қатесі', error: err.message });
  }
});

// Жаңа брондау жасау (User және Admin)
app.post('/bookings', authenticate, async (req, res) => {
  try {
    const { spotNumber, carPlate, hours } = req.body;
    if (!spotNumber || !carPlate || !hours) {
      return res.status(400).json({ message: 'spotNumber, carPlate және hours міндетті.' });
    }

    const booking = await Booking.create({
      spotNumber,
      carPlate,
      hours,
      owner: req.user.id
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: 'Брондау қатесі', error: err.message });
  }
});

// Брондауды өшіру (Тек Admin рөліне — User кірсе 403 қайтарады)
app.delete('/bookings/:id', authenticate, authorizeRoles('Admin'), async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Брондау табылмады (404).' });
    }
    res.json({ message: 'Брондау сәтті өшірілді', deletedId: req.params.id });
  } catch (err) {
    res.status(400).json({ message: 'ID форматы қате', error: err.message });
  }
});

// ================= 3. СЫРТҚЫ API ИНТЕГРАЦИЯСЫ =================

// Сыртқы Open-Meteo API арқылы Алматы ауа райын алу
app.get('/weather', async (req, res) => {
  try {
    const lat = req.query.lat || 43.2389; // Алматы координаттары
    const lon = req.query.lon || 76.8897;

    const response = await axios.get(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`,
      { timeout: 5000 }
    );

    const weather = response.data.current_weather;
    res.json({
      city: 'Almaty',
      temperature_celsius: weather.temperature,
      windspeed_kmh: weather.windspeed,
      parking_advice: weather.temperature < 0
        ? 'Аязды ауа райы: жабық паркинг таңдау ұсынылады.'
        : 'Ауа райы қолайлы: ашық тұрақ орындары қолжетімді.',
      source: 'Open-Meteo External API'
    });
  } catch (err) {
    res.status(502).json({
      message: 'Сыртқы ауа райы сервисі уақытша қолжетімсіз.',
      error: err.message
    });
  }
});

// Деректер қорына қосылу және серверді іске қосу
const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB сәтті қосылды');
    app.listen(PORT, () => console.log(`Сервер http://localhost:${PORT} портында іске қосылды`));
  })
  .catch((err) => console.error('MongoDB қосылу қатесі:', err));