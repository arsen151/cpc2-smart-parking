# Smart Parking REST API (СӨЖ №2)

Node.js және Express.js негізінде әзірленген, JWT аутентификациясы, рөлдік қолжетімділік (RBAC), Swagger құжаттамасы және сыртқы Open-Meteo API интеграциясы бар REST API веб-қызметі.

## Іске қосу нұсқаулығы
1. Тәуелділіктерді орнату: `npm install`
2. `.env` файлына `PORT`, `MONGO_URI`, `JWT_SECRET` мәндерін енгізу.
3. Серверді қосу: `node server.js`
4. Swagger құжаттамасы: `http://localhost:5000/api-docs`