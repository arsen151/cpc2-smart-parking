const jwt = require('jsonwebtoken');

// 1. Токенді тексеру (401 Unauthorized)
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Токен берілмеген. Жүйеге кіріңіз.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Токен жарамсыз немесе мерзімі өтіп кеткен.' });
  }
};

// 2. Рөлді тексеру (403 Forbidden)
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Қолжетімділік шектелген (403). Тек ${roles.join(', ')} рөліне рұқсат етілген.`
      });
    }
    next();
  };
};

module.exports = { authenticate, authorizeRoles };