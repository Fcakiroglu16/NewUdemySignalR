// ====================================================================
// 03 - SUNUCUDAN ?STEMC?YE MESAJ GÖNDERME
// ====================================================================
// Bu dosya, sunucudan istemciye farkl? yollarla mesaj gönderme senaryolar?n? gösterir:
// - Clients.All: Tüm istemcilere
// - Clients.Caller: Sadece ça??rana
// - Clients.Others: Ça??ran hariç di?erlerine
// - Clients.Client: Belirli bir istemciye
// - Clients.Clients: Belirli istemcilere (liste)
// - Clients.AllExcept: Belirtilen hariç tümüne
// - Background Service ile otomatik mesaj gönderme
// ====================================================================

let connection = null;

document.addEventListener('DOMContentLoaded', function () {
    // DOM elementleri
    const connectBtn = document.getElementById('connectBtn');
    const disconnectBtn = document.getElementById('disconnectBtn');
    const connectionStatus = document.getElementById('connectionStatus');
    const connectionId = document.getElementById('connectionId');

    // ====================================================================
    // BA?LANTI KURMA
    // ====================================================================
    connectBtn.addEventListener('click', async function () {
        connection = new signalR.HubConnectionBuilder()
            .withUrl("/notificationhub")
            .configureLogging(signalR.LogLevel.Information)
            .withAutomaticReconnect()
            .build();

        // Tüm event listener'lar? kaydet
        registerServerMessageHandlers();

        try {
            await connection.start();
            console.log('SignalR ba?lant?s? kuruldu');
            
            const connId = connection.connectionId;
            connectionStatus.textContent = 'Ba?l? ?';
            connectionStatus.parentElement.className = 'alert alert-success';
            connectionId.textContent = connId;

            connectBtn.disabled = true;
            disconnectBtn.disabled = false;
            enableAllButtons(true);

            // Connection ID'yi kopyalamay? kolayla?t?r
            connectionId.style.cursor = 'pointer';
            connectionId.title = 'Kopyalamak için t?klay?n';
            connectionId.addEventListener('click', function() {
                navigator.clipboard.writeText(connId);
                addSystemMessage(`Connection ID kopyaland?: ${connId}`);
            });

        } catch (err) {
            console.error('Ba?lant? hatas?:', err);
            connectionStatus.textContent = 'Ba?lant? Hatas? ?';
            connectionStatus.parentElement.className = 'alert alert-danger';
        }
    });

    // ====================================================================
    // BA?LANTIYI KESME
    // ====================================================================
    disconnectBtn.addEventListener('click', async function () {
        if (connection) {
            await connection.stop();
            connectionStatus.textContent = 'Ba?lant? Kesildi';
            connectionStatus.parentElement.className = 'alert alert-warning';
            connectBtn.disabled = false;
            disconnectBtn.disabled = true;
            enableAllButtons(false);
        }
    });

    // ====================================================================
    // SUNUCU MESAJ HANDLERLAR?
    // ====================================================================
    function registerServerMessageHandlers() {
        
        // 1. BROADCAST - Tüm istemcilere gönderilen mesajlar
        connection.on("ReceiveBroadcast", (message, timestamp) => {
            const time = new Date(timestamp).toLocaleTimeString();
            addBroadcastMessage(`${message} <small class="text-muted">(${time})</small>`);
        });

        // 2. PERSONAL - Sadece bu istemciye gönderilen mesajlar
        connection.on("ReceivePersonalMessage", (message, connId) => {
            addPersonalMessage(`${message} <small class="text-muted">(ID: ${connId})</small>`);
        });

        // 3. USER ACTION - Di?er kullan?c?lar?n aksiyonlar?
        connection.on("ReceiveUserAction", (userName, action, timestamp) => {
            const time = new Date(timestamp).toLocaleTimeString();
            addActionMessage(`<strong>${userName}</strong> ${action} <small class="text-muted">(${time})</small>`);
        });

        // 4. DIRECT MESSAGE - Belirli bir kullan?c?dan gelen direkt mesaj
        connection.on("ReceiveDirectMessage", (message, senderId) => {
            addDirectMessage(`${message} <small class="text-muted">(From: ${senderId})</small>`);
        });

        // 5. GROUP MESSAGE - Grup mesaj?
        connection.on("ReceiveGroupMessage", (message) => {
            addGroupMessage(message);
        });

        // 6. WELCOME - Ba?lant? kuruldu?unda ho? geldin mesaj?
        connection.on("ReceiveWelcome", (message) => {
            addSystemMessage(`?? ${message}`, 'success');
        });

        // 7. USER JOINED - Yeni kullan?c? ba?land?
        connection.on("ReceiveUserJoined", (connId, timestamp) => {
            const time = new Date(timestamp).toLocaleTimeString();
            addSystemMessage(`?? Yeni kullan?c? ba?land?: ${connId} (${time})`, 'info');
        });

        // 8. USER LEFT - Kullan?c? ayr?ld?
        connection.on("ReceiveUserLeft", (connId, timestamp) => {
            const time = new Date(timestamp).toLocaleTimeString();
            addSystemMessage(`?? Kullan?c? ayr?ld?: ${connId} (${time})`, 'warning');
        });

        // 9. SERVER NOTIFICATION - Otomatik sunucu mesaj? (Background Service)
        connection.on("ReceiveServerNotification", (message) => {
            addSystemMessage(`?? ${message}`, 'primary');
        });

        // 10. PUBLIC NOTIFICATION - Genel bildirim
        connection.on("ReceivePublicNotification", (message) => {
            addBroadcastMessage(`?? Genel Bildirim: ${message}`);
        });

        // 11. ADMIN NOTIFICATION - Admin bildirimi
        connection.on("ReceiveAdminNotification", (message) => {
            addPersonalMessage(`?? Admin: ${message}`);
        });
    }

    // ====================================================================
    // 1. BROADCAST - TÜM ?STEMC?LERE MESAJ GÖNDER
    // ====================================================================
    document.getElementById('broadcastBtn').addEventListener('click', async function () {
        const message = document.getElementById('broadcastInput').value;
        if (!message) {
            alert('Mesaj giriniz!');
            return;
        }

        try {
            // Clients.All kullan?lacak
            await connection.invoke("BroadcastMessage", message);
            document.getElementById('broadcastInput').value = '';
        } catch (err) {
            console.error('Hata:', err);
        }
    });

    // ====================================================================
    // 2. CALLER - SADECE ÇA?IRANA MESAJ GÖNDER
    // ====================================================================
    document.getElementById('toMeBtn').addEventListener('click', async function () {
        const message = document.getElementById('toMeInput').value;
        if (!message) {
            alert('Mesaj giriniz!');
            return;
        }

        try {
            // Clients.Caller kullan?lacak
            await connection.invoke("SendToMe", message);
            document.getElementById('toMeInput').value = '';
        } catch (err) {
            console.error('Hata:', err);
        }
    });

    // ====================================================================
    // 3. OTHERS - D??ERLER?NE MESAJ GÖNDER
    // ====================================================================
    document.getElementById('toOthersBtn').addEventListener('click', async function () {
        const userName = document.getElementById('userNameInput').value || 'Anonim';
        const action = document.getElementById('actionInput').value;
        
        if (!action) {
            alert('Aksiyon giriniz!');
            return;
        }

        try {
            // Clients.Others kullan?lacak
            await connection.invoke("NotifyOthers", userName, action);
            document.getElementById('actionInput').value = '';
            
            // Kendi ekran?m?za da göster
            addActionMessage(`<em>Ben (${userName}): ${action} (di?erlerine gönderildi)</em>`);
        } catch (err) {
            console.error('Hata:', err);
        }
    });

    // ====================================================================
    // 4. CLIENT - BEL?RL? B?R ?STEMC?YE MESAJ GÖNDER
    // ====================================================================
    document.getElementById('toSpecificBtn').addEventListener('click', async function () {
        const targetId = document.getElementById('targetIdInput').value;
        const message = document.getElementById('specificMsgInput').value;
        
        if (!targetId || !message) {
            alert('Connection ID ve mesaj giriniz!');
            return;
        }

        try {
            // Clients.Client(connectionId) kullan?lacak
            await connection.invoke("SendToSpecificClient", targetId, message);
            document.getElementById('specificMsgInput').value = '';
            addDirectMessage(`<em>Gönderildi: ${targetId}'ye "${message}"</em>`);
        } catch (err) {
            console.error('Hata:', err);
            alert('Mesaj gönderilemedi. Connection ID geçerli mi?');
        }
    });

    // ====================================================================
    // 5. CLIENTS - BEL?RL? ?STEMC?LERE MESAJ GÖNDER (L?STE)
    // ====================================================================
    document.getElementById('toMultipleBtn').addEventListener('click', async function () {
        const idsText = document.getElementById('multipleIdsInput').value;
        const message = document.getElementById('multipleMsgInput').value;
        
        if (!idsText || !message) {
            alert('Connection ID listesi ve mesaj giriniz!');
            return;
        }

        // Her sat?r? array'e çevir
        const connectionIds = idsText.split('\n')
            .map(id => id.trim())
            .filter(id => id !== '');

        if (connectionIds.length === 0) {
            alert('En az bir Connection ID giriniz!');
            return;
        }

        try {
            // Clients.Clients(List<string>) kullan?lacak
            await connection.invoke("SendToMultipleClients", connectionIds, message);
            document.getElementById('multipleMsgInput').value = '';
            addGroupMessage(`<em>Gönderildi: ${connectionIds.length} ki?iye "${message}"</em>`);
        } catch (err) {
            console.error('Hata:', err);
        }
    });

    // ====================================================================
    // 6. ALL EXCEPT - BEL?RT?LEN HAR?Ç TÜMÜNE MESAJ GÖNDER
    // ====================================================================
    document.getElementById('allExceptBtn').addEventListener('click', async function () {
        const exceptIdsText = document.getElementById('exceptIdsInput').value;
        const message = document.getElementById('exceptMsgInput').value;
        
        if (!message) {
            alert('Mesaj giriniz!');
            return;
        }

        // Hariç tutulacak ID'leri array'e çevir
        const excludedIds = exceptIdsText.split('\n')
            .map(id => id.trim())
            .filter(id => id !== '');

        try {
            // Clients.AllExcept(List<string>) kullan?lacak
            await connection.invoke("SendToAllExcept", excludedIds, message);
            document.getElementById('exceptMsgInput').value = '';
            
            if (excludedIds.length > 0) {
                addBroadcastMessage(`<em>Gönderildi (${excludedIds.length} ki?i hariç): "${message}"</em>`);
            }
        } catch (err) {
            console.error('Hata:', err);
        }
    });

    // ====================================================================
    // 7. MULTIPLE NOTIFICATIONS - ÇOKLU B?LD?R?M
    // ====================================================================
    document.getElementById('multiNotifBtn').addEventListener('click', async function () {
        const publicMsg = document.getElementById('publicMsgInput').value;
        const adminMsg = document.getElementById('adminMsgInput').value;
        
        if (!publicMsg || !adminMsg) {
            alert('Her iki mesaj? da giriniz!');
            return;
        }

        try {
            // Hem Clients.All hem Clients.Caller kullan?lacak
            await connection.invoke("SendMultipleNotifications", publicMsg, adminMsg);
            document.getElementById('publicMsgInput').value = '';
            document.getElementById('adminMsgInput').value = '';
        } catch (err) {
            console.error('Hata:', err);
        }
    });

    // ====================================================================
    // YARDIMCI FONKS?YONLAR - MESAJ EKLEME
    // ====================================================================
    
    function addBroadcastMessage(message) {
        addMessageToList('broadcastList', message, 'primary');
    }

    function addPersonalMessage(message) {
        addMessageToList('personalList', message, 'success');
    }

    function addActionMessage(message) {
        addMessageToList('actionsList', message, 'warning');
    }

    function addDirectMessage(message) {
        addMessageToList('directList', message, 'info');
    }

    function addGroupMessage(message) {
        addMessageToList('groupList', message, 'secondary');
    }

    function addSystemMessage(message, type = 'dark') {
        addMessageToList('systemList', message, type);
    }

    function addMessageToList(listId, message, type) {
        const list = document.getElementById(listId);
        const div = document.createElement('div');
        div.className = `alert alert-${type} p-2 mb-1`;
        div.innerHTML = message;
        list.appendChild(div);
        list.scrollTop = list.scrollHeight;
    }

    // Tüm butonlar? aktif/pasif yap
    function enableAllButtons(enabled) {
        const buttons = [
            'broadcastBtn', 'toMeBtn', 'toOthersBtn', 'toSpecificBtn',
            'toMultipleBtn', 'allExceptBtn', 'multiNotifBtn'
        ];
        
        buttons.forEach(id => {
            document.getElementById(id).disabled = !enabled;
        });
    }

    // Enter tu?u deste?i
    const inputs = document.querySelectorAll('input[type="text"], textarea');
    inputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                const card = input.closest('.col-md-3, .col-md-4');
                const btn = card?.querySelector('button');
                if (btn && !btn.disabled) {
                    e.preventDefault();
                    btn.click();
                }
            }
        });
    });
});
