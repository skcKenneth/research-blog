# 維護閱讀功能 · Reader maintenance

## 主題與典藏 · Topics and archive

- `python scripts/article.py <slug>` updates both listings and `public/directory/topics.json` together. If you edit the HTML cards directly, run `python scripts/topic_counts.py` from the repository root. The build repeats this check. 每一個主題的兩個數值依次為現行及典藏篇數。清單的主題及典藏狀態須在兩語一致。同一作品可屬數個主題，不能把各主題篇數相加當作作品總數。
- Both the portfolio and the educational topic pages read these files from the two blogs. Keep the topic IDs and the file format in sync with both copies of `public/directory/topics.js`. Confirm that both languages retain working links if either file is absent. 資料不足時應保留兩站入口，避免顯示局部總數。
- Maintain the filters and print rules in `public/directory/writing.js` and `public/directory/reader.css`. Recheck topic, year, text, content type and archive filters together in both languages after changes. 修改共用功能後請覆核兩個網誌。

## 章節切換與列印 · Sections and print

- Use the same permanent heading IDs in both languages for new articles as described in [the editorial guide](README.md). The publisher uses the existing bilingual HTML shell of `a-ripple-that-fooled-the-average` in Research Blog and `after-a-good-fit-what-to-measure` in Educational Blog. Keep the template hooks for reading position, saved articles and language switching.
- For an older article with different heading anchors in each language, compare the sections and edit `editorial/paired-sections.json` under its article slug. Preserve existing `id` values for saved positions. The `en` and `zh-Hant` fields must refer to actual heading IDs. Only pair sections that cover the same content. 沒有已核對對應的章節請略去。讀者切換語言時會收到提示，從文章開頭閱讀。
- Run `python scripts/reader_pages.py` after editing a map. Review the HTML diff for both languages. The script checks the mapped anchors, copies the map into both pages, updates nested contents labels and uses the page’s canonical URL for print. Recheck both directions of a deep link, an unmatched heading when applicable, a saved position, and the print preview. 文章標題或結構有變時，請同步核對兩語的章節標記、目錄、錨點及列印網址。
