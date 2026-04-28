# Поиск по нескольким полям: CombinedFieldQuery

> **Исходный код:** `example.basic.CombinedFieldQueryExample`

Когда поисковый запрос пользователя может относиться к нескольким полям (автор, название,
описание), `CombinedFieldQuery` объединяет частоты термов из всех полей для
единообразного ранжирования.

## Проблема

Если искать `"Rowling Potter magical"` через `BooleanQuery` с отдельными `TermQuery`
по каждому полю, BM25 будет считать term frequency независимо для каждого поля.
Это может давать неожиданные результаты.

## Решение

```java
CombinedFieldQuery.Builder builder = new CombinedFieldQuery.Builder();
builder.addField("author");
builder.addField("title");
builder.addField("description");
builder.addTerm(new BytesRef("Rowling"));
builder.addTerm(new BytesRef("Potter"));
builder.addTerm(new BytesRef("magical"));
Query query = builder.build();
```

`CombinedFieldQuery` суммирует term frequency по указанным полям так, словно
все поля — это одно большое текстовое поле.

## Сравнение подходов

| Подход | Результат для «Rowling Potter magical» |
|--------|---------------------------------------|
| `CombinedFieldQuery` | Score: 0.987 — три терма попали в один документ |
| `BooleanQuery` (SHOULD по каждому полю) | Score: 1.029 — но ранжирование менее предсказуемо |
| Объединённое поле (`combined_field`) | Score: 0.987 — аналогично CombinedFieldQuery |

## Что попробовать

- Добавьте веса полям: `builder.addField("title", 2.0f)` — чтобы совпадения
  в заголовке ценились больше.
