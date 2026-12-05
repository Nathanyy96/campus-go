# 單字資料來源與授權

**v0.7 公開版範圍已更新。** 依 [開放詞庫完工範圍](WORD_BANK_SCOPE.md) 僅使用 NGSL、TSL、NAWL 和 Octanove C1/C2。下方保留初期本機研究紀錄；大考中心、CEFR-J 及未採用的資料不進入公開版或補題排程。

2026-12-05 取得的原始資料保存在本機 `.vocabulary-work/raw`。匯入器在候選詞庫的 manifest 記錄 SHA-256，以便核對原始檔。正式公開時需附來源、版本、作者、授權及修改說明，並依適用的授權提供衍生資料。

| 資料 | 版本與作者 | 授權及本次用途 |
| --- | --- | --- |
| [大考中心高中英文參考詞彙表](https://www.ceec.edu.tw/xmdoc?xsmsid=0K213553204833715309) | 111 學年度起適用，大學入學考試中心 | 官方 PDF 保存在本機。完整再發布權限待查證。目標用於正式 Level 1–6。 |
| [NGSL](https://www.newgeneralservicelist.com/new-general-service-list) | 1.2，Charles Browne、Brent Culligan、Joseph Phillips | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。匯入 2,809 筆常用字。 |
| [TOEIC Service List](https://www.newgeneralservicelist.com/toeic-service-list) | 1.2，Charles Browne、Brent Culligan | CC BY-SA 4.0。匯入 1,250 筆並附上 TOEIC 標籤。 |
| [NAWL](https://www.newgeneralservicelist.com/new-academic-word-list) | 1.2，Charles Browne、Brent Culligan、Joseph Phillips | CC BY-SA 4.0。匯入 957 筆，附上本站的托福及雅思備考標籤。 |
| [CEFR-J](https://cefr-j.org/download_eng) | Yukio Tono，東京外國語大學 | 已取得 1.6 原始試算表。候選匯入使用 [Open Language Profiles 的 1.5 CSV](https://github.com/openlanguageprofiles/olp-en-cefrj/tree/d4e45b75b38f27b30dfc5c44d8c571aec7e7092f)，依該版本條款標註來源。 |
| [Octanove C1/C2](https://github.com/openlanguageprofiles/olp-en-cefrj/tree/d4e45b75b38f27b30dfc5c44d8c571aec7e7092f) | 1.0，Octanove Labs | CC BY-SA 4.0。暫用於 Level 8–9 難度篩選，SAT 適用性待逐筆編選。 |
| [Open English WordNet](https://github.com/globalwordnet/english-wordnet/releases/tag/2025-edition) | 2025+，Open English WordNet 貢獻者 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，保留上游署名及適用的原始資料條款。已取得原始檔，詞義匯入尚待實作。 |

## 產生候選資料

需要 Python 3.9 以上和 curl。在專案根目錄執行。

```sh
python scripts/download_vocabulary_sources.py
python scripts/import_vocabulary.py
```

輸出路徑為 `.vocabulary-work/candidates`。流程以 Unicode 正規化後的拼字和大小寫合併相同詞頭，保留來源、考試標籤及 CEFR 原始詞性資料。不同拼字的變體仍需編輯核對。候選級別取最低適用級別，以 CEFR A1–B2 暫對應 Level 1–4、C1–C2 暫對應 Level 8–9。無級別的 NGSL 詞彙進入待分類清單。第 5 級暫無候選項目，正式高中級別等大考中心資料確認後編入。

正式詞義須經編寫和驗證。每個義項應包含詞性、繁中與英文釋義、英文例句及繁中翻譯。候選詞庫目前由本機資料流程使用，網站建置沿用既有示範詞庫。
