# Campus English 大廳改版預覽

基準：產品問題修正版 `124a176a5849d2166b06fb262614031b7c1d94cd`。單字與題目資料未改：3,824 個詞頭、3,897 個義項、8,082 題。

- 首頁把選級、開始／繼續練習放在首屏。筆記卡可直接進入 interested 的單義練習；單字庫與到期複習仍可獨立進入。
- 首頁使用實際內容數、掌握詞數及累計答題正確率。不新增每日目標、打卡或連續學習計數。
- 收藏分頁、圖鑑、角色／裝扮提示及目錄暫不公開。舊備份與本機資料的 `unlocked` 欄位仍以原樣保存、匯出，不授予新的收藏內容。
- `npm run build` 只輸出四個前端檔案，不含原遊戲檔、相片、美術素材或角色目錄。`node scripts/build-offline-preview.mjs` 可建立單檔互動預覽。
- 這是候選分支，不代表已部署到 Render。

驗證：`npm test`、`node --test tests/product-qa.test.mjs tests/editorial-pipeline.test.mjs`、`npm run build`。桌機與手機 Chromium 驗證首頁、選級、作答、複習、隱藏中文偏好及保留舊收藏欄；離線檔可開啟並答題。
