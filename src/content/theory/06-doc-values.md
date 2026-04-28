# Doc Values: колоночное хранение

> **Исходный код:** `example.docvalues.DocValuesSearchExample`

Doc Values — это колоночное (column-stride) хранение значений полей, оптимизированное
для операций, которые обращаются к одному полю для всех документов: сортировка,
агрегации, пользовательский скоринг.

## Сравнение типов хранения

| Характеристика | Indexed (Postings) | Stored Fields | Doc Values |
|---------------|--------------------|---------------|------------|
| **Организация** | term → docs | doc → fields | field → docs |
| **Сильная сторона** | Поиск по терму | Извлечение полей документа | Сортировка, агрегации |
| **Типичное использование** | Полнотекстовый поиск | Отображение результатов | ORDER BY, GROUP BY |

## Типы Doc Values

| Тип | Описание |
|-----|----------|
| `NumericDocValuesField` | Одно числовое значение на документ |
| `SortedNumericDocValuesField` | Несколько числовых значений (или одно, с сортировкой) |
| `SortedDocValuesField` | Одно строковое значение |
| `SortedSetDocValuesField` | Множество строковых значений |
| `BinaryDocValuesField` | Произвольные байты |

## Пример: сортировка по числовому полю

```java
// При индексации: два поля для одного значения
doc.add(new IntPoint("order", i));                          // для range-запросов
doc.add(new SortedNumericDocValuesField("order", i));       // для сортировки

// При поиске: сортировка по doc values
TopDocs topDocs = searcher.search(query, 10,
    new Sort(new SortedNumericSortField("order", Type.INT, true)));
```

## IndexOrDocValuesQuery — оптимизация

Lucene может выбрать наиболее эффективную стратегию выполнения запроса автоматически:

```java
Query pointQuery = IntPoint.newRangeQuery("order", 5, 18);
Query dvQuery = SortedNumericDocValuesField.newSlowRangeQuery("order", 5, 18);
IndexOrDocValuesQuery optimized = new IndexOrDocValuesQuery(pointQuery, dvQuery);
```

Если диапазон охватывает мало документов — используется point-индекс.
Если запрос комбинируется с другим AND-условием, которое и так сильно фильтрует —
используются doc values (последовательный проход по небольшому числу документов).

## Чтение Doc Values

```java
SortedNumericDocValues dv = MultiDocValues.getSortedNumericValues(reader, "order");
if (dv.advanceExact(docId)) {
    for (int i = 0; i < dv.docValueCount(); i++) {
        long value = dv.nextValue();
    }
}
```

## Что попробовать

- Измените порядок сортировки (уберите `true` — обратную сортировку — из `SortedNumericSortField`).
- Добавьте строковые Doc Values (`SortedDocValuesField`) и отсортируйте по ним.
