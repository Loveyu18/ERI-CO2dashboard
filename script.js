// =========================================
// 1. 設定區
// =========================================
const API_KEY = 'AIzaSyCVvM0J0OxKznsGzo8_mPEzBRiKfjk5cCM';
const SHEET_ID = '1gDt_ht6s0_LvBM8UeiTTXoDGaDx_RdA01HL_WfDt96k';
const RANGE = 'data!A1:E1000';

// Google Apps Script Web App URL（需要您部署後填入）
// 部署後會得到類似這樣的 URL：https://script.google.com/macros/s/xxxxx/exec
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbydqUsKWXbKcsjvLtbaW1uySjHypWYlf4FSLXcSSBHlNm_A8I94eRdTUidG5jCzgHWK/exec';

// 狀態變數
let rawData = [];

// 三個辦公室的設定（含圖表顏色）
const offices = [
    { id: 1, name: '中華辦 7F', columnIndex: 2, color: '#00d4ff' },
    { id: 2, name: '中華辦 8F', columnIndex: 3, color: '#ff6b9d' },
    { id: 3, name: '衡陽辦', columnIndex: 4, color: '#ffd500' }
];

// =========================================
// 2. 初始化圖表
// =========================================
let co2Chart;
let weeklyChart;
const ctx = document.getElementById('co2Chart').getContext('2d');
const weeklyCtx = document.getElementById('weeklyChart').getContext('2d');

