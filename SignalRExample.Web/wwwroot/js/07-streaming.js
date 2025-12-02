// ====================================================================
// 07 - SIGNALR STREAMING
// ====================================================================
// Server-to-Client ve Client-to-Server streaming örnekleri
// IAsyncEnumerable, Subject, cancellation kullan?m?
// ====================================================================

let connection = null;

// Streaming cancellation token'lar?
let counterSubscription = null;
let timeSubscription = null;
let sensorSubscription = null;
let stockSubscription = null;
let progressSubscription = null;

document.addEventListener('DOMContentLoaded', function () {
    const connectBtn = document.getElementById('connectBtn');
    const connectionStatus = document.getElementById('connectionStatus');

    // ====================================================================
    // BA?LANTI KURMA
    // ====================================================================
    connectBtn.addEventListener('click', async function () {
        connection = new signalR.HubConnectionBuilder()
            .withUrl("/streamhub")
            .configureLogging(signalR.LogLevel.Information)
            .withAutomaticReconnect()
            .build();

        try {
            await connection.start();
            connectionStatus.textContent = 'Ba?l? ?';
            connectionStatus.parentElement.className = 'alert alert-success';
            connectBtn.disabled = true;
            enableButtons(true);
            logEvent('? Ba?lant? kuruldu');
        } catch (err) {
            connectionStatus.textContent = 'Ba?lant? Hatas?';
            connectionStatus.parentElement.className = 'alert alert-danger';
            logEvent('? Ba?lant? hatas?: ' + err.message);
        }
    });

    // ====================================================================
    // 1. COUNTER STREAM (SERVER-TO-CLIENT)
    // ====================================================================
    document.getElementById('startCounterBtn').addEventListener('click', async function () {
        const count = parseInt(document.getElementById('counterCount').value);
        const delay = parseInt(document.getElementById('counterDelay').value);

        try {
            logEvent('?? Counter stream ba?lat?ld?');
            
            // stream() methodu ile server-to-client streaming
            counterSubscription = connection.stream("StreamCounter", count, delay)
                .subscribe({
                    next: (value) => {
                        // Her stream edilen de?er için ça?r?l?r
                        document.getElementById('counterValue').textContent = value;
                        logEvent(`?? Counter: ${value}`);
                    },
                    error: (err) => {
                        logEvent('? Counter stream hatas?: ' + err.message);
                    },
                    complete: () => {
                        logEvent('? Counter stream tamamland?');
                        enableCounterButtons(true);
                    }
                });

            enableCounterButtons(false);
        } catch (err) {
            logEvent('? Hata: ' + err.message);
        }
    });

    document.getElementById('stopCounterBtn').addEventListener('click', function () {
        if (counterSubscription) {
            counterSubscription.dispose(); // Stream'i iptal et
            logEvent('?? Counter stream durduruldu');
            enableCounterButtons(true);
        }
    });

    // ====================================================================
    // 2. TIME STREAM (SERVER-TO-CLIENT)
    // ====================================================================
    document.getElementById('startTimeBtn').addEventListener('click', async function () {
        const duration = parseInt(document.getElementById('timeDuration').value);

        try {
            logEvent('?? Time stream ba?lat?ld?');

            timeSubscription = connection.stream("StreamTime", duration)
                .subscribe({
                    next: (timeString) => {
                        document.getElementById('timeValue').textContent = timeString;
                    },
                    error: (err) => {
                        logEvent('? Time stream hatas?: ' + err.message);
                    },
                    complete: () => {
                        logEvent('? Time stream tamamland?');
                        enableTimeButtons(true);
                    }
                });

            enableTimeButtons(false);
        } catch (err) {
            logEvent('? Hata: ' + err.message);
        }
    });

    document.getElementById('stopTimeBtn').addEventListener('click', function () {
        if (timeSubscription) {
            timeSubscription.dispose();
            logEvent('?? Time stream durduruldu');
            enableTimeButtons(true);
        }
    });

    // ====================================================================
    // 3. SENSOR DATA STREAM (SERVER-TO-CLIENT)
    // ====================================================================
    document.getElementById('startSensorBtn').addEventListener('click', async function () {
        const count = parseInt(document.getElementById('sensorCount').value);
        const sensorResult = document.getElementById('sensorResult');
        sensorResult.innerHTML = '';

        try {
            logEvent('?? Sensor stream ba?lat?ld?');

            sensorSubscription = connection.stream("StreamSensorData", count)
                .subscribe({
                    next: (data) => {
                        // Sensor data object: { id, temperature, humidity, timestamp }
                        const div = document.createElement('div');
                        div.className = 'alert alert-info p-1 mb-1';
                        div.innerHTML = `
                            <small>
                                #${data.id}: ??? ${data.temperature.toFixed(1)}°C | ?? ${data.humidity.toFixed(1)}%
                            </small>
                        `;
                        sensorResult.appendChild(div);
                        sensorResult.scrollTop = sensorResult.scrollHeight;
                    },
                    error: (err) => {
                        logEvent('? Sensor stream hatas?: ' + err.message);
                    },
                    complete: () => {
                        logEvent('? Sensor stream tamamland?');
                        enableSensorButtons(true);
                    }
                });

            enableSensorButtons(false);
        } catch (err) {
            logEvent('? Hata: ' + err.message);
        }
    });

    document.getElementById('stopSensorBtn').addEventListener('click', function () {
        if (sensorSubscription) {
            sensorSubscription.dispose();
            logEvent('?? Sensor stream durduruldu');
            enableSensorButtons(true);
        }
    });

    // ====================================================================
    // 4. STOCK PRICE STREAM (SERVER-TO-CLIENT)
    // ====================================================================
    const stockPrices = [];
    const canvas = document.getElementById('stockChart');
    const ctx = canvas.getContext('2d');

    document.getElementById('startStockBtn').addEventListener('click', async function () {
        const symbol = document.getElementById('stockSymbol').value;
        const count = parseInt(document.getElementById('stockCount').value);
        stockPrices.length = 0; // Array'i temizle

        try {
            logEvent(`?? Stock stream ba?lat?ld?: ${symbol}`);

            stockSubscription = connection.stream("StreamStockPrices", symbol, count)
                .subscribe({
                    next: (stockData) => {
                        // stockData: { symbol, price, change, timestamp }
                        stockPrices.push(stockData.price);
                        drawStockChart();
                        logEvent(`?? ${symbol}: $${stockData.price.toFixed(2)} (${stockData.change > 0 ? '+' : ''}${stockData.change.toFixed(2)})`);
                    },
                    error: (err) => {
                        logEvent('? Stock stream hatas?: ' + err.message);
                    },
                    complete: () => {
                        logEvent('? Stock stream tamamland?');
                        enableStockButtons(true);
                    }
                });

            enableStockButtons(false);
        } catch (err) {
            logEvent('? Hata: ' + err.message);
        }
    });

    document.getElementById('stopStockBtn').addEventListener('click', function () {
        if (stockSubscription) {
            stockSubscription.dispose();
            logEvent('?? Stock stream durduruldu');
            enableStockButtons(true);
        }
    });

    function drawStockChart() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        if (stockPrices.length === 0) return;

        const padding = 20;
        const width = canvas.width - 2 * padding;
        const height = canvas.height - 2 * padding;

        const min = Math.min(...stockPrices);
        const max = Math.max(...stockPrices);
        const range = max - min || 1;

        // Çizgi çiz
        ctx.strokeStyle = '#007bff';
        ctx.lineWidth = 2;
        ctx.beginPath();

        stockPrices.forEach((price, index) => {
            const x = padding + (index / (stockPrices.length - 1 || 1)) * width;
            const y = padding + height - ((price - min) / range) * height;

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();
    }

    // ====================================================================
    // 5. PROGRESS STREAM (SERVER-TO-CLIENT)
    // ====================================================================
    document.getElementById('startProgressBtn').addEventListener('click', async function () {
        try {
            logEvent('?? Progress stream ba?lat?ld?');

            progressSubscription = connection.stream("StreamProgress")
                .subscribe({
                    next: (progressData) => {
                        // progressData: { percentage, message, timestamp }
                        const progressBar = document.getElementById('progressBar');
                        progressBar.style.width = progressData.percentage + '%';
                        progressBar.textContent = progressData.percentage + '%';
                        document.getElementById('progressMessage').innerHTML = `<small>${progressData.message}</small>`;
                        
                        logEvent(`? Progress: ${progressData.percentage}% - ${progressData.message}`);
                    },
                    error: (err) => {
                        logEvent('? Progress stream hatas?: ' + err.message);
                    },
                    complete: () => {
                        logEvent('? Progress stream tamamland?');
                        enableProgressButtons(true);
                    }
                });

            enableProgressButtons(false);
        } catch (err) {
            logEvent('? Hata: ' + err.message);
        }
    });

    document.getElementById('stopProgressBtn').addEventListener('click', function () {
        if (progressSubscription) {
            progressSubscription.dispose();
            logEvent('?? Progress stream durduruldu');
            enableProgressButtons(true);
        }
    });

    // ====================================================================
    // 6. UPLOAD STREAM (CLIENT-TO-SERVER)
    // ====================================================================
    document.getElementById('uploadBtn').addEventListener('click', async function () {
        const data = document.getElementById('uploadData').value;
        const lines = data.split('\n').filter(l => l.trim() !== '');

        if (lines.length === 0) {
            alert('En az bir sat?r girin!');
            return;
        }

        try {
            logEvent('?? Upload stream ba?lat?ld?');
            document.getElementById('uploadStatus').textContent = 'Upload ediliyor...';

            // Subject ile client-to-server streaming
            const subject = new signalR.Subject();
            
            // Server'a stream gönder
            connection.send("UploadStream", subject);

            // Upload progress handler
            connection.on("UploadProgress", (count) => {
                document.getElementById('uploadStatus').textContent = `${count} item yüklendi...`;
                logEvent(`?? Upload progress: ${count}`);
            });

            // Upload complete handler
            connection.on("UploadComplete", (result) => {
                document.getElementById('uploadStatus').innerHTML = 
                    `? Tamamland?: ${result.totalItems} item yüklendi`;
                logEvent(`? Upload tamamland?: ${result.totalItems} items`);
            });

            // Her sat?r? stream et
            for (const line of lines) {
                subject.next(line);
                await new Promise(resolve => setTimeout(resolve, 200)); // 200ms delay
            }

            // Stream'i tamamla
            subject.complete();

        } catch (err) {
            logEvent('? Upload hatas?: ' + err.message);
        }
    });

    // ====================================================================
    // 7. SUM STREAM (CLIENT-TO-SERVER)
    // ====================================================================
    document.getElementById('sumBtn').addEventListener('click', async function () {
        const input = document.getElementById('numbersInput').value;
        const numbers = input.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));

        if (numbers.length === 0) {
            alert('Geçerli say?lar girin!');
            return;
        }

        try {
            logEvent('?? Sum stream ba?lat?ld?');
            document.getElementById('sumValue').textContent = '0';
            document.getElementById('finalSum').textContent = '-';

            const subject = new signalR.Subject();

            // Ara toplam handler
            connection.on("StreamSum", (sum) => {
                document.getElementById('sumValue').textContent = sum;
                logEvent(`? Ara toplam: ${sum}`);
            });

            // invoke() ile stream gönder ve sonucu bekle
            const invokePromise = connection.invoke("SumStream", subject);

            // Say?lar? stream et
            for (const num of numbers) {
                subject.next(num);
                await new Promise(resolve => setTimeout(resolve, 300));
            }

            subject.complete();

            // Nihai sonucu bekle
            const finalSum = await invokePromise;
            document.getElementById('finalSum').textContent = finalSum;
            logEvent(`? Nihai toplam: ${finalSum}`);

        } catch (err) {
            logEvent('? Sum hatas?: ' + err.message);
        }
    });

    // ====================================================================
    // YARDIMCI FONKS?YONLAR
    // ====================================================================

    function enableButtons(enabled) {
        const buttons = [
            'startCounterBtn', 'startTimeBtn', 'startSensorBtn',
            'startStockBtn', 'startProgressBtn', 'uploadBtn', 'sumBtn'
        ];
        buttons.forEach(id => {
            document.getElementById(id).disabled = !enabled;
        });
    }

    function enableCounterButtons(start) {
        document.getElementById('startCounterBtn').disabled = !start;
        document.getElementById('stopCounterBtn').disabled = start;
    }

    function enableTimeButtons(start) {
        document.getElementById('startTimeBtn').disabled = !start;
        document.getElementById('stopTimeBtn').disabled = start;
    }

    function enableSensorButtons(start) {
        document.getElementById('startSensorBtn').disabled = !start;
        document.getElementById('stopSensorBtn').disabled = start;
    }

    function enableStockButtons(start) {
        document.getElementById('startStockBtn').disabled = !start;
        document.getElementById('stopStockBtn').disabled = start;
    }

    function enableProgressButtons(start) {
        document.getElementById('startProgressBtn').disabled = !start;
        document.getElementById('stopProgressBtn').disabled = start;
    }

    function logEvent(message) {
        const log = document.getElementById('streamLog');
        const time = new Date().toLocaleTimeString();
        const div = document.createElement('div');
        div.innerHTML = `<span style="color: #666;">[${time}]</span> ${message}`;
        log.appendChild(div);
        log.scrollTop = log.scrollHeight;
    }

    document.getElementById('clearLogBtn').addEventListener('click', () => {
        document.getElementById('streamLog').innerHTML = '';
    });
});
