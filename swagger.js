const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Smart Parking REST API (СӨЖ №2)',
    version: '1.0.0',
    description: 'JWT аутентификациясы, RBAC рөлдері және сыртқы ауа райы API интеграциясы бар веб-қызмет'
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Жаңа пайдаланушыны тіркеу',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  username: { type: 'string', example: 'arsen' },
                  email: { type: 'string', example: 'arsen@mail.kz' },
                  password: { type: 'string', example: '123456' },
                  role: { type: 'string', example: 'User' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Пайдаланушы сәтті тіркелді' },
          400: { description: 'Қате деректер немесе пайдаланушы бар' }
        }
      }
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Жүйеге кіру және JWT токен алу',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', example: 'arsen@mail.kz' },
                  password: { type: 'string', example: '123456' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Сәтті кіру, JWT токен қайтарылды' },
          401: { description: 'Логин немесе құпиясөз қате' }
        }
      }
    },
    '/bookings': {
      get: {
        tags: ['Bookings (User / Admin)'],
        summary: 'Брондаулар тізімін алу (User — өзінікін, Admin — барлығын)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Брондаулар тізімі' },
          401: { description: 'Авторизация қажет' }
        }
      },
      post: {
        tags: ['Bookings (User / Admin)'],
        summary: 'Жаңа тұрақ орнын брондау',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  spotNumber: { type: 'string', example: 'A-12' },
                  carPlate: { type: 'string', example: '055OQA05' },
                  hours: { type: 'number', example: 3 }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Брондау сәтті жасалды' },
          401: { description: 'Токен жоқ' }
        }
      }
    },
    '/bookings/{id}': {
      delete: {
        tags: ['Bookings (Admin Only)'],
        summary: 'Кез келген брондауды өшіру (Тек Admin рөліне)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
        ],
        responses: {
          200: { description: 'Брондау өшірілді' },
          403: { description: 'Рұқсат жоқ (Тек Admin)' },
          404: { description: 'Брондау табылмады' }
        }
      }
    },
    '/weather': {
      get: {
        tags: ['External Integration'],
        summary: 'Алматыдағы ауа райын сыртқы Open-Meteo API арқылы алу',
        responses: {
          200: { description: 'Ауа райы деректері сәтті алынды' },
          502: { description: 'Сыртқы сервис қолжетімсіз' }
        }
      }
    }
  }
};

module.exports = swaggerDocument;