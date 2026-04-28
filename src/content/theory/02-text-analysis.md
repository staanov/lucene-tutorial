# Анализ текста: как текст становится термами

> **Исходный код:** `example.basic.AnalyzerBasics`

Прежде чем текст попадёт в индекс, он проходит через **анализатор** (Analyzer).
Анализатор разбивает текст на отдельные токены и трансформирует их.

## Конвейер анализа

```
Исходный текст
    ↓
[Tokenizer]        — разбиение на токены (по пробелам и пунктуации)
    ↓
[TokenFilter]      — преобразования (lowercase, стоп-слова и т.д.)
    ↓
Поток термов
```

`StandardAnalyzer` состоит из:

1. **StandardTokenizer** — разбивает текст, обрабатывает Unicode (CJK, эмодзи и т.д.)
2. **LowerCaseFilter** — приводит к нижнему регистру
3. **StopFilter** — удаляет стоп-слова (если заданы)

## Атрибуты токенов

Каждый токен несёт набор атрибутов:

| Атрибут | Значение |
|---------|----------|
| `CharTermAttribute` | Текст токена (например, `"fox"`) |
| `PositionIncrementAttribute` | Расстояние от предыдущего токена (обычно 1) |
| `OffsetAttribute` | Начальная и конечная позиции в исходном тексте |
| `TypeAttribute` | Тип токена: `<ALPHANUM>`, `<NUM>`, `<KATAKANA>`, `<EMOJI>` и др. |

## Пример: перебор токенов

```java
try (StandardAnalyzer analyzer = new StandardAnalyzer();
     TokenStream tokenStream = analyzer.tokenStream("text",
             "The quick fox jumped over the lazy, brown dog")) {

    CharTermAttribute term = tokenStream.getAttribute(CharTermAttribute.class);
    tokenStream.reset();
    while (tokenStream.incrementToken()) {
        System.out.println(term);
    }
}
```

Результат: `the`, `quick`, `fox`, `jumped`, `over`, `the`, `lazy`, `brown`, `dog`.

## Стоп-слова

Стоп-слова — это частые слова, которые не несут поисковой ценности.
Если задать `"the"` как стоп-слово, оно будет удалено из потока, а `positionIncrement`
следующего токена увеличится (чтобы сохранить позиционную информацию для фразовых запросов):

```java
CharArraySet stopWords = new CharArraySet(1, true);
stopWords.add("the");
StandardAnalyzer analyzerWithStops = new StandardAnalyzer(stopWords);
```

Результат: `quick` (posInc=2), `fox` (posInc=1), … — у `quick` posInc=2, потому что
перед ним стояло удалённое стоп-слово `the`.

## Что попробовать

- Добавьте текст с числами, CJK-символами и эмодзи — посмотрите типы токенов.
- Создайте свой список стоп-слов и проследите за изменением позиций.
