# Campus English 開放詞庫完工範圍

只使用來源明示允許再發布、修改的詞表。大考中心 PDF、非明示再發布的其他分級、現成官方試題不納入，不等待授權。詞頭分組是本站自編，不冒稱大考中心級別或 TOEIC、TOEFL、IELTS、SAT 官方範圍。

| 開放詞表 | 課程用途 | 來源詞頭 | 有可練詞頭 | 尚未完全同拼字對應 |
| --- | --- | ---: | ---: | ---: |
| [NGSL 1.2](https://www.newgeneralservicelist.com/new-general-service-list) | 第 1–5 級一般詞彙，第 5 級優先補進階語境 | 2,809 | 275 | 2,534 |
| [TSL 1.2](https://www.newgeneralservicelist.com/toeic-service-list) | 第 6 級／多益用語 | 1,250 | 244 | 1,006 |
| [NAWL 1.2](https://www.newgeneralservicelist.com/new-academic-word-list) | 第 7 區段學術英文，供托福／雅思閱讀練習 | 957 | 218 | 739 |
| [Octanove 1.0 C1](https://github.com/openlanguageprofiles/olp-en-cefrj/tree/d4e45b75b38f27b30dfc5c44d8c571aec7e7092f) | 進階閱讀用詞，依題型挑選 SAT 練習 | 1,026 | 212 | 814 |
| Octanove 1.0 C2 | 進階區段 | 999 | 206 | 793 |
| 合併去重 | 不重複計入多個清單的同一字 | **6,532** | **1,008** | **5,524** |

v0.21 的精確拼字快照。上游斜線分隔的拼字先分別索引，變體須編輯確認，不必為英美拼寫重寫一整套題。1,008 表示至少同拼字有一個可練義項，不表示所有常用義已完整。全站 1,035 詞頭還包含 27 個自編補充詞，不能拿 1,035 除以上游範圍當覆蓋率。

## 完工條件

1. 未對應詞頭逐筆成為可練詞、經核對的拼字變體或記錄理由的排除項；同拼字跨來源只編一次。優先第 5 級以上。
2. 每個納入的常見或學習有價值義項各有穩定 ID、詞性、繁中釋義、自然原創例句與翻譯、單一最佳答案及解題線索；高頻多義詞優先提供兩個真正不同的使用情境。冷僻義不為湊數強加。
3. 自動驗證全題可答與判分、沒有重複選項、舊進度相容且義項間獨立；人工檢查題目是否有兩個可成立的答案。可從已知級別開始、可以只略過某一義。
4. GitHub 候選、私有 Google 答案本與發行記錄數量一致。公開網站不附原始候選檔或無授權素材。

## 重跑進度

```sh
python scripts/download_vocabulary_sources.py --open-only
python scripts/audit_open_vocabulary.py
python scripts/audit_open_vocabulary.py --queue TSL --limit 30
```

報表輸出快照雜湊及各級題數。佇列僅供編輯，不會把字堆成未出題的正式卡片，也不會由靜態網站部署。

上游及衍生詞頭分組採 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。NGSL／NAWL：Charles Browne、Brent Culligan、Joseph Phillips；TSL：Charles Browne、Brent Culligan；Octanove：Octanove Labs。本站從詞頭選編、去重並重分學習區段，題目、翻譯和解說為本站編寫。

## 分批覆蓋與加深

v0.11 起先覆蓋原本無題可練的開放詞頭。每詞先提供一個有用義項、原創語境、繁中釋義與翻譯、解題提示、字義與克漏字各一題。新增單義詞先計入「已可練」，只完成首輪；有其他常用義或不同用法的詞，排入後續加深。不得把首輪拼字命中寫成完整語義覆蓋。v0.11 至 v0.21 各新增 75 詞，全部與開放集合精確匹配。
