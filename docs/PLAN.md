# План разработки MVP «Lucene Tutorial»

Документ фиксирует согласованный с заказчиком план реализации MVP. Сами требования
описаны в [`ARCHITECTURE.md`](./ARCHITECTURE.md). Реализация будет проводиться в
отдельной сессии — этот файл служит точкой возобновления работы.

## Согласованные решения (итог обсуждения)

| Тема | Решение |
|------|---------|
| Контент теории | Адаптированный markdown, близкий к оригиналу TUTORIAL.md; сокращаем только самые длинные Java-листинги |
| Хранение контента | Markdown-файлы для теории + один JSON для вопросов |
| Проверка ответов | Подсветка зелёным/красным после нажатия «Проверить»; правильный ответ НЕ показывается; повторная проверка возможна |
| Тулчейн фронтенда | Vite + React 18 + TypeScript |
| Стиль | В духе Vimbox от Skyeng по моему вкусу; CSS Modules вручную, без Tailwind |
| Прогресс | Сохраняется в `localStorage` |
| K8s артефакты | Multi-stage Dockerfile + один YAML с `Deployment` + `Service` |
| Тесты | В MVP не пишем (явное решение) |
| Язык интерфейса | Русский |

## 1. Стек и инструментарий

- **Vite + React 18 + TypeScript** — `npm create vite@latest -- --template react-ts`
- **react-router-dom v6** — клиентская маршрутизация SPA
- **react-markdown + remark-gfm** — рендер markdown (включая таблицы)
- **rehype-highlight** + тема highlight.js — подсветка Java-кода
- **CSS Modules** + CSS-переменные для дизайн-токенов
- Импорт markdown-файлов через Vite `?raw` (или `vite-plugin-md` если потребуется большая гибкость)
- **ESLint + Prettier** — базовая проверка качества кода

## 2. Структура репозитория

```
lucene-tutorial/
  src/
    main.tsx
    App.tsx
    router.tsx
    components/
      Layout/         — каркас страницы, навигационные кнопки
      TopicList/      — главная со списком тем
      TheoryPage/     — рендер markdown теории
      QuizPage/       — страница квиза
      QuestionItem/   — один вопрос с <select>
    content/
      topics.ts       — реестр 11 тем: id, slug, title, theoryFile
      theory/
        01-term-query.md
        02-text-analysis.md
        03-boolean-queries.md
        04-index-structure.md
        05-low-level-access.md
        06-doc-values.md
        07-numeric-points.md
        08-combined-fields.md
        09-function-score.md
        10-knn-search.md
        11-aggregations.md
      questions.json  — массив вопросов (3 на тему = 33 шт.)
    hooks/
      useProgress.ts  — работа с localStorage
    styles/
      tokens.css      — CSS-переменные (цвета, отступы, шрифты)
      global.css
    types.ts          — Topic, Question, ProgressState
  public/
  Dockerfile
  nginx.conf
  k8s/manifest.yaml
  package.json
  tsconfig.json
  vite.config.ts
  .eslintrc.cjs
  .prettierrc
  README.md
```

## 3. Маршрутизация

| Путь | Страница |
|------|----------|
| `/` | Список 11 тем с пометками о прохождении |
| `/topic/:slug/theory` | Теория по теме |
| `/topic/:slug/quiz` | Квиз по теме |
| `*` | Редирект на `/` |

## 4. Модели данных

### Topic
```ts
type Topic = {
  id: number;          // 1..11
  slug: string;        // 'term-query', 'text-analysis', ...
  title: string;       // как в "Содержании" TUTORIAL.md
  theoryFile: string;  // относительный путь к md-файлу
};
```

### Question
```ts
type Question = {
  id: string;            // уникальный, напр. 'term-query-1'
  topicId: number;
  text: string;
  options: string[];     // 4 варианта
  correctIndex: number;  // 0..3
};
```

### ProgressState (localStorage, ключ `lucene-tutorial:progress:v1`)
```ts
type ProgressState = {
  completedTopics: string[];  // slug-и тем со 100% правильных ответов
  answers: Record<string, Record<string, number>>;
                              // [topicSlug][questionId] = выбранный optionIndex
  lastResults: Record<string, Record<string, 'correct' | 'wrong'>>;
                              // последний результат проверки
};
```

