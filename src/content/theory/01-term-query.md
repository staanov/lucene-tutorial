# Первый поиск: индексация и TermQuery

> **Исходный код:** `example.basic.SimpleSearch`

Это отправная точка. Здесь вы познакомитесь с базовым циклом работы Lucene:
создание документов, запись в индекс, выполнение запроса, чтение результатов.

## Ключевые понятия

| Понятие | Описание |
|---------|----------|
| **Document** | Единица хранения в Lucene. Набор полей (`IndexableField`). |
| **Field** | Именованное значение внутри документа. Тип поля определяет, как оно индексируется. |
| **TextField** | Полнотекстовое поле — текст разбивается на отдельные термы (слова). |
| **Directory** | Абстракция файловой системы для файлов индекса. `FSDirectory` работает с диском. |
| **IndexWriter** | Записывает документы в индекс. Захватывает `write.lock`. |
| **IndexReader** | Читает индекс. Даёт снимок (snapshot) индекса на момент открытия. |
| **IndexSearcher** | Выполняет поисковые запросы по `IndexReader`. |
| **TermQuery** | Ищет один конкретный терм в указанном поле. |

## Пошаговый разбор

**Шаг 1. Создание документов.**

Документ в Lucene — это просто список полей. `TextField` с `Field.Store.YES` означает, что
текст будет разбит на токены при индексации и при этом оригинальное значение сохранится
для последующего извлечения.

```java
List<IndexableField> doc = new ArrayList<>();
doc.add(new TextField("text", "The quick fox jumped over the lazy, brown dog", Field.Store.YES));
```

**Шаг 2. Открытие `IndexWriter` и запись документов.**

```java
Path tmpDir = Files.createTempDirectory("SimpleSearch");
try (Directory directory = FSDirectory.open(tmpDir);
     IndexWriter writer = new IndexWriter(directory, new IndexWriterConfig())) {
    for (List<IndexableField> doc : documents) {
        writer.addDocument(doc);
    }
```

`IndexWriterConfig` без аргументов использует `StandardAnalyzer` — стандартный анализатор текста.

**Шаг 3. Открытие `IndexReader` и `IndexSearcher`.**

```java
try (IndexReader reader = DirectoryReader.open(writer)) {
    IndexSearcher searcher = new IndexSearcher(reader);
```

`DirectoryReader.open(writer)` вызывает flush — все незаписанные документы фиксируются
и становятся видимы для чтения. Это snapshot: последующие записи в `writer` не видны
через этот `reader`.

**Шаг 4. Выполнение запроса.**

```java
TermQuery termQuery = new TermQuery(new Term("text", "fox"));
TopDocs topDocs = searcher.search(termQuery, 10);
```

`TermQuery` — простейший тип запроса. Он ищет точное совпадение с термом `fox` в поле `text`.
Метод `search` возвращает до 10 лучших документов, отсортированных по релевантности.

**Шаг 5. Чтение результатов.**

```java
StoredFields storedFields = reader.storedFields();
for (ScoreDoc scoreDoc : topDocs.scoreDocs) {
    String storedText = storedFields.document(scoreDoc.doc).get("text");
    System.out.println(scoreDoc.score + " - " + storedText);
}
```

`ScoreDoc` содержит внутренний ID документа и его оценку релевантности (score).
Оценка вычисляется по формуле **BM25**:

- Чем чаще терм встречается в документе — тем выше оценка.
- Чем длиннее документ — тем ниже оценка.

## Что попробовать

- Добавьте больше документов и посмотрите, как меняются оценки.
- Замените `TermQuery` поиском другого слова.
- Уберите `Field.Store.YES` и попробуйте прочитать значение поля — вы получите `null`.
