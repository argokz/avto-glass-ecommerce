# 🚗 АвтоСтекло — Интернет-магазин автомобильных стекол

Полнофункциональный e-commerce проект для продажи автомобильных стекол с поддержкой розничных и оптовых продаж, подбором по марке/модели автомобиля и интеграцией с 1C.

## 📋 Стек технологий

### Backend (Medusa.js)
- **Medusa.js 2.0** — headless e-commerce платформа
- **PostgreSQL** — основная база данных
- **Redis** — кэширование и очереди
- **TypeScript** — типизация

### Frontend (Nuxt 3)
- **Nuxt 3** — Vue.js фреймворк с SSR
- **Tailwind CSS** — стилизация
- **Pinia** — state management
- **TypeScript** — типизация

### Инфраструктура
- **Docker Compose** — контейнеризация
- **MeiliSearch** — полнотекстовый поиск
- **MinIO** — хранилище файлов (S3-совместимое)

## 🚀 Быстрый старт

### Требования
- Node.js >= 20
- Docker & Docker Compose
- pnpm (рекомендуется) или npm

### 1. Клонируйте репозиторий

```bash
git clone <repository-url>
cd avto-glass-ecommerce
```

### 2. Настройте переменные окружения

```bash
cp env.example .env
# Отредактируйте .env файл
```

### 3. Запустите Docker контейнеры

```bash
docker-compose up -d
```

Это запустит:
- PostgreSQL (порт 5432)
- Redis (порт 6379)
- MeiliSearch (порт 7700)
- MinIO (порты 9000, 9001)

### 4. Установите зависимости и запустите Backend

```bash
cd backend
pnpm install
pnpm run migration:run
pnpm run seed # Опционально: заполнить тестовыми данными
pnpm run dev
```

Backend будет доступен на `http://localhost:9000`

### 5. Установите зависимости и запустите Frontend

```bash
cd frontend
pnpm install
pnpm run dev
```

Frontend будет доступен на `http://localhost:3000`

## 🪟 Windows server Docker (для разработки с Mac)

Если вы хотите поднять инфраструктуру (PostgreSQL/Redis/MeiliSearch/MinIO) на Windows сервере, а разработку вести на Mac, используйте файл `docker-compose.win.yml`.

### Запуск на Windows

```bash
# В каталоге проекта на Windows
docker compose -f docker-compose.win.yml up -d
```

По умолчанию Postgres публикуется на **5433** (так как 5432 и 5440 заняты).

### Подключение с Mac

В своём `.env` на Mac укажите:

```env
DATABASE_URL=postgres://medusa:medusa_password@145.249.247.138:5433/avtoglass
REDIS_URL=redis://145.249.247.138:6379
MEILI_HOST=http://145.249.247.138:7700
S3_URL=http://145.249.247.138:9000
```

### Безопасность (важно)

Если Windows сервер публичный, **не оставляйте порты открытыми для всех**:
- ограничьте входящие подключения firewall’ом (разрешите только ваш IP/VPN), или
- поднимайте сервисы на `BIND_IP=127.0.0.1` и подключайтесь с Mac через SSH-туннель.

## 📁 Структура проекта

```
avto-glass-ecommerce/
├── backend/                      # Medusa.js Backend
│   ├── src/
│   │   ├── api/                  # API Routes
│   │   │   ├── store/            # Store API (публичное)
│   │   │   └── admin/            # Admin API (защищённое)
│   │   ├── modules/              # Кастомные модули
│   │   │   ├── car-compatibility/ # Совместимость авто
│   │   │   ├── kaspi-payment/    # Kaspi оплата
│   │   │   └── import-1c/        # Импорт из 1C
│   │   └── admin/                # Кастомизация админки
│   ├── medusa-config.ts
│   └── package.json
│
├── frontend/                     # Nuxt 3 Frontend
│   ├── assets/
│   ├── components/
│   ├── composables/
│   ├── layouts/
│   ├── pages/
│   ├── stores/
│   ├── types/
│   ├── nuxt.config.ts
│   └── package.json
│
├── docker-compose.yml
├── env.example
└── README.md
```

## 🔌 Кастомные модули

### Car Compatibility (Совместимость с авто)
Модуль для привязки товаров к маркам/моделям автомобилей.

**API Endpoints:**
- `GET /store/car-compatibility` — список марок
- `GET /store/car-compatibility/:brandId/models` — модели по марке
- `GET /store/car-compatibility/:brandId/models/:modelId/years` — годы выпуска
- `GET /store/car-compatibility/search` — поиск стёкол по авто

### Kaspi Payment
Интеграция с платёжной системой Kaspi.kz

### Import 1C
Импорт товаров из 1C в форматах:
- CommerceML (XML)
- YAML
- Excel (XLSX, XLS)
- CSV

**API Endpoints:**
- `POST /admin/import-1c` — загрузка файла
- `GET /admin/import-1c/sync` — синхронизация через API 1C

## 🎨 Страницы Frontend

| Страница | URL | Описание |
|----------|-----|----------|
| Главная | `/` | Hero, подбор по авто, категории |
| Каталог | `/catalog` | Список товаров с фильтрами |
| Подбор по авто | `/car-selection` | Выбор марки/модели/года |
| Корзина | `/cart` | Корзина покупок |
| Авторизация | `/auth/login` | Вход в аккаунт |
| Регистрация | `/auth/register` | Создание аккаунта |

## 🔐 Роли пользователей

| Роль | Описание |
|------|----------|
| Гость | Просмотр каталога, розничные цены |
| Розничный клиент | Заказы, личный кабинет |
| Оптовый клиент | Оптовые цены, мин. партии |
| Администратор | Полный доступ |

## 🛠 Разработка

### Команды Backend

```bash
pnpm run dev         # Запуск в dev режиме
pnpm run build       # Сборка
pnpm run start       # Запуск production
pnpm run seed        # Заполнение тестовыми данными
pnpm run migration:run      # Применить миграции
pnpm run migration:generate # Генерация миграции
```

### Команды Frontend

```bash
pnpm run dev      # Запуск dev сервера
pnpm run build    # Сборка для production
pnpm run generate # Статическая генерация
pnpm run preview  # Просмотр сборки
pnpm run lint     # Проверка кода
```

## 📦 Импорт данных из 1C

### Формат YAML

```yaml
products:
  - sku: "FG-TOYOTA-CAMRY-70"
    name: "Лобовое стекло Toyota Camry XV70"
    price: 65000
    wholesale_price: 55000
    glass_type: "front"
    features:
      - "Датчик дождя"
      - "Подогрев"
    compatible_cars:
      - brand: "Toyota"
        model: "Camry"
        year_from: 2018
        year_to: 2024
```

### Формат Excel

| Артикул | Наименование | Цена | Опт.цена | Тип стекла | Остаток |
|---------|--------------|------|----------|------------|---------|
| FG-001 | Лобовое Toyota | 65000 | 55000 | front | 10 |

## 🚢 Deployment

### Production с Docker

```bash
# Сборка образов
docker-compose -f docker-compose.prod.yml build

# Запуск
docker-compose -f docker-compose.prod.yml up -d
```

### Переменные для Production

```env
NODE_ENV=production
DATABASE_URL=postgres://...
REDIS_URL=redis://...
STORE_CORS=https://avtoglass.kz
ADMIN_CORS=https://admin.avtoglass.kz
JWT_SECRET=<secure-random-string>
COOKIE_SECRET=<secure-random-string>
```

## 📄 Лицензия

MIT

## 👥 Контакты

- Email: dev@avtoglass.kz
- Telegram: @avtoglass_dev


