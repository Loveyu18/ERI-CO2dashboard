// Google Apps Script - 部署為 Web App
// 這個腳本需要部署到您的 Google Sheets 中

function doPost(e) {
  try {
    // 記錄收到的請求
    Logger.log('收到 POST 請求');
    Logger.log('請求內容: ' + e.postData.contents);

    // 解析請求資料
    const data = JSON.parse(e.postData.contents);
    Logger.log('解析後的資料: ' + JSON.stringify(data));

    if (data.action === 'append') {
      // 開啟試算表
      Logger.log('嘗試開啟試算表 ID: ' + data.sheetId);
      const ss = SpreadsheetApp.openById(data.sheetId);
      const sheet = ss.getSheetByName('data');

      if (!sheet) {
        Logger.log('錯誤: 找不到 data 工作表');
        return ContentService.createTextOutput(JSON.stringify({
          success: false,
          error: '找不到 data 工作表'
        })).setMimeType(ContentService.MimeType.JSON);
      }

      // 記錄要寫入的資料
      Logger.log('準備寫入資料: ' + JSON.stringify(data.data));

      // 將資料新增到最後一行
      sheet.appendRow(data.data);

      Logger.log('資料已成功寫入');

      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        message: '資料已成功新增'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    Logger.log('錯誤: 無效的操作');
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: '無效的操作'
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    Logger.log('發生錯誤: ' + error.toString());
    Logger.log('錯誤堆疊: ' + error.stack);

    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// 測試用的 GET 方法
function doGet(e) {
  return ContentService.createTextOutput('Apps Script is running. Current time: ' + new Date().toLocaleString());
}

// 測試函數 - 可以在 Apps Script 編輯器中直接執行
function testAppend() {
  const testData = {
    action: 'append',
    sheetId: '1gDt_ht6s0_LvBM8UeiTTXoDGaDx_RdA01HL_WfDt96k',
    data: ['2025/11/20', '14:30:00', '850', '', '']
  };

  try {
    const ss = SpreadsheetApp.openById(testData.sheetId);
    const sheet = ss.getSheetByName('data');

    if (!sheet) {
      Logger.log('找不到 data 工作表');
      return;
    }

    sheet.appendRow(testData.data);
    Logger.log('測試成功！資料已寫入');
  } catch (error) {
    Logger.log('測試失敗: ' + error.toString());
  }
}