Версионирование ключа (`v1`) позволяет безболезненно сбросить при смене схемы.

## 5. Контент

### Теория
- 11 markdown-файлов, переписанных близко к соответствующим разделам `/home/hhuser/Projects/not-hh/lucene-university/TUTORIAL.md`
- Сохраняем структуру: «Ключевые понятия» (таблица) → «Пошаговый разбор» → «Что важно запомнить»
- Сокращаем только наиболее длинные Java-листинги до смысловых фрагментов

### Вопросы
- 33 вопроса (3 на каждую тему) в `questions.json`
- 4 варианта ответа на вопрос, single-choice через `<select>`
- Поле `correctIndex` хранит индекс правильного варианта

## 6. UX/UI (в духе Vimbox)

- Светлый фон (`#f7f9fc`), карточка контента по центру, максимальная ширина ~880px, мягкие тени
- Акцентный сине-голубой цвет (`#3b6eea`) для интерактивных элементов
- Sans-serif (Inter / системный стек) для текста, моноширинный (JetBrains Mono / системный) для кода
- Навигационные кнопки фиксированы внизу справа: «Назад к содержанию» (текстовая) + «Назад» + «Далее» (primary)
- На главной — нумерованный список 11 тем с галочкой у пройденных
- На квиз-странице после нажатия «Проверить»: фон вопроса становится зелёным/красным; правильный ответ НЕ показывается; кнопка превращается в «Проверить заново» после изменения любого ответа
- На последней теме «Далее» ведёт на главную; на первой теме «Назад» дизейблится

## 7. Деплой

### Dockerfile (multi-stage)
- **Stage 1** `node:20-alpine`: `npm ci && npm run build` → `/app/dist`
- **Stage 2** `nginx:alpine`: копируем `dist/` в `/usr/share/nginx/html` и кастомный `nginx.conf`; `EXPOSE 48927`

### nginx.conf
- `listen 48927;`
- `try_files $uri $uri/ /index.html;` (SPA-fallback)
- `gzip on;` для текстовых ресурсов

### k8s/manifest.yaml
- `Deployment` с 1 репликой, образ-плейсхолдер `lucene-tutorial:latest`
- `Service` ClusterIP, порт 48927 → containerPort 48927
- `readinessProbe` и `livenessProbe` HTTP GET на `/`
- `resources.requests/limits` с разумными значениями

### README.md
Команды для:
- локального запуска (`npm install`, `npm run dev`)
- сборки (`npm run build`, `npm run preview`)
- сборки образа (`docker build`, `docker run -p 48927:48927`)
- деплоя (`kubectl apply -f k8s/manifest.yaml`)

## 8. Порядок реализации

1. **Скаффолд проекта**: `npm create vite@latest`, базовый `Layout`, роутер с заглушками страниц, навигационные кнопки
2. **Каркас контента**: `topics.ts` с 11 записями + один пробный markdown-файл + рабочий `TheoryPage`
3. **Квиз**: `QuizPage` + `QuestionItem` + логика проверки + переход цвета без показа правильного ответа
4. **Прогресс**: хук `useProgress`, отметки пройдённых тем на главной, восстановление ответов
5. **Стилизация**: токены, оформление в духе Vimbox
6. **Контент теории**: адаптация всех 11 markdown-файлов из TUTORIAL.md
7. **Контент вопросов**: генерация 33 вопросов в `questions.json`
8. **Деплой**: Dockerfile, nginx.conf, k8s/manifest.yaml, README

## 9. Договорённости по «мелочам»

- Язык интерфейса — русский, как в TUTORIAL.md
- Кнопки навигации называются: «Назад к содержанию» / «Назад» / «Далее»
- Кнопка «Назад» на теории первой темы — дизейблится
- Кнопка «Далее» на квизе последней темы — ведёт на главную
- Отдельной кнопки сброса ответов нет: меняешь selection в `<select>` и снова жмёшь «Проверить»

## Точка входа в реализацию

В следующей сессии нужно открыть этот файл и начать с шага 1 раздела «Порядок реализации».
Источник контента: `/home/hhuser/Projects/not-hh/lucene-university/TUTORIAL.md`.
