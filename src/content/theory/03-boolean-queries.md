# Булевы запросы: комбинирование условий

> **Исходный код:** `example.basic.BooleanQueryIntro`

`BooleanQuery` — основной способ комбинирования запросов в Lucene.
Однако он работает не с классической булевой логикой (AND/OR/NOT), а с четырьмя
**унарными** операторами.

## Четыре оператора

| Оператор | Обязательно совпадение? | Влияет на score? | Назначение |
|----------|:-----------------------:|:----------------:|------------|
| `MUST` | Да | Да | «Я ищу именно это» |
| `SHOULD` | Нет* | Да | «Хорошо бы, но необязательно» |
| `FILTER` | Да | **Нет** | «Ограничить выборку, без влияния на ранжирование» |
| `MUST_NOT` | Исключает | **Нет** | «Не показывать такие документы» |

\*Если в запросе нет `MUST`/`FILTER`, то хотя бы один `SHOULD` должен совпасть.

## Примеры (из кода)

В примере создаётся 1000 документов, где текст каждого документа содержит слова-делители
его номера: документ 30 содержит `"one two three five"` (делители: 2, 3, 5).

**AND (MUST + MUST):** все документы, делящиеся на 2 и на 5 (т.е. кратные 10):

```java
BooleanQuery twoAndFive = new BooleanQuery.Builder()
    .add(new TermQuery(new Term("text", "two")), BooleanClause.Occur.MUST)
    .add(new TermQuery(new Term("text", "five")), BooleanClause.Occur.MUST)
    .build();
// Совпадения: 10, 20, 30, 40, ...
```

**NOT (MUST_NOT):** исключить кратные 3:

```java
new BooleanQuery.Builder()
    .add(new TermQuery(new Term("text", "two")), BooleanClause.Occur.MUST)
    .add(new TermQuery(new Term("text", "five")), BooleanClause.Occur.MUST)
    .add(new TermQuery(new Term("text", "three")), BooleanClause.Occur.MUST_NOT)
    .build();
// 10, 20, 40, 50, 70, 80, ... (без 30, 60, 90, ...)
```

**SHOULD (бустинг):** дополнительные очки за кратность 7:

```java
.add(new TermQuery(new Term("text", "seven")), BooleanClause.Occur.SHOULD)
// Документ 70: score = 3.0 (two + five + seven)
// Документ 20: score = 2.0 (two + five)
```

**FILTER (без влияния на score):** `five` фильтрует, но не добавляет очков:

```java
.add(new TermQuery(new Term("text", "five")), BooleanClause.Occur.FILTER)
// Документ 70: score = 2.0 (two + seven), а не 3.0
```

**OR (только SHOULD):** чтобы получить логическое «ИЛИ», нужен `BooleanQuery`
только из `SHOULD`-клауз:

```java
BooleanQuery twoOrSeven = new BooleanQuery.Builder()
    .add(new TermQuery(new Term("text", "two")), BooleanClause.Occur.SHOULD)
    .add(new TermQuery(new Term("text", "seven")), BooleanClause.Occur.SHOULD)
    .build();
// Все кратные 2 ИЛИ 7
```

**Вложенные запросы: (two AND five) OR seven:**

```java
new BooleanQuery.Builder()
    .add(new BooleanQuery.Builder()
            .add(new TermQuery(new Term("text", "two")), BooleanClause.Occur.MUST)
            .add(new TermQuery(new Term("text", "five")), BooleanClause.Occur.MUST)
            .build(), BooleanClause.Occur.SHOULD)
    .add(new TermQuery(new Term("text", "seven")), BooleanClause.Occur.SHOULD)
    .build();
```

## Что попробовать

- Постройте запрос `(three AND seven) NOT two` и проверьте, какие документы совпадут.
- Используйте `setMinimumNumberShouldMatch(2)` с несколькими `SHOULD`-клаузами.
