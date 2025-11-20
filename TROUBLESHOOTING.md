# 資料寫入問題排查指南

如果資料沒有同步到 Google Sheets，請按照以下步驟檢查：

## 步驟 1：更新 Google Apps Script 代碼

1. 開啟您的 Google Sheets
2. 點擊「擴充功能」→「Apps Script」
3. **刪除舊代碼**，複製 `google-apps-script.gs` 的新代碼（已加入詳細日誌）
4. 點擊「儲存」

## 步驟 2：測試 Apps Script 是否正常工作

1. 在 Apps Script 編輯器中，點擊上方函數選擇器
2. 選擇「**testAppend**」函數
3. 點擊「執行」按鈕（▶️）
4. 第一次執行會要求授權，點擊「檢查權限」→「允許」
5. 執行完成後，檢查您的 Google Sheets **是否有新增一筆測試資料**
   - 預期結果：新增一行 `2025/11/20 | 14:30:00 | 850 | | `

**如果測試成功**：表示 Apps Script 有權限寫入，繼續下一步
**如果測試失敗**：點擊「執行記錄」查看錯誤訊息

## 步驟 3：重新部署 Web App

這是**最關鍵的步驟**！每次修改 Apps Script 代碼後，都必須重新部署：

1. 點擊右上角「部署」→「管理部署」
2. 找到現有的部署項目，點擊「✏️ 編輯」
3. 在「版本」下拉選單中，選擇「**新版本**」（這很重要！）
4. 點擊「部署」
5. 確認 Web App URL 沒有改變（應該和之前一樣）

## 步驟 4：測試 Web App URL

在瀏覽器中開啟您的 Web App URL：
```
https://script.google.com/macros/s/AKfycbydqUsKWXbKcsjvLtbaW1uySjHypWYlf4FSLXcSSBHlNm_A8I94eRdTUidG5jCzgHWK/exec
```

應該看到：
```
Apps Script is running. Current time: 2025/11/20 下午2:30:00
```

**如果看到錯誤**：表示部署有問題，請重新檢查步驟 3

## 步驟 5：檢查瀏覽器控制台

1. 開啟您的儀表板頁面
2. 按 F12 打開開發者工具
3. 切換到「Console」標籤
4. 填寫表單並提交
5. 查看控制台輸出：

**成功的輸出應該是：**
```javascript
準備發送資料: ['2025/11/20', '14:30:00', '', '', '850']
收到回應: Response { ... }
回應內容: {success: true, message: "資料已成功新增"}
```

**如果看到錯誤訊息**：
- `CORS error`：部署設定有問題
- `404 Not Found`：URL 不正確
- `403 Forbidden`：權限設定有問題
- 其他錯誤：請複製完整錯誤訊息

## 步驟 6：檢查 Apps Script 執行記錄

1. 在 Apps Script 編輯器中，點擊左側「執行作業」圖示
2. 查看最近的執行記錄
3. 如果有錯誤，會顯示詳細的錯誤訊息

## 常見問題解決方案

### 問題 1：表單提交後沒有任何反應

**原因**：可能是 APPS_SCRIPT_URL 沒有正確設定

**解決方法**：
1. 確認 `script.js` 第 10 行的 URL 是否正確
2. URL 應該以 `/exec` 結尾，不是 `/dev`

### 問題 2：顯示「新增成功」但 Google Sheets 沒有資料

**原因**：舊版本的 Apps Script 還在運行

**解決方法**：
1. 必須在部署時選擇「**新版本**」
2. 或者刪除舊部署，重新建立新部署

### 問題 3：CORS 錯誤

**原因**：部署時「具有應用程式存取權的使用者」設定錯誤

**解決方法**：
1. 重新部署
2. 確保選擇「**所有人**」（不是「僅限我自己」）

### 問題 4：工作表名稱不正確

**原因**：Google Sheets 的分頁名稱不是 "data"

**解決方法**：
1. 檢查您的 Google Sheets 底部的分頁名稱
2. 確保有一個名為「**data**」的分頁（大小寫要完全一致）
3. 或者修改 Apps Script 第 18 行：
   ```javascript
   const sheet = ss.getSheetByName('您的分頁名稱');
   ```

## 完整檢查清單

- [ ] Apps Script 代碼已更新並儲存
- [ ] testAppend() 函數測試成功
- [ ] 已重新部署 Web App（選擇「新版本」）
- [ ] Web App URL 可以在瀏覽器中正常訪問
- [ ] script.js 中的 APPS_SCRIPT_URL 正確
- [ ] Google Sheets 有名為 "data" 的分頁
- [ ] 部署時選擇了「所有人」存取權限
- [ ] 瀏覽器控制台沒有錯誤訊息

## 如果還是不行

請提供以下資訊：

1. 瀏覽器控制台的完整錯誤訊息（F12 → Console）
2. Apps Script 執行記錄的錯誤訊息
3. 表單提交後顯示的訊息
4. 您的 Google Sheets 分頁名稱

這樣我可以更精確地幫您找出問題！
