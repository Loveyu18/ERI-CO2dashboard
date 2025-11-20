# Google Apps Script 部署說明

為了讓手動輸入功能能夠寫入 Google Sheets，您需要部署一個 Google Apps Script Web App。

## 步驟 1：開啟 Google Apps Script

1. 開啟您的 Google Sheets：`https://docs.google.com/spreadsheets/d/1gDt_ht6s0_LvBM8UeiTTXoDGaDx_RdA01HL_WfDt96k`
2. 點擊上方選單：**擴充功能** → **Apps Script**
3. 這會開啟 Apps Script 編輯器

## 步驟 2：貼上程式碼

1. 刪除編輯器中的預設程式碼
2. 複製 `google-apps-script.gs` 檔案中的所有程式碼
3. 貼到 Apps Script 編輯器中
4. 點擊「儲存」圖示（或按 Ctrl+S）

## 步驟 3：部署為 Web App

1. 點擊右上角的「部署」→「新增部署」
2. 在「選取類型」中選擇「**網頁應用程式**」
3. 設定如下：
   - **說明**：CO2 Dashboard Data Writer（或任何您喜歡的名稱）
   - **執行身分**：選擇「**我**」
   - **具有應用程式存取權的使用者**：選擇「**所有人**」
4. 點擊「部署」
5. 第一次部署時，會要求授權：
   - 點擊「授權存取」
   - 選擇您的 Google 帳號
   - 點擊「進階」→「前往 XXX (不安全)」
   - 點擊「允許」

## 步驟 4：複製 Web App URL

1. 部署成功後，會顯示「**網頁應用程式 URL**」
2. 複製這個 URL（類似：`https://script.google.com/macros/s/XXXXXXXXXX/exec`）
3. 開啟 `script.js` 檔案
4. 找到第 10 行：
   ```javascript
   const APPS_SCRIPT_URL = 'YOUR_APPS_SCRIPT_URL_HERE';
   ```
5. 將 `'YOUR_APPS_SCRIPT_URL_HERE'` 替換成您複製的 URL，例如：
   ```javascript
   const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxXXXXXXXXXXXXXX/exec';
   ```

## 步驟 5：測試

1. 儲存 `script.js`
2. 重新整理您的儀表板頁面
3. 填寫表單：
   - 選擇日期
   - 選擇時間
   - 選擇辦公室
   - 輸入 CO2 數值
4. 點擊「新增資料」
5. 應該會顯示「資料已成功新增！」
6. 檢查您的 Google Sheets，新資料應該已經被加入

## 注意事項

- 如果修改了 Apps Script 程式碼，需要重新部署（點擊「部署」→「管理部署」→「編輯」→「部署」）
- 由於使用 `no-cors` 模式，前端無法直接接收 Apps Script 的回應，所以即使寫入失敗也會顯示成功訊息
- 建議在測試後檢查 Google Sheets 確認資料是否正確寫入

## 資料格式

新增的資料會按照以下格式寫入：

| 日期 | 時間 | 中華辦7樓 | 中華辦8樓 | 衡陽辦 |
|------|------|----------|----------|--------|
| 2025/11/20 | 14:30:00 | 850 | | |

根據您選擇的辦公室，對應的欄位會被填入 CO2 數值，其他欄位保持空白。
