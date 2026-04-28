import type { Topic } from '../types';

import theory01 from './theory/01-term-query.md?raw';
import theory02 from './theory/02-text-analysis.md?raw';
import theory03 from './theory/03-boolean-queries.md?raw';
import theory04 from './theory/04-index-structure.md?raw';
import theory05 from './theory/05-low-level-access.md?raw';
import theory06 from './theory/06-doc-values.md?raw';
import theory07 from './theory/07-numeric-points.md?raw';
import theory08 from './theory/08-combined-fields.md?raw';
import theory09 from './theory/09-function-score.md?raw';
import theory10 from './theory/10-knn-search.md?raw';
import theory11 from './theory/11-aggregations.md?raw';

export const topics: Topic[] = [
  {
    id: 1,
    slug: 'term-query',
    title: 'Первый поиск: индексация и TermQuery',
    theory: theory01,
  },
  {
    id: 2,
    slug: 'text-analysis',
    title: 'Анализ текста: как текст становится термами',
    theory: theory02,
  },
  {
    id: 3,
    slug: 'boolean-queries',
    title: 'Булевы запросы: комбинирование условий',
    theory: theory03,
  },
  {
    id: 4,
    slug: 'index-structure',
    title: 'Структура индекса: что лежит на диске',
    theory: theory04,
  },
  {
    id: 5,
    slug: 'low-level-access',
    title: 'Низкоуровневый доступ: TermsEnum и PostingsEnum',
    theory: theory05,
  },
  {
    id: 6,
    slug: 'doc-values',
    title: 'Doc Values: колоночное хранение',
    theory: theory06,
  },
  {
    id: 7,
    slug: 'numeric-points',
    title: 'Числовые поля и диапазонные запросы (Points)',
    theory: theory07,
  },
  {
    id: 8,
    slug: 'combined-fields',
    title: 'Поиск по нескольким полям: CombinedFieldQuery',
    theory: theory08,
  },
  {
    id: 9,
    slug: 'function-score',
    title: 'Пользовательское ранжирование: FunctionScoreQuery',
    theory: theory09,
  },
  {
    id: 10,
    slug: 'knn-search',
    title: 'Векторный поиск (KNN)',
    theory: theory10,
  },
  {
    id: 11,
    slug: 'aggregations',
    title: 'Агрегации: аналитика на больших данных',
    theory: theory11,
  },
];

export const topicBySlug = (slug: string): Topic | undefined =>
  topics.find((t) => t.slug === slug);

export const topicIndexBySlug = (slug: string): number =>
  topics.findIndex((t) => t.slug === slug);
