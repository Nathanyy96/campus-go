# Campus English 詞庫、題庫與品質審核
片語、俚語、諺語等放在同一個單字庫的後面，共用搜尋、收藏、略過和練習。跳轉按鈕只在原單字庫內移動，不是獨立分類頁。學習者可查英文字、中文、詞性及常見搭配。詞庫用短例句與長例句說明用法，題庫另有語境。

## 三條工作線
- **詞庫**只讀過去已驗證詞條及不可變的詞庫批次，新增 `editorial/entries/YYYYMMDD-HHmm.json`。每筆含穩定 `id`、`word/pos/zh/level/kind/register/pattern/provenance`、`studyExamples: [[短句,繁中],[長句,繁中]]`。不同常用意思及詞性各自編列。已上站的詞條保留原 ID；新義加後綴。一般字頭必須驗證再發布權及出處，原創片語編選須標註自編來源。
- **題庫**唯讀詞庫各批快照，新增 `editorial/questions/YYYYMMDD-HHmm.json`，使用穩定 `id` 和 `senseId`。先讓每字、每片語至少有一題，再擴充。本站首批每義提供字義及克漏字各一，用不同語境；每題有 `sentence`（一個 `___`）、`translation`、`reason`，題組附三個 `other` 干擾選項與 `provenance`。干擾項須逐題確認不能同時成立。
- **品質審核**每十二小時讀兩條線已驗證的不可變分支；依次檢查所有新內容的拼字、語域、常用義或詞性缺漏、例句、搭配、選項歧義、答案與翻譯、來源及相似風險。機器檢查、編輯通過、待修、疑似抄襲或授權不清均分開記錄。有疑慮不納入候選。文字相似檢查及來源追溯不等於證明全網無重複。

## 組合、驗收與發布
每條線使用自己的工作樹、不同目錄和不可變分支。只有審核確認後的批次進候選組合；有單字沒題不算可練。不讓任一工作線改動正式站或覆寫別條工作線的檔案。完成後更新候選 GitHub 和私人 Google 答案本，默認不部署 Render。

```sh
node scripts/compile-editorial.mjs
node scripts/compile-editorial.mjs --check
node --test tests/editorial-pipeline.test.mjs
npm test
npm run build
```

第一批來自使用者列出的七個片語，另加兩個俚語及 interested 搭配示範。過往已發行的卡片沿用原例句與進度；較長例句、搭配和其他常用義是既有詞庫的後續補齊工作，不誤標為全部完成。

## 本機試玩檔
完成建置後可執行 `node scripts/build-offline-preview.mjs Campus-English-preview.html`。開啟 HTML 即可練習，不需要伺服器；本機試玩與正式站不共用進度，請使用匯出／匯入備份。
