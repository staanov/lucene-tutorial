# syntax=docker/dockerfile:1

# === Stage 1: build ===
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci || npm install

COPY . .
RUN npm run build

# === Stage 2: runtime ===
FROM nginx:alpine AS runtime

RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/lucene-tutorial.conf

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 48927

CMD ["nginx", "-g", "daemon off;"]
