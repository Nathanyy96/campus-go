# Campus English 補充資料來源

查核日期為 2026-12-09（亞利桑那）。這份清單供編修人員評估。現行公開詞庫仍依 [既有來源規範](DATA_SOURCES.md)，這次只保存研究紀錄與下載快照。

## 單字、片語與搭配

| 來源 | 可用資料 | 授權與採用方式 |
| --- | --- | --- |
| [EnglishCue 資料集](https://englishcue.app/datasets) | 分主題字彙、動詞片語、慣用語、常見搭配，CSV 和 JSON | 發布者標示 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。保留 EnglishCue 署名、資料集與原條目網址及修改說明。優先比對初階日常用字和片語，分級與義項以 Campus English 審核為準。 |
| [Business Service List 1.2](https://www.newgeneralservicelist.com/business-service-list) | Charles Browne、Brent Culligan 的 1,700 個商務詞彙及詞頻檔 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。作為職場與商務候選，先與 NGSL、TSL 和已發布詞頭去重。保留作者、版本、授權及修改紀錄。 |
| [English Wiktionary 動詞片語](https://en.wiktionary.org/wiki/Category:English_phrasal_verbs) · [Kaikki 字典資料](https://kaikki.org/) | 片語、義項、用法標籤與詞形。Kaikki 提供結構化快照 | [Wiktionary 授權說明](https://en.wiktionary.org/wiki/Wiktionary:Copyrights) 對原創文字提供 CC BY-SA 4.0 與 GFDL。若沿用或翻譯原文，保留條目、版本或編輯歷史連結、授權及改編說明，沿用適用的相同授權條件。逐項排除授權另列的外部內容。 |
| [English Speller Database / SCOWL](https://github.com/en-wl/wordlist/releases) | 美式、英式等拼寫與詞形校對 | [原始權利聲明](https://github.com/en-wl/wordlist/blob/v2/Copyright) 允許重用與修改。按使用的版本和方言保留適用的完整聲明。用途以拼寫核對為主。 |
| [Wordnik 開放詞表](https://github.com/wordnik/wordlist) | 單字拼法與候選詞校對 | [MIT](https://github.com/wordnik/wordlist/blob/main/LICENSE)，保留著作權與許可聲明。詞表本身沒有本站所需的教學分級、繁中義項與習題。 |

## 例句、閱讀與題目

| 來源 | 可用資料 | 授權與採用方式 |
| --- | --- | --- |
| [Tatoeba 下載](https://tatoeba.org/en/downloads) | 英文語境及可篩選的雙語句對 | 優先選可核實為 CC0 的句子。一般文字匯出標示 CC BY 2.0 FR，保留句子 ID、作者及授權。句子和翻譯分別核對，音訊有獨立條款。用於編修語境或改編克漏字，逐句檢查自然度與繁中用字。 |
| [Portland Community College 開放教材](https://openoregon.pressbooks.pub/esol23/chapter/do-does-questions/) · [教材重用 FAQ](https://pressbooks.pub/esl31/back-matter/frequently-asked-questions-for-teachers/) | A Digital Workbook for Beginning ESOL 的初階克漏字、閱讀與 H5P 自我練習 | 教材與原創練習標示 CC BY 4.0，例外依活動標示。可從活動下載可用的 H5P 檔，取用前核對個別素材權利。改編時按實際使用的頁面與活動標示作者和變更。內嵌第三方影片排除。 |
| [OpenStax Writing Guide with Handbook](https://openstax.org/books/writing-guide/pages/preface) | 句型、文法及進階寫作題型 | CC BY-NC-SA 4.0。目前列為題型參考。若將來直接改編，需符合非商業和相同方式分享條件，並核對各項署名。 |

## 核對過的 EnglishCue 下載快照

以下四個 CSV 已實際下載，並以 CSV 解析器核對資料列數。筆數包含詞義或主題重疊，不能當成新增的獨立詞頭。原檔暫存於原工作區的 `.vocabulary-work/`，可用下列連結重取。

| 下載 | 列數 | SHA-256 |
| --- | ---: | --- |
| [主題字彙](https://englishcue.app/datasets/english-vocabulary-by-topic.csv) | 2,525 | `c672ec076c5aa0579f0d9ea21160d4fbf7be67dabe9c26e02d94afc73e4507f5` |
| [動詞片語](https://englishcue.app/datasets/english-phrasal-verbs.csv) | 327 | `90eb67a6c51004f76ec172730da3b3eab1c26b38c0f4e60a13eb8eb37a1aa393` |
| [慣用語](https://englishcue.app/datasets/english-idioms.csv) | 255 | `42b65cf99e232a69fd134f88b7336fbafc1638b065289e1e41ed3e0888964999` |
| [搭配詞](https://englishcue.app/datasets/english-collocations.csv) | 429 | `ae52814f5bbf1a97a88df26bab1bd09905ef0ba4f6e54cccf4cb30a0e213c5d5` |

## 編修交接

- 每筆採用資料保留來源、作者、版本或查核日期、原始條目或題目網址、授權及修改紀錄。
- 自編題沿用本站的穩定義項 ID、繁中全句翻譯、解題線索及唯一正解。教材改編題保留獨立的來源與署名欄位，待確認發布範圍後再匯入。
- 新片語先和已發布詞頭及各義項比對。若題目需要變更詞形或人稱，待題型能呈現自然答案後再編入。

## 匯入前去重與複核

以 Render 實際提供的詞庫為基準。兩個詞庫模組的 Git 雜湊均與正式提交 [7376f15](https://github.com/Nathanyy96/campus-go/commit/7376f15) 相符。此版有 8,544 個不同詞頭。

| EnglishCue 四份 CSV 比對結果 | 數量 |
| --- | ---: |
| 原始資料列 | 3,536 |
| 去除跨來源與來源內重複後的詞頭或完整片語 | 2,920 |
| 已在正式站，排除於新增詞卡 | 1,345 |
| 空白、連字號或撇號相近，保留人工核對 | 26 |
| 未找到上述重複，仍待審核 | 1,549 |

初步比對統一 Unicode、大小寫、空白及彎撇號。以完整片語比對。第二輪把標點及分詞變體列為待查，不自動合併。英美拼字、屈折形式、片語詞序及同義重複仍需逐項複核。

每批匯入前須用最新發布版本和待整合批次重新比對。已收錄的詞頭沿用原詞卡；若確有未收錄的不同義項，只在原詞卡加義項，保留既有 ID、進度、錯題及生字本。題目也比對正規化後的完整語境和所考義項，再逐題核對是否只有一個合理答案。其他尚未下載的來源沿用同一流程。
