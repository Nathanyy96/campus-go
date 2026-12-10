# Campus English｜編修品質審核（2026-12-09 18:00 亞利桑那）

本輪逐義審核 720 個已配第一組題目的義項，707 義、1,414 題納入隔離整合候選；13 義暫緩。316 義修訂後通過、391 義原稿通過。初／中／高級新增 210／311／186 義。

## 採用範圍與待辦

- 凍結輸入至 2026-12-10 00:30 UTC。審核前兩小時四個題包及四個歷史詞庫包，以逐筆來源和題目提交的 SHA 為準。
- 凍結時累計 23,840 道候選題，扣除已核准的 21,980 題後，尚有 1,860 題未納入（含正式暫緩的題）。比前次凍結少 614 題。本數不含並行的 01:00 題庫批次。
- 整合候選共有 8,544 個詞頭、10,846 個義項、21,980 題；與核可開放來源的可練習詞頭精確重合 6,503／6,532。新義沿用原詞頭及義項 ID。
- 逐義結果、各筆來源 SHA 及修訂欄位已保存在本輪審核資料。例句和題目為原創；來源核對以准用清單快照為限。

### 暫緩

- `charge:instruct-with-a-duty`：既有 charge with:entrust-someone-with-a-duty 已直接教 charge A with + 任務，兩個新題同義同構式。
- `pass with flying colors:pass-a-test-very-successfully`：整組把既有 with flying colors 的 pass with flying colors 搭配當成新義；兩題完全復用同一成語與相同意思。
- `at a crossroads:at-intersection-of-roads`：已發布的 at the crossroads:at-road-intersection 涵蓋物理交會路口，a/the 是泛指或特指差別，建議備註而不重複新增。
- `on the doorstep:very-close-to-home`：常規搭配為 on my/your/our doorstep；強行插入詞頭 on the doorstep 會讓新建地點像在實體門階上。保留義項待支援可變形答案。
- `ma'am:polite-form-of-address-for-woman`：英語標準撇號須保留；編修可讀取穩定 ID，但網站建置檢查尚不接受含撇號的詞頭。等待產品線補驗，避免改拼法或重編 ID。
- `o'clock:exact-hour-of-day`：英語標準撇號須保留；編修可讀取穩定 ID，但網站建置檢查尚不接受含撇號的詞頭。等待產品線補驗，避免改拼法或重編 ID。
- `walk someone through:guide-through-steps`：原題把 someone 插入後不能自然指向已知的特定聽者。此可分離片語應在播放題型支援受詞槽位（walk + 人 + through）後再出題；保留原 ID，不併入。
- `go out of one's way:make-special-effort`：固定回填字串的 one's 在兩題都須改為具體的所有格。待題庫支援依主詞變化。
- `not hold one's breath:not-expect-something-soon`：not hold one's breath 是索引字串，兩題回填 one's 後不是合乎人稱和語體的自然表達；需支援 don't hold your breath 等實際形式。
- `set one's sights on:decide-to-aim-for`：固定回填字串的 one's 只能當字典占位語；當句自然應是 your/her 等。待題庫支援變體。
- `square one:starting-point-after-failure`：既有 back to square one 詞條及兩個語境已教回到起點，本批未提出獨立常用用法、例句和題目多重複同一完整構式。
- `take for granted:fail-to-appreciate-or-assume`：題目將詞條原樣置於受詞前，但 take X for granted 必須把受詞置於 take 和 for granted 中間；請先支援分離式題幹或正式可替代字串。
- `take someone at their word:trust-what-a-person-says`：固定回填 someone/their 一方面不指題幹的特定說話者，另一方面不合短題語境；待題庫支援 take him at his word 等具體變體。

## 驗證

- 10,139 個既有義項及實際可練習語境逐筆比較，保持不變。
- 29,513 個既有英文語境與 2,828 個本輪新語境按正規化全文與連續八詞檢查，未保留撞句；這不等同全網原創性保證。
- 靜態建置、全站正誤驗分、編修測試與 Chromium 390／1365 px 實際瀏覽器路徑均在隔離候選驗證，兩種尺寸各操作四題並確認舊資料在重整後保留。此輪未測 iOS Safari。
- 本輪不改介面、收藏或正式網站。拼寫含撇號和詞組可變答案留給產品驗證。
