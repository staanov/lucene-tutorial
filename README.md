# Lucene Tutorial

Интерактивный учебник по Apache Lucene в виде SPA. Содержание разбито на 11 тем,
у каждой темы есть страница теории и страница контрольных вопросов.

Источник материала — `TUTORIAL.md` из проекта `lucene-university` (v10.1.0).

## Стек

- React 18 + TypeScript
- Vite 5
- react-router-dom v6
- react-markdown + remark-gfm + rehype-highlight
- CSS Modules (без UI-библиотек)
- Прогресс пользователя — в `localStorage`

## Локальный запуск

```bash
npm install
npm run dev
```

Дев-сервер по умолчанию слушает порт 5173 (`http://localhost:5173`).

### Production-сборка

```bash
npm run build      # собирает статику в dist/
npm run preview    # запускает встроенный preview-сервер на 0.0.0.0:48927
```

### Линтер и форматирование

```bash
npm run lint
npm run format
```

## Контент

| Файл | Что внутри |
|------|-----------|
| `src/content/topics.ts` | Реестр 11 тем (id, slug, title, ссылка на md-файл теории) |
| `src/content/theory/*.md` | Markdown-файлы теории, по одному на тему |
| `src/content/questions.json` | 33 вопроса (3 на тему): id, topicId, текст, варианты, индекс правильного |

Чтобы добавить или изменить контент:

- **теория**: правится напрямую в `src/content/theory/<NN>-<slug>.md`;
- **вопросы**: правятся в `src/content/questions.json`. Поле `topicId` должно совпадать
  с `id` соответствующей темы;
- **новая тема**: создать markdown-файл в `theory/`, добавить запись в `topics.ts`,
  добавить три записи в `questions.json` с новым `topicId`.

## Прогресс пользователя

Сохраняется в `localStorage` под ключом `lucene-tutorial:progress:v1`. Структура:

```ts
{
  completedTopics: string[];                          // slug-и тем со 100% правильных ответов
  answers: Record<topicSlug, Record<questionId, number>>;
  lastResults: Record<topicSlug, Record<questionId, 'correct' | 'wrong'>>;
}
```

Чтобы сбросить прогресс — очистить ключ через DevTools: `localStorage.removeItem('lucene-tutorial:progress:v1')`.

## Сборка Docker-образа

Multi-stage Dockerfile (`node:20-alpine` для билда, `nginx:alpine` для рантайма).
nginx слушает порт **48927** и отдаёт SPA с fallback на `index.html`.

```bash
docker build -t lucene-tutorial:latest .
docker run --rm -p 48927:48927 lucene-tutorial:latest
```

После запуска — `http://localhost:48927`.

## Деплой в Kubernetes

Манифест в `k8s/manifest.yaml` создаёт `Deployment` (1 реплика) и `Service` (ClusterIP)
на порту 48927.

```bash
# Образ должен быть доступен в кластере (push в registry или загрузка в локальный кластер)
kubectl apply -f k8s/manifest.yaml

# Локальная проверка через port-forward:
kubectl port-forward svc/lucene-tutorial 48927:48927
```

Образ в манифесте указан как `lucene-tutorial:latest` — замените на свой
(`registry.example.com/lucene-tutorial:<tag>`) при деплое.

## Структура репозитория

```
lucene-tutorial/
├── docs/
│   ├── ARCHITECTURE.md         # требования заказчика
│   └── PLAN.md                 # согласованный план MVP
├── k8s/
│   └── manifest.yaml           # Deployment + Service
├── public/
│   └── favicon.svg
├── src/
│   ├── components/             # Layout, TopicList, TheoryPage, QuizPage, QuestionItem
│   ├── content/                # topics.ts + theory/*.md + questions.json
│   ├── hooks/useProgress.ts    # работа с localStorage
│   ├── styles/                 # tokens.css + global.css
│   ├── types.ts
│   ├── router.tsx
│   └── main.tsx
├── Dockerfile
├── nginx.conf
├── package.json
└── vite.config.ts
```
