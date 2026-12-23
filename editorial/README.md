# Editorial maintenance · 文章維護

[主題統計、雙語章節與列印網址 · Topic counts, bilingual sections and print links](reader-maintenance.md)

This is a bilingual static site. Only files in the public output are deployed. Keep draft notes and private data out of the repository. 網站直接發佈靜態內容。請勿在公開儲存庫放入私人資料、未公開資料或草稿。

## 新文章與後續修訂 · New articles and revisions

Choose the blog by the reader's goal. Use Research Blog for experiments and model comparisons, Educational Blog for classroom design, worked lessons and introductions. Reserve one unique lowercase slug across both websites. Choose a slug outside all existing current and archived entries. 兩語共用一個作品編號，只在所屬網站維護正文。研究檢驗與模型比較歸研究網誌，課堂案例與概念導讀歸教育網誌。

1. Prepare a folder locally under `editorial/new/<slug>/` with three UTF-8 files. 以 UTF-8 儲存以下三份檔案。The first is `article.json`.

```json
{
  "date": "2026-12-18",
  "updated": "2026-12-18",
  "topic": "mathematical-thinking",
  "en": {"title": "How much can a sample tell us?", "summary": "An experiment with samples of different sizes.", "minutes": 8},
  "zh": {"title": "一個樣本告訴我們多少？", "summary": "用不同大小的樣本做一次實驗。", "minutes": 8}
}
```

2. Write `en.html` and `zh.html` as trusted, accessible HTML fragments for the article body. Use matching section IDs like `<h2 id="model">Model</h2>` and `<h2 id="model">模型</h2>` in the same order. Use a topic from the writing index. Put assets under public and link with the project prefix. 正文兩語的章節編號和順序必須相同。章節編號用小寫英文字母、數字和連字號。資源網址包含分站前綴，圖片提供替代文字，影片提供字幕。
3. Run `python scripts/article.py <slug>` with Python 3.10 or later from this repository, then `pnpm run build`. The first command updates both article pages, listings, reading catalogs and localized RSS feeds. The build regenerates the local search index. Re-run for revisions and keep the publication date unchanged. Validate the diff and render both languages before release. Check navigation, the saved list, positions, print preview, media, standalone feeds and the combined feeds after the next refresh. 先檢查變更，再發佈。重跑同一作品會更新原項目，保留首次發表日期。發佈後確認兩語搜尋、收藏、進度、列印、附件和訂閱。
4. Push the reviewed public pages, source and new media to the owning repository. The hub refreshes its feeds separately. Check both /rss.xml and /zh/rss.xml and run the hub's manual update if necessary. 主站另行讀取兩個網誌的訂閱。更新失敗時，先檢查兩語有否缺文、識別碼或連結有否變更。

## 搬遷文章 · Migrated work

`articles.csv` records editorial decisions at the move. The original Markdown, MDX and their imported components live under `editorial/src` for editing and provenance. The exact published HTML and executable widgets are under `public/[zh/]writing/<slug>/index.html` and its linked asset paths. The static build deliberately leaves existing HTML intact. Editing an archived Markdown file alone does not republish it. For an existing article update its source and its public HTML together, preserving heading IDs and interactive hooks. Check both localized listing cards, reading-list metadata and the two RSS items if their titles or summaries change. Keep their existing GUIDs. 搬遷文章的 Markdown、MDX 與組件原始檔可供修訂及核對。要變更已發佈版本，請同步更新靜態正文、相應清單與訂閱。舊文的 GUID、日期與章節錨點必須保留。改動舊模型時同步檢查已編譯的小工具。

`review-links.json` maps the three teaching notes to their five reference articles. Recheck the teaching note in both languages whenever a referenced result, figure or conclusion changes. Verify the links in both directions on the two domains. 修改研究結果、圖表或結論後，也須覆核引用的雙語教學札記與來回連結。

Bookmarks and reading positions stay on this browser. Old records are copied once by work ID into the owning site's namespaced keys. Each reading-list page can export and import the two kinds of record separately. The original keys stay read-only. 舊收藏備份可分別匯入兩站，各自只接收本站作品。閱讀位置使用本站獨立備份，匯入不會覆蓋本機現有進度。
