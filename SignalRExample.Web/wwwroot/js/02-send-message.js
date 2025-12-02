// ====================================================================
// 02 - ?STEMC?DEN SUNUCUYA MESAJ GÖNDERME
// ====================================================================
// Bu dosya, istemciden sunucuya farkl? türde veri gönderme yöntemlerini gösterir:
// - Basit string parametreler
// - Complex object gönderme
// - Çoklu farkl? tip parametreler
// - Array/List gönderme
// - Geri dönü? de?eri alma
// - Validation ve hata yönetimi
// - Caller-specific i?lemler
// ====================================================================

let connection = null;

document.addEventListener('DOMContentLoaded', function () {
    // DOM elementleri
    const connectBtn = document.getElementById('connectBtn');
    const connectionStatus = document.getElementById('connectionStatus');
    const messagesList = document.getElementById('messagesList');
    const clearBtn = document.getElementById('clearBtn');

    // ====================================================================
    // BA?LANTI KURMA
    // ====================================================================
    connectBtn.addEventListener('click', async function () {
        connection = new signalR.HubConnectionBuilder()
            .withUrl("/chathub")
            .configureLogging(signalR.LogLevel.Information)
            .withAutomaticReconnect()
            .build();

        // Event listeners'? kaydet
        registerEventListeners();

        try {
            await connection.start();
            console.log('SignalR ba?lant?s? kuruldu');
            connectionStatus.textContent = 'Ba?l?';
            connectionStatus.parentElement.className = 'alert alert-success';
            enableButtons(true);
            connectBtn.disabled = true;
        } catch (err) {
            console.error('Ba?lant? hatas?:', err);
            connectionStatus.textContent = 'Ba?lant? Hatas?';
            connectionStatus.parentElement.className = 'alert alert-danger';
        }
    });

    // ====================================================================
    // EVENT LISTENERS KAYDETME
    // ====================================================================
    function registerEventListeners() {
        // 1. Basit mesaj alma
        connection.on("ReceiveMessage", (user, message) => {
            addMessage(`<strong>${user}:</strong> ${message}`, 'primary');
        });

        // 2. Complex object alma
        connection.on("ReceiveChatMessage", (messageObj) => {
            const time = new Date(messageObj.timestamp).toLocaleTimeString();
            const typeClass = messageObj.messageType === 'Important' ? 'warning' : 
                             messageObj.messageType === 'Urgent' ? 'danger' : 'info';
            addMessage(
                `<strong>${messageObj.user}</strong> (${time}): ${messageObj.message} 
                <span class="badge bg-${typeClass}">${messageObj.messageType}</span>`,
                typeClass
            );
        });

        // 3. Notification alma
        connection.on("ReceiveNotification", (notification) => {
            const time = new Date(notification.Timestamp).toLocaleTimeString();
            addMessage(
                `<strong>${notification.Title}</strong><br>
                ${notification.Message}<br>
                <small>Tip: ${notification.Type}, Öncelik: ${notification.Priority}, Saat: ${time}</small>`,
                notification.Type
            );
        });

        // 4. Toplu mesaj alma
        connection.on("ReceiveBulkMessages", (messages) => {
            addMessage(
                `<strong>Toplu Mesajlar (${messages.length} adet):</strong><br>` +
                messages.map((msg, i) => `${i + 1}. ${msg}`).join('<br>'),
                'secondary'
            );
        });

        // 5. Private mesaj alma
        connection.on("ReceivePrivateMessage", (message, connectionId) => {
            addMessage(
                `<strong>Private:</strong> ${message}<br><small>Connection ID: ${connectionId}</small>`,
                'success'
            );
        });

        // 6. Dynamic data alma
        connection.on("ReceiveDynamicData", (data) => {
            addMessage(
                `<strong>Dynamic Data:</strong> ${JSON.stringify(data, null, 2)}`,
                'dark'
            );
        });
    }

    // ====================================================================
    // 1. BAS?T STRING PARAMETRELER
    // ====================================================================
    document.getElementById('sendSimpleBtn').addEventListener('click', async function () {
        const user = document.getElementById('simpleUser').value || 'Anonim';
        const message = document.getElementById('simpleMessage').value;

        if (!message) {
            alert('Mesaj giriniz!');
            return;
        }

        try {
            // invoke() ile method ça??rma - geri dönü? de?eri yok
            await connection.invoke("SendMessage", user, message);
            console.log('Basit mesaj gönderildi');
            document.getElementById('simpleMessage').value = '';
        } catch (err) {
            console.error('Hata:', err);
            alert('Mesaj gönderilemedi: ' + err.message);
        }
    });

    // ====================================================================
    // 2. COMPLEX OBJECT GÖNDERME
    // ====================================================================
    document.getElementById('sendObjectBtn').addEventListener('click', async function () {
        const user = document.getElementById('objectUser').value || 'Anonim';
        const message = document.getElementById('objectMessage').value;
        const messageType = document.getElementById('messageType').value;

        if (!message) {
            alert('Mesaj giriniz!');
            return;
        }

        // JavaScript object olu?tur
        const chatMessage = {
            user: user,
            message: message,
            messageType: messageType
            // timestamp sunucu taraf?nda eklenecek
        };

        try {
            // Object'i direkt gönder
            await connection.invoke("SendChatMessage", chatMessage);
            console.log('Complex object gönderildi:', chatMessage);
            document.getElementById('objectMessage').value = '';
        } catch (err) {
            console.error('Hata:', err);
            alert('Mesaj gönderilemedi: ' + err.message);
        }
    });

    // ====================================================================
    // 3. ÇOKLU FARKLI T?P PARAMETRELER
    // ====================================================================
    document.getElementById('sendNotificationBtn').addEventListener('click', async function () {
        const title = document.getElementById('notifTitle').value;
        const message = document.getElementById('notifMessage').value;
        const type = document.getElementById('notifType').value;
        const priority = parseInt(document.getElementById('notifPriority').value);

        if (!title || !message) {
            alert('Ba?l?k ve mesaj giriniz!');
            return;
        }

        try {
            // Farkl? tiplerde 4 parametre gönder (string, string, string, int)
            await connection.invoke("SendNotification", title, message, type, priority);
            console.log('Notification gönderildi');
            document.getElementById('notifTitle').value = '';
            document.getElementById('notifMessage').value = '';
        } catch (err) {
            console.error('Hata:', err);
        }
    });

    // ====================================================================
    // 4. ARRAY/LIST GÖNDERME
    // ====================================================================
    document.getElementById('sendBulkBtn').addEventListener('click', async function () {
        const text = document.getElementById('bulkMessages').value;
        
        if (!text) {
            alert('Mesaj giriniz!');
            return;
        }

        // Her sat?r? array'e çevir
        const messages = text.split('\n').filter(m => m.trim() !== '').slice(0, 5);

        if (messages.length === 0) {
            alert('En az bir mesaj giriniz!');
            return;
        }

        try {
            // Array gönder
            await connection.invoke("SendBulkMessages", messages);
            console.log('Toplu mesaj gönderildi:', messages);
            document.getElementById('bulkMessages').value = '';
        } catch (err) {
            console.error('Hata:', err);
        }
    });

    // ====================================================================
    // 5A. GER? DÖNÜ? DE?ER? ALMA - STRING
    // ====================================================================
    document.getElementById('echoBtn').addEventListener('click', async function () {
        const message = document.getElementById('echoInput').value;

        if (!message) {
            alert('Mesaj giriniz!');
            return;
        }

        try {
            // invoke() ile geri dönü? de?eri al
            const result = await connection.invoke("EchoMessage", message);
            document.getElementById('echoResult').textContent = result;
            console.log('Echo yan?t?:', result);
        } catch (err) {
            console.error('Hata:', err);
            document.getElementById('echoResult').textContent = 'Hata!';
        }
    });

    // ====================================================================
    // 5B. GER? DÖNÜ? DE?ER? ALMA - OBJECT
    // ====================================================================
    document.getElementById('getInfoBtn').addEventListener('click', async function () {
        const message = document.getElementById('infoInput').value;

        if (!message) {
            alert('Mesaj giriniz!');
            return;
        }

        try {
            // invoke() ile object al
            const messageInfo = await connection.invoke("GetMessageInfo", message);
            
            // Object'i görüntüle
            const resultDiv = document.getElementById('infoResult');
            resultDiv.innerHTML = `
                <small>
                    <strong>User:</strong> ${messageInfo.user}<br>
                    <strong>Message:</strong> ${messageInfo.message}<br>
                    <strong>Type:</strong> ${messageInfo.messageType}<br>
                    <strong>Time:</strong> ${new Date(messageInfo.timestamp).toLocaleTimeString()}
                </small>
            `;
            console.log('Mesaj bilgisi:', messageInfo);
        } catch (err) {
            console.error('Hata:', err);
            document.getElementById('infoResult').innerHTML = '<small class="text-danger">Hata!</small>';
        }
    });

    // ====================================================================
    // 5C. ASYNC ??LEM VE GER? DÖNÜ?
    // ====================================================================
    document.getElementById('calculateBtn').addEventListener('click', async function () {
        const a = parseInt(document.getElementById('calcA').value);
        const b = parseInt(document.getElementById('calcB').value);

        if (isNaN(a) || isNaN(b)) {
            alert('Geçerli say? giriniz!');
            return;
        }

        const btn = this;
        btn.disabled = true;
        btn.textContent = 'Hesaplan?yor...';

        try {
            // Async i?lem - 1 saniye bekleyecek
            const result = await connection.invoke("CalculateAsync", a, b);
            document.getElementById('calcResult').textContent = result;
            console.log('Hesaplama sonucu:', result);
        } catch (err) {
            console.error('Hata:', err);
            document.getElementById('calcResult').textContent = 'Hata!';
        } finally {
            btn.disabled = false;
            btn.textContent = 'Hesapla';
        }
    });

    // ====================================================================
    // 6. VALIDATION VE HATA YÖNET?M?
    // ====================================================================
    document.getElementById('sendValidatedBtn').addEventListener('click', async function () {
        const user = document.getElementById('validUser').value;
        const message = document.getElementById('validMessage').value;
        const errorDiv = document.getElementById('validationError');

        errorDiv.style.display = 'none';

        try {
            // Sunucu taraf?nda validation yap?lacak
            await connection.invoke("SendValidatedMessage", user, message);
            console.log('Validated mesaj gönderildi');
            document.getElementById('validUser').value = '';
            document.getElementById('validMessage').value = '';
        } catch (err) {
            // HubException yakalan?r
            console.error('Validation hatas?:', err);
            errorDiv.textContent = err.message;
            errorDiv.style.display = 'block';
        }
    });

    // ====================================================================
    // 7A. CALLER - SADECE GÖNDERENE YANIT
    // ====================================================================
    document.getElementById('sendPrivateBtn').addEventListener('click', async function () {
        const message = document.getElementById('privateMsg').value;

        if (!message) {
            alert('Mesaj giriniz!');
            return;
        }

        try {
            // Sadece bu istemciye yan?t gelecek
            await connection.invoke("SendPrivateMessage", message);
            console.log('Private mesaj gönderildi');
            document.getElementById('privateMsg').value = '';
        } catch (err) {
            console.error('Hata:', err);
        }
    });

    // ====================================================================
    // 7B. OTHERS - GÖNDEREN HAR?Ç D??ERLER?NE
    // ====================================================================
    document.getElementById('sendOthersBtn').addEventListener('click', async function () {
        const user = document.getElementById('othersUser').value || 'Anonim';
        const message = document.getElementById('othersMsg').value;

        if (!message) {
            alert('Mesaj giriniz!');
            return;
        }

        try {
            // Sadece di?er istemcilere gidecek
            await connection.invoke("BroadcastToOthers", user, message);
            console.log('Di?erlerine mesaj gönderildi (bu istemcide görünmeyecek)');
            document.getElementById('othersMsg').value = '';
            
            // Kendi ekran?m?za bilgi ekle
            addMessage(`<em>Di?erlerine gönderildi: ${message}</em>`, 'light');
        } catch (err) {
            console.error('Hata:', err);
        }
    });

    // ====================================================================
    // YARDIMCI FONKS?YONLAR
    // ====================================================================
    
    // Butonlar? aktif/pasif yap
    function enableButtons(enabled) {
        const buttons = [
            'sendSimpleBtn', 'sendObjectBtn', 'sendNotificationBtn', 'sendBulkBtn',
            'echoBtn', 'getInfoBtn', 'calculateBtn', 'sendValidatedBtn',
            'sendPrivateBtn', 'sendOthersBtn'
        ];
        
        buttons.forEach(id => {
            document.getElementById(id).disabled = !enabled;
        });
    }

    // Mesaj ekle
    function addMessage(content, type = 'secondary') {
        const div = document.createElement('div');
        div.className = `alert alert-${type} alert-dismissible fade show`;
        div.innerHTML = `
            ${content}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        messagesList.appendChild(div);
        messagesList.scrollTop = messagesList.scrollHeight;
    }

    // Mesajlar? temizle
    clearBtn.addEventListener('click', function () {
        messagesList.innerHTML = '';
    });
});