function initChart() {
    // 為每個辦公室創建一個 dataset
    const datasets = offices.map(office => {
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        const rgb = hexToRgb(office.color);
        gradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2)`);
        gradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);

        return {
            label: office.name,
            data: [],
            borderColor: office.color,
            borderWidth: 2,
            backgroundColor: gradient,
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 5,
            spanGaps: true
        };
    });

    co2Chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                    borderWidth: 1
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: {
                        color: 'rgba(255,255,255,0.4)',
                        maxTicksLimit: 8,
                        font: { size: 10 }
                    }
                },
                y: {
                    min: 0,
                    max: 2500,
                    grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
                    ticks: {
                        color: 'rgba(255,255,255,0.4)',
                        font: { size: 10 }
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}

function initWeeklyChart() {
    weeklyChart = new Chart(weeklyCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: offices.map(office => {
                const gradient = weeklyCtx.createLinearGradient(0, 0, 0, 300);
                const rgb = hexToRgb(office.color);
                gradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.2)`);
                gradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);

                return {
                    label: office.name,
                    data: [],
                    borderColor: office.color,
                    borderWidth: 2,
                    backgroundColor: gradient,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 5,
                    spanGaps: true
                };
            })
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            if (context.parsed.y === null) return null;
                            return context.dataset.label + ': ' + Math.round(context.parsed.y) + ' ppm';
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: {
                        color: 'rgba(255,255,255,0.4)',
                        font: { size: 10 }
                    }
                },
                y: {
                    min: 300,
                    max: 2500,
                    grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
                    ticks: {
                        color: 'rgba(255,255,255,0.4)',
                        font: { size: 10 }
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}

// =========================================
// 3. 資料處理邏輯
// =========================================
async function fetchData() {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}/values/${RANGE}?key=${API_KEY}`;

    try {
        const response = await fetch(url);
        const result = await response.json();

        if (result.values) {
            rawData = result.values.slice(1); // 跳過標題行
            updateDashboard();
            updateWeeklyChart();
        } else {
            console.error("No values found in response");
        }
    } catch (error) {
        console.error("API Fetch Error:", error);
        offices.forEach(office => {
            document.getElementById(`quality-pill-${office.id}`).innerText = "Error";
        });
    }
}

function updateDashboard() {
    if (rawData.length === 0) return;

    // 取得今天的日期
    const today = new Date();
    const todayStr = `${today.getFullYear()}/${today.getMonth() + 1}/${today.getDate()}`;

    // 先過濾出今天的資料
    const todayData = rawData.filter(row => {
        const dateStr = row[0];

        // 標準化日期格式
        let normalizedDate = dateStr;
        if (dateStr && dateStr.split('/').length === 2) {
            normalizedDate = `${today.getFullYear()}/${dateStr}`;
        }

        return normalizedDate === todayStr ||
               dateStr === `${today.getMonth() + 1}/${today.getDate()}`;
    });

    // 將今天的資料按時間排序
    todayData.sort((a, b) => {
        const timeA = parseTimeToMinutes(a[1]);
        const timeB = parseTimeToMinutes(b[1]);
        return timeA - timeB;
    });

    // 準備圖表的共用 labels
    const labels = [];
    const officeDataArrays = offices.map(() => []);
    const officeLastValues = offices.map(() => ({ value: null, time: '--:--', timeInMinutes: -1 }));

    // 遍歷已排序的今天資料
    todayData.forEach(row => {
        const timeRaw = row[1];

        // 解析時間
        const timeParts = timeRaw ? timeRaw.split(':') : [];
        const hour = timeParts.length > 0 ? parseInt(timeParts[0]) : null;
        const timeInMinutes = parseTimeToMinutes(timeRaw);

        // 只處理 7:00-20:00 之間的資料用於圖表
        const isInTimeRange = hour !== null && hour >= 7 && hour <= 20;

        if (isInTimeRange) {
            const displayTime = timeRaw ? timeRaw.substring(0, 5) : '';
            labels.push(displayTime);

            // 處理每個辦公室的數據
            offices.forEach((office, index) => {
                let val = row[office.columnIndex];
                let num = (val === "" || val === undefined) ? null : parseInt(val.replace(/,/g, ''));
                officeDataArrays[index].push(num);
            });
        }

        // 記錄每個辦公室最晚時間的有效值（用於卡片顯示）
        const displayTime = timeRaw ? timeRaw.substring(0, 5) : '';
        offices.forEach((office, index) => {
            let val = row[office.columnIndex];
            let num = (val === "" || val === undefined) ? null : parseInt(val.replace(/,/g, ''));

            if (num !== null && !isNaN(num) && timeInMinutes > officeLastValues[index].timeInMinutes) {
                officeLastValues[index] = {
                    value: num,
                    time: displayTime,
                    timeInMinutes: timeInMinutes
                };
            }
        });
    });

    // 更新圖表
    co2Chart.data.labels = labels;
    offices.forEach((office, index) => {
        co2Chart.data.datasets[index].data = officeDataArrays[index];
    });
    co2Chart.update();

    // 更新每個辦公室的數據卡片
    offices.forEach((office, index) => {
        updateOfficeCard(office, officeLastValues[index]);
    });

    // 更新全局狀態點
    updateGlobalStatus();
}

// 輔助函數：將時間字串轉換為分鐘數（用於排序和比較）
function parseTimeToMinutes(timeStr) {
    if (!timeStr) return 0;
    const parts = timeStr.split(':');
    const hours = parseInt(parts[0]) || 0;
    const minutes = parseInt(parts[1]) || 0;
    return hours * 60 + minutes;
}

// 更新七天平均值圖表
function updateWeeklyChart() {
    if (rawData.length === 0) return;

    const today = new Date();
    const dailyData = {}; // { 'YYYY/M/D': { office1: [values], office2: [values], ... } }

    // 收集過去7天的數據
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
        dailyData[dateStr] = {};

        offices.forEach(office => {
            dailyData[dateStr][office.columnIndex] = [];
        });
    }

    // 遍歷所有資料，按日期分組
    rawData.forEach(row => {
        const dateStr = row[0];

        // 標準化日期格式
        let normalizedDate = dateStr;
        if (dateStr && dateStr.split('/').length === 2) {
            normalizedDate = `${today.getFullYear()}/${dateStr}`;
        }

        if (dailyData[normalizedDate]) {
            offices.forEach(office => {
                let val = row[office.columnIndex];
                let num = (val === "" || val === undefined) ? null : parseInt(val.replace(/,/g, ''));

                if (num !== null && !isNaN(num)) {
                    dailyData[normalizedDate][office.columnIndex].push(num);
                }
            });
        }
    });

    // 計算每天的平均值
    const labels = [];
    const averages = offices.map(() => []);

    Object.keys(dailyData).sort().forEach(dateStr => {
        // 格式化日期標籤 (例如: 11/14)
        const dateParts = dateStr.split('/');
        const label = `${dateParts[1]}/${dateParts[2]}`;
        labels.push(label);

        offices.forEach((office, index) => {
            const values = dailyData[dateStr][office.columnIndex];

            if (values.length > 0) {
                const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
                averages[index].push(Math.round(avg));
            } else {
                averages[index].push(null);
            }
        });
    });

    // 更新圖表
    weeklyChart.data.labels = labels;
    averages.forEach((data, index) => {
        weeklyChart.data.datasets[index].data = data;
    });
    weeklyChart.update();
}

function updateOfficeCard(office, lastData) {
    const valueEl = document.getElementById(`co2-value-${office.id}`);
    const pillEl = document.getElementById(`quality-pill-${office.id}`);
    const timeEl = document.getElementById(`time-display-${office.id}`);

    if (lastData.value !== null) {
        valueEl.innerText = lastData.value;
        timeEl.innerText = lastData.time;

        // 顏色判斷邏輯
        let state = { color: '#32d74b', text: '良好', bg: 'rgba(50, 215, 75, 0.2)' };

        if (lastData.value > 800) {
            state = { color: '#ffcc00', text: '不佳', bg: 'rgba(255, 204, 0, 0.2)' };
        }
        if (lastData.value > 1500) {
            state = { color: '#ff453a', text: '危險', bg: 'rgba(255, 69, 58, 0.2)' };
        }

        // 套用樣式
        pillEl.innerText = state.text;
        pillEl.style.color = state.color;
        pillEl.style.backgroundColor = state.bg;
        pillEl.style.borderColor = state.color;

    } else {
        valueEl.innerText = "N/A";
        pillEl.innerText = "No Data";
        timeEl.innerText = "--:--";
    }
}

function updateGlobalStatus() {
    // 使用第一個辦公室的狀態作為全局狀態點
    const firstOfficePill = document.getElementById('quality-pill-1');
    const dotEl = document.getElementById('status-dot');

    const computedStyle = window.getComputedStyle(firstOfficePill);
    const color = computedStyle.borderColor;

    dotEl.style.background = color;
    dotEl.style.boxShadow = `0 0 12px ${color}`;
}

// 輔助：Hex 轉 RGB
function hexToRgb(hex) {
    let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 255, g: 255, b: 255 };
}

// =========================================
// 4. 表單處理
// =========================================
document.getElementById('dataForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    const messageEl = document.getElementById('form-message');

    // 取得表單數據
    const dateInput = document.getElementById('input-date').value;
    const timeInput = document.getElementById('input-time').value;
    const officeCol = document.getElementById('input-office').value;
    const co2Value = document.getElementById('input-co2').value;

    if (!dateInput || !timeInput || !officeCol || !co2Value) {
        showMessage('請填寫所有欄位', 'error');
        return;
    }

    // 格式化日期為 YYYY/M/D
    const dateObj = new Date(dateInput);
    const formattedDate = `${dateObj.getFullYear()}/${dateObj.getMonth() + 1}/${dateObj.getDate()}`;

    // 格式化時間為 HH:MM:SS
    const formattedTime = timeInput + ':00';

    // 禁用按鈕
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoading.style.display = 'inline';
    messageEl.className = 'form-message';

    try {
        // 準備要寫入的資料
        const rowData = ['', '', '', '', ''];
        rowData[0] = formattedDate;
        rowData[1] = formattedTime;
        rowData[parseInt(officeCol)] = co2Value;

        console.log('準備發送資料:', rowData);

        // 使用 no-cors 模式發送到 Google Apps Script
        // 注意：no-cors 模式無法接收回應，但可以避免 CORS 錯誤
        await fetch(APPS_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'append',
                sheetId: SHEET_ID,
                data: rowData
            })
        });

        console.log('請求已發送（no-cors 模式，無法確認結果）');

        // 因為使用 no-cors，我們無法得知是否成功
        // 所以顯示「已送出」而非「已成功」
        showMessage('資料已送出！', 'success');

        // 清空表單
        document.getElementById('dataForm').reset();

        // 5秒後重新載入資料以驗證是否真的寫入成功
        setTimeout(() => {
            fetchData();
            messageEl.className = 'form-message';
        }, 5000);

    } catch (error) {
        console.error('新增資料錯誤:', error);
        showMessage('發送失敗: ' + error.message, 'error');
    } finally {
        // 恢復按鈕
        submitBtn.disabled = false;
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
    }
});

function showMessage(text, type) {
    const messageEl = document.getElementById('form-message');
    messageEl.textContent = text;
    messageEl.className = `form-message ${type}`;

    // 5秒後隱藏訊息
    setTimeout(() => {
        messageEl.className = 'form-message';
    }, 5000);
}

// =========================================
// 5. 表單預設值設定
// =========================================
function setDefaultDateTime() {
    const now = new Date();

    // 設定日期 (YYYY-MM-DD)
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    // 設定時間 (HH:MM)
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;

    // 填入表單
    document.getElementById('input-date').value = dateStr;
    document.getElementById('input-time').value = timeStr;
}

// =========================================
// 6. 啟動
// =========================================
initChart();
initWeeklyChart();
fetchData();
setInterval(fetchData, 10000); // 每10秒更新

// 設定表單預設日期時間
setDefaultDateTime();
