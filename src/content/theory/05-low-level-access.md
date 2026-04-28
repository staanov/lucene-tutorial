# Низкоуровневый доступ: TermsEnum и PostingsEnum

> **Исходный код:** `example.basic.SearchWithTermsEnum`

`IndexSearcher` — это высокоуровневая абстракция. Под капотом он работает
с сегментами, словарями термов и итераторами по документам. Этот пример показывает,
как обращаться к этим структурам напрямую.

## Сегменты (Leaves)

Индекс Lucene состоит из **сегментов** — неизменяемых частей, которые создаются
при каждом flush/commit. `IndexReader` предоставляет доступ к сегментам через `leaves()`:

```java
for (LeafReaderContext leafCtx : reader.leaves()) {
    LeafReader leafReader = leafCtx.reader();
    // Каждый сегмент имеет свой словарь термов и свои doc ID (начинаются с 0)
}
```

## Перебор термов

```java
Terms textTerms = Terms.getTerms(leafReader, "text");
TermsEnum termsEnum = textTerms.iterator();
BytesRef term;
while ((term = termsEnum.next()) != null) {
    System.out.println(term.utf8ToString());
}
```

## Поиск конкретного терма

```java
if (termsEnum.seekExact(new BytesRef("fox"))) {
    System.out.println("docFreq = " + termsEnum.docFreq());

    PostingsEnum postings = termsEnum.postings(null);
    int docId;
    while ((docId = postings.nextDoc()) != DocIdSetIterator.NO_MORE_DOCS) {
        System.out.println("  doc " + docId);
    }
}
```

## Важные детали

- **`BytesRef`** — основной тип для работы с данными в Lucene. Это ссылка на массив байтов
  с offset и length. Термы хранятся как UTF-8 байты, а не как Java-строки.
- **Doc ID** — локальный для сегмента. Документ с ID=2 в сегменте 0 — это не то же самое,
  что документ с ID=2 в сегменте 1.
- **`DocIdSetIterator`** — фундаментальный паттерн в Lucene. `nextDoc()` возвращает
  следующий совпадающий doc ID; `NO_MORE_DOCS` — сигнал конца.

## Что попробовать

- Раскомментируйте `writer.flush()` между добавлениями документов — вы получите
  4 сегмента вместо одного, каждый со своим словарём термов.
