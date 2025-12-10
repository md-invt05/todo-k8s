# Базовый образ Node.js
FROM node:18-alpine

# Рабочая директория внутри контейнера
WORKDIR /usr/src/app

# Сначала копируем package*.json, чтобы кешировать npm install
COPY app/package*.json ./

# Устанавливаем зависимости
RUN npm install --production

# Копируем исходный код приложения
COPY app/server.js .

# Переменные окружения
ENV PORT=3000

# Открываем порт приложения
EXPOSE 3000

# Команда запуска
CMD ["npm", "start"]

