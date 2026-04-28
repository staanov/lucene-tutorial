# Агрегации: аналитика на больших данных

> **Исходный код:** `example.applications.Aggregations`

Lucene — не только поисковый движок, но и основа аналитических систем
(Elasticsearch, OpenSearch). Этот пример показывает, как реализовать
date histogram — агрегацию с группировкой по временным интервалам — на 10 миллионах документов.

## Архитектура: Collector и CollectorManager

Стандартный поиск собирает top-N документов в priority queue. Агрегации используют
тот же интерфейс `Collector`, но вместо сбора лучших документов считают статистику.

```
Query → Weight → Scorer → DocIdSetIterator
                              ↓
                        LeafCollector.collect(docId)
                              ↓
                     Читаем Doc Values → инкрементируем bucket
```

## Пользовательский Collector

```java
private static class TimeBucketCollector implements Collector {
    private final long[] buckets;

    @Override
    public LeafCollector getLeafCollector(LeafReaderContext context) throws IOException {
        SortedNumericDocValues fieldValues =
            context.reader().getSortedNumericDocValues(fieldName);

        return new LeafCollector() {
            @Override
            public void collect(int docId) throws IOException {
                if (fieldValues.advanceExact(docId)) {
                    long timestamp = fieldValues.nextValue();
                    int bucketIndex = (int)((timestamp - startTime) / bucketSize);
                    buckets[bucketIndex]++;
                }
            }
        };
    }
}
```

## Многопоточность: CollectorManager

`CollectorManager` создаёт отдельный `Collector` для каждого потока, а затем
объединяет результаты в `reduce`:

```java
@Override
public long[] reduce(Collection<TimeBucketCollector> collectors) {
    long[] combined = new long[numBuckets];
    for (TimeBucketCollector c : collectors) {
        for (int i = 0; i < c.getBuckets().length; i++) {
            combined[i] += c.getBuckets()[i];
        }
    }
    return combined;
}
```

## Выполнение

```java
generateDocuments(indexWriter, 10_000_000);  // 10 млн документов

Query query = new TermQuery(new Term("status", "ERROR"));
long[] buckets = search(indexReader, query, collectorManager, 4);  // 4 потока
```

Результат — количество ошибок по часовым бакетам с характерным пиком в середине
временного диапазона.

## Что попробовать

- Измените размер бакета (например, 15 минут вместо 1 часа).
- Добавьте sub-агрегацию — например, подсчёт по статусам внутри каждого бакета.
- Поэкспериментируйте с количеством потоков и числом документов.
