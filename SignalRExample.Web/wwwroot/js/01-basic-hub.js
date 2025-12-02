// ====================================================================
// 01 - TEMEL S?GNALR HUB KULLANIMI
// ====================================================================
// Bu dosya, SignalR'?n temel kullan?m?n? gösterir:
// - Hub ba?lant?s? kurma
// - Ba?lant?y? kesme
// - Sunucuya mesaj gönderme
// - Sunucudan mesaj alma
// - Sunucu methodlar?n? ça??rma
// ====================================================================

// SignalR ba?lant?s? için de?i?ken
let connection = null;

// Sayfa yüklendi?inde çal??acak kod
document.addEventListener('DOMContentLoaded', function () {
    // DOM elementlerini seç
    const connectBtn = document.getElementById('connectBtn');
    const disconnectBtn = document.getElementById('disconnectBtn');
    const sendBtn = document.getElementById('sendBtn');
    const getTimeBtn = document.getElementById('getTimeBtn');
    const userInput = document.getElementById('userInput');
    const messageInput = document.getElementById('messageInput');
    const connectionStatus = document.getElementById('connectionStatus');
    const connectionId = document.getElementById('connectionId');
    const messagesList = document.getElementById('messagesList');
    const serverTime = document.getElementById('serverTime');

    // ====================================================================
    // BA?LANTI OLU?TURMA
    // ====================================================================
    connectBtn.addEventListener('click', function () {
        // HubConnectionBuilder ile yeni bir ba?lant? olu?tur
        connection = new signalR.HubConnectionBuilder()
            .withUrl("/myhub")  // Hub endpoint URL'i (Program.cs'de tan?mlanan)
            .configureLogging(signalR.LogLevel.Information)  // Log seviyesi
            .withAutomaticReconnect()  // Otomatik yeniden ba?lanma
            .build();

        // ====================================================================
        // SUNUCUDAN MESAJ ALMA - ReceiveMessage event'ini dinle
        // ====================================================================
        // Hub'dan "ReceiveMessage" event'i geldi?inde çal??acak kod
        connection.on("ReceiveMessage", function (user, message) {
            // Yeni bir list item olu?tur
            const li = document.createElement('li');
            li.className = 'list-group-item';
            
            // Zaman damgas? ekle
            const timestamp = new Date().toLocaleTimeString();
            li.innerHTML = `<strong>${user}</strong> (${timestamp}): ${message}`;
            
            // Listeye ekle
            messagesList.appendChild(li);
            
            // Liste çok uzarsa scroll'u en alta kayd?r
            messagesList.scrollTop = messagesList.scrollHeight;
        });

        // ====================================================================
        // BA?LANTIYI BA?LAT
        // ====================================================================
        connection.start()
            .then(function () {
                // Ba?lant? ba?ar?l?
                console.log('SignalR ba?lant?s? kuruldu!');
                
                // UI'? güncelle
                connectionStatus.textContent = 'Ba?l?';
                connectionStatus.parentElement.className = 'alert alert-success';
                connectionId.textContent = connection.connectionId;
                
                // Butonlar? etkinle?tir/devre d??? b?rak
                connectBtn.disabled = true;
                disconnectBtn.disabled = false;
                sendBtn.disabled = false;
                getTimeBtn.disabled = false;
                
                // Bildirim mesaj? ekle
                addSystemMessage('Ba?lant? ba?ar?yla kuruldu!');
            })
            .catch(function (err) {
                // Ba?lant? hatas?
                console.error('SignalR ba?lant? hatas?:', err);
                connectionStatus.textContent = 'Ba?lant? Hatas?';
                connectionStatus.parentElement.className = 'alert alert-danger';
                addSystemMessage('Ba?lant? hatas?: ' + err.toString(), 'danger');
            });
    });

    // ====================================================================
    // BA?LANTIYI KESME
    // ====================================================================
    disconnectBtn.addEventListener('click', function () {
        if (connection) {
            connection.stop()
                .then(function () {
                    console.log('Ba?lant? kesildi');
                    updateUIOnDisconnect();
                    addSystemMessage('Ba?lant? kesildi');
                })
                .catch(function (err) {
                    console.error('Ba?lant? kesme hatas?:', err);
                });
        }
    });

    // ====================================================================
    // SUNUCUYA MESAJ GÖNDERME
    // ====================================================================
    sendBtn.addEventListener('click', function () {
        const user = userInput.value || 'Anonim';
        const message = messageInput.value;

        if (!message) {
            alert('Lütfen bir mesaj girin!');
            return;
        }

        // Hub'daki SendMessage methodunu ça??r
        // invoke() methodu sunucu taraf?ndaki method'u ça??r?r
        connection.invoke("SendMessage", user, message)
            .then(function () {
                console.log('Mesaj gönderildi');
                messageInput.value = '';  // Input'u temizle
            })
            .catch(function (err) {
                console.error('Mesaj gönderme hatas?:', err);
                addSystemMessage('Mesaj gönderilemedi: ' + err.toString(), 'danger');
            });
    });

    // ====================================================================
    // SUNUCU METHODUNU ÇA?IRMA VE SONUÇ ALMA
    // ====================================================================
    getTimeBtn.addEventListener('click', function () {
        // invoke() ile sunucudaki GetServerTime methodunu ça??r ve sonucu al
        connection.invoke("GetServerTime")
            .then(function (result) {
                // Method'un döndürdü?ü de?er
                serverTime.textContent = result;
                console.log('Sunucu saati:', result);
            })
            .catch(function (err) {
                console.error('Sunucu saati alma hatas?:', err);
                serverTime.textContent = 'Hata!';
            });
    });

    // Enter tu?u ile mesaj gönderme
    messageInput.addEventListener('keypress', function (e) {
        if (e.key === 'Enter' && !sendBtn.disabled) {
            sendBtn.click();
        }
    });

    // ====================================================================
    // BA?LANTI DURUMU ?ZLEME
    // ====================================================================
    // Ba?lant? yeniden kuruldu?unda
    document.addEventListener('reconnecting', function () {
        connectionStatus.textContent = 'Yeniden Ba?lan?yor...';
        connectionStatus.parentElement.className = 'alert alert-warning';
        addSystemMessage('Yeniden ba?lan?l?yor...', 'warning');
    });

    // Ba?lant? yeniden kuruldu?unda
    document.addEventListener('reconnected', function () {
        connectionStatus.textContent = 'Ba?l?';
        connectionStatus.parentElement.className = 'alert alert-success';
        connectionId.textContent = connection.connectionId;
        addSystemMessage('Yeniden ba?land?!', 'success');
    });

    // Ba?lant? tamamen kesildi?inde
    document.addEventListener('close', function () {
        updateUIOnDisconnect();
        addSystemMessage('Ba?lant? kapand?', 'danger');
    });

    // ====================================================================
    // YARDIMCI FONKS?YONLAR
    // ====================================================================
    
    // Sistem mesaj? ekle
    function addSystemMessage(message, type = 'info') {
        const li = document.createElement('li');
        li.className = `list-group-item list-group-item-${type}`;
        const timestamp = new Date().toLocaleTimeString();
        li.innerHTML = `<em>Sistem (${timestamp}): ${message}</em>`;
        messagesList.appendChild(li);
    }

    // Ba?lant? kesildi?inde UI'? güncelle
    function updateUIOnDisconnect() {
        connectionStatus.textContent = 'Ba?lant? Yok';
        connectionStatus.parentElement.className = 'alert alert-info';
        connectionId.textContent = '-';
        connectBtn.disabled = false;
        disconnectBtn.disabled = true;
        sendBtn.disabled = true;
        getTimeBtn.disabled = true;
    }
});
