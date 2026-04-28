# Пользовательское ранжирование: FunctionScoreQuery

> **Исходный код:** `example.advanced.FunctionQuerySearchExample`

Иногда BM25-оценка не подходит, и нужно ранжировать по другому критерию — например,
по численному рейтингу, дате или популярности.

## Замена формулы ранжирования

```java
TermQuery termQuery = new TermQuery(new Term("text", "fox"));

// Вместо BM25 — использовать значение из FloatDocValuesField
FunctionScoreQuery query = new FunctionScoreQuery(
    termQuery,
    DoubleValuesSource.fromFloatField("floatDocValuesField")
);
```

Базовый запрос (`termQuery`) определяет, какие документы совпадают.
`DoubleValuesSource` определяет, как вычисляется score для каждого совпавшего документа.

## Пример

Документы содержат поле `floatDocValuesField` со значениями 0, 1, 2, 3.
Два документа содержат слово `fox` — с оценками 2.0 и 3.0.
Результат: документ с оценкой 3.0 идёт первым, потому что значение его `floatDocValuesField`
выше.

## Источники значений для ранжирования

`DoubleValuesSource` может работать с:

- `FloatDocValuesField` / `NumericDocValuesField` — числовые doc values
- `FloatField` — числовые поля

## Что попробовать

- Создайте комбинированную оценку: `BM25 * boost`, используя `FunctionScoreQuery`
  с пользовательским `DoubleValuesSource`.
