# 🎁 Розыгрыш подарков

Простое веб-приложение для проведения розыгрышей в реальном времени.

## 🚀 Быстрый старт

### Локально
```bash
# Установка зависимостей
npm install

# Запуск
npm start
```

Откройте http://localhost:3000

## 🌐 Деплой на домен

### Вариант 1: VPS/Хостинг (рекомендуется)

1. **Загрузите файлы на сервер:**
   ```bash
   # Через SSH
   scp -r giveaway/ user@your-server:/home/user/
   
   # Или через FTP/SFTP
   ```

2. **На сервере:**
   ```bash
   cd /home/user/giveaway
   npm install
   
   # Создайте .env файл
   echo "ADMIN_KEY=your_secure_key_here" > .env
   echo "PORT=3000" >> .env
   
   # Запустите через PM2 (для автозапуска)
   npm install -g pm2
   pm2 start server.js --name "giveaway"
   pm2 startup
   pm2 save
   ```

3. **Настройте Nginx (прокси):**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

4. **SSL сертификат (Let's Encrypt):**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

### Вариант 2: Heroku

1. **Установите Heroku CLI**
2. **Создайте приложение:**
   ```bash
   heroku create your-giveaway-app
   heroku config:set ADMIN_KEY=your_secure_key_here
   git add .
   git commit -m "Initial commit"
   git push heroku main
   ```

### Вариант 3: Railway

1. **Подключите GitHub репозиторий**
2. **Добавьте переменные окружения:**
   - `ADMIN_KEY=your_secure_key_here`
   - `PORT=3000` (автоматически)

### Вариант 4: Render

1. **Создайте новый Web Service**
2. **Подключите GitHub репозиторий**
3. **Настройте:**
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment Variables: `ADMIN_KEY=your_secure_key_here`

### Вариант 5: Vercel

1. **Установите Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Создайте vercel.json:**
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "server.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "server.js"
       }
     ]
   }
   ```

3. **Деплой:**
   ```bash
   vercel
   vercel --prod
   ```

## 🔧 Настройка

### Переменные окружения

Создайте файл `.env`:

```env
# Порт (по умолчанию 3000)
PORT=3000

# Ключ администратора (обязательно измените!)
ADMIN_KEY=your_secure_key_here
```

### Безопасность

1. **Обязательно измените ADMIN_KEY** на случайную строку
2. **Используйте HTTPS** в продакшене
3. **Настройте файрвол** на сервере
4. **Регулярно обновляйте** зависимости

## 📱 Использование

### Для участников
- Откройте главную страницу
- Введите имя
- Нажмите "Участвовать"

### Для организатора
- Откройте `/admin.html`
- Введите ключ администратора
- Управляйте розыгрышем:
  - Открыть/закрыть регистрацию
  - Выбрать случайного победителя
  - Удалить участников
  - Сбросить розыгрыш

## 🛠 Технологии

- **Backend:** Node.js + Express + Socket.IO
- **Frontend:** Vanilla JavaScript + CSS3
- **Real-time:** WebSocket соединения

## 📝 Лицензия

MIT License
