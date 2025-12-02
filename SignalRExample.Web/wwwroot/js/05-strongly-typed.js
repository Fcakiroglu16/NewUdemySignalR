// ====================================================================
// 05 - STRONGLY TYPED HUBS
// ====================================================================
// Strongly Typed Hubs, client method'lar?n? interface ile tan?mlayarak
// type-safe calls ve IntelliSense deste?i sa?lar
// ====================================================================

let connection = null;

document.addEventListener('DOMContentLoaded', function () {
    const connectBtn = document.getElementById('connectBtn');
    const connectionStatus = document.getElementById('connectionStatus');
    const connectionId = document.getElementById('connectionId');

    // ====================================================================
    // BA?LANTI KURMA
    // ====================================================================
    connectBtn.addEventListener('click', async function () {
        connection = new signalR.HubConnectionBuilder()
            .withUrl("/typedhub")
            .configureLogging(signalR.LogLevel.Information)
            .withAutomaticReconnect()
            .build();

        // ====================================================================
        // TYPE-SAFE EVENT HANDLERS
        // Sunucu taraf?nda ITypedHubClient interface'inde tan?ml? methodlar
        // ====================================================================

        // 1. ReceiveMessage - Interface'de tan?ml?
        connection.on("ReceiveMessage", (user, message) => {
            addMessage(`<strong>${user}:</strong> ${message}`);
        });

        // 2. ReceiveNotification - Interface'de tan?ml?
        connection.on("ReceiveNotification", (notification) => {
            // notification object: { title, message, type, timestamp }
            const time = new Date(notification.timestamp).toLocaleTimeString();
            addNotification(notification.title, notification.message, notification.type, time);
        });

        // 3. ReceiveTypedMessage - Interface'de tan?ml?
        connection.on("ReceiveTypedMessage", (typedMessage) => {
            // typedMessage object: { id, sender, content, category, timestamp, isRead }
            addTypedMessage(typedMessage);
        });

        // 4. UpdateProgress - Interface'de tan?ml?
        connection.on("UpdateProgress", (percentage) => {
            updateProgressBar(percentage);
        });

        // 5. ReceiveError - Interface'de tan?ml?
        connection.on("ReceiveError", (errorMessage) => {
            showError(errorMessage);
        });

        // Ba?lant?y? ba?lat
        try {
            await connection.start();
            console.log('Strongly Typed Hub ba?lant?s? kuruldu');
            
            connectionStatus.textContent = 'Ba?l? ?';
            connectionStatus.parentElement.className = 'alert alert-success';
            connectionId.textContent = connection.connectionId;
            
            connectBtn.disabled = true;
            enableButtons(true);
        } catch (err) {
            console.error('Ba?lant? hatas?:', err);
            connectionStatus.textContent = 'Ba?lant? Hatas? ?';
            connectionStatus.parentElement.className = 'alert alert-danger';
        }
    });

    // ====================================================================
    // TYPE-SAFE METHOD CALLS
    // ====================================================================

    // Basit mesaj gönderme
    document.getElementById('sendMsgBtn').addEventListener('click', async function () {
        const user = document.getElementById('userInput').value || 'Anonim';
        const message = document.getElementById('messageInput').value;

        if (!message) {
            alert('Mesaj giriniz!');
            return;
        }

        try {
            // Hub'daki SendMessage method'unu ça??r
            // Bu method Clients.All.ReceiveMessage() ça??racak
            await connection.invoke("SendMessage", user, message);
            document.getElementById('messageInput').value = '';
        } catch (err) {
            console.error('Hata:', err);
        }
    });

    // Type-safe notification gönderme
    document.getElementById('sendNotifBtn').addEventListener('click', async function () {
        const title = document.getElementById('notifTitle').value;
        const message = document.getElementById('notifMessage').value;
        const type = document.getElementById('notifType').value;

        if (!title || !message) {
            alert('Ba?l?k ve mesaj giriniz!');
            return;
        }

        try {
            // Hub'daki SendNotification method'unu ça??r
            // Bu method Clients.All.ReceiveNotification() ça??racak
            await connection.invoke("SendNotification", title, message, type);
            document.getElementById('notifTitle').value = '';
            document.getElementById('notifMessage').value = '';
        } catch (err) {
            console.error('Hata:', err);
        }
    });

    // Complex typed message gönderme
    document.getElementById('sendTypedBtn').addEventListener('click', async function () {
        const sender = document.getElementById('typedSender').value || 'Anonim';
        const content = document.getElementById('typedContent').value;
        const category = document.getElementById('typedCategory').value;

        if (!content) {
            alert('?çerik giriniz!');
            return;
        }

        try {
            // Hub'daki SendTypedMessage method'unu ça??r
            // Bu method Clients.All.ReceiveTypedMessage() ça??racak
            await connection.invoke("SendTypedMessage", sender, content, category);
            document.getElementById('typedContent').value = '';
        } catch (err) {
            console.error('Hata:', err);
        }
    });

    // Progress tracking
    document.getElementById('progressBtn').addEventListener('click', async function () {
        const btn = this;
        btn.disabled = true;
        btn.textContent = '??leniyor...';

        // Progress bar'? s?f?rla
        updateProgressBar(0);

        try {
            // Hub'daki SimulateProgress method'unu ça??r
            // Bu method Clients.Caller.UpdateProgress() ça??racak
            await connection.invoke("SimulateProgress");
            btn.textContent = 'Tamamland?!';
            setTimeout(() => {
                btn.textContent = '??lemi Ba?lat';
                btn.disabled = false;
            }, 2000);
        } catch (err) {
            console.error('Hata:', err);
            btn.textContent = 'Hata!';
            btn.disabled = false;
        }
    });

    // Error handling test
    document.getElementById('processBtn').addEventListener('click', async function () {
        const data = document.getElementById('dataInput').value;

        try {
            // Hub'daki ProcessData method'unu ça??r
            // Bo? veri gönderilirse hata f?rlatacak
            await connection.invoke("ProcessData", data);
            
            // Ba?ar?l? ise hata divini gizle
            document.getElementById('errorDiv').style.display = 'none';
            document.getElementById('dataInput').value = '';
        } catch (err) {
            // Server-side exception yakalan?r
            console.error('Sunucu hatas?:', err);
        }
    });

    // ====================================================================
    // YARDIMCI FONKS?YONLAR
    // ====================================================================

    // Mesaj ekleme
    function addMessage(content) {
        const div = document.createElement('div');
        div.className = 'alert alert-primary p-2 mb-1';
        div.innerHTML = content;
        document.getElementById('messagesList').appendChild(div);
        scrollToBottom('messagesList');
    }

    // Bildirim ekleme
    function addNotification(title, message, type, time) {
        const typeClass = type === 'success' ? 'success' :
                         type === 'warning' ? 'warning' :
                         type === 'error' ? 'danger' : 'info';

        const div = document.createElement('div');
        div.className = `alert alert-${typeClass} p-2 mb-1`;
        div.innerHTML = `
            <strong>${title}</strong><br>
            ${message}<br>
            <small class="text-muted">${time}</small>
        `;
        document.getElementById('notificationsList').appendChild(div);
        scrollToBottom('notificationsList');
    }

    // Typed message ekleme
    function addTypedMessage(typedMessage) {
        const time = new Date(typedMessage.timestamp).toLocaleTimeString();
        const categoryBadge = typedMessage.category === 'important' ? 'warning' :
                             typedMessage.category === 'urgent' ? 'danger' : 'secondary';

        const div = document.createElement('div');
        div.className = 'alert alert-light border p-2 mb-1';
        div.innerHTML = `
            <strong>${typedMessage.sender}</strong>
            <span class="badge bg-${categoryBadge} float-end">${typedMessage.category}</span><br>
            ${typedMessage.content}<br>
            <small class="text-muted">ID: ${typedMessage.id.substring(0, 8)}... | ${time}</small>
        `;
        document.getElementById('typedMessagesList').appendChild(div);
        scrollToBottom('typedMessagesList');
    }

    // Progress bar güncelleme
    function updateProgressBar(percentage) {
        const progressBar = document.getElementById('progressBar');
        progressBar.style.width = percentage + '%';
        progressBar.textContent = percentage + '%';
        progressBar.setAttribute('aria-valuenow', percentage);

        // Renk de?i?tir
        if (percentage === 100) {
            progressBar.className = 'progress-bar bg-success';
        } else if (percentage > 50) {
            progressBar.className = 'progress-bar bg-info';
        } else {
            progressBar.className = 'progress-bar';
        }
    }

    // Hata gösterme
    function showError(errorMessage) {
        const errorDiv = document.getElementById('errorDiv');
        errorDiv.textContent = '? ' + errorMessage;
        errorDiv.style.display = 'block';

        // 5 saniye sonra gizle
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
    }

    // Scroll to bottom
    function scrollToBottom(elementId) {
        const element = document.getElementById(elementId);
        element.scrollTop = element.scrollHeight;
    }

    // Butonlar? aktif/pasif yap
    function enableButtons(enabled) {
        const buttons = ['sendMsgBtn', 'sendNotifBtn', 'sendTypedBtn', 'progressBtn', 'processBtn'];
        buttons.forEach(id => {
            document.getElementById(id).disabled = !enabled;
        });
    }

    // Temizle butonlar?
    document.getElementById('clearMsg').addEventListener('click', () => {
        document.getElementById('messagesList').innerHTML = '';
    });

    document.getElementById('clearNotif').addEventListener('click', () => {
        document.getElementById('notificationsList').innerHTML = '';
    });

    document.getElementById('clearTyped').addEventListener('click', () => {
        document.getElementById('typedMessagesList').innerHTML = '';
    });

    // Enter tu?u deste?i
    document.querySelectorAll('input[type="text"]').forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const card = input.closest('.card-body');
                const btn = card?.querySelector('button:not(.float-end)');
                if (btn && !btn.disabled) {
                    btn.click();
                }
            }
        });
    });
});
