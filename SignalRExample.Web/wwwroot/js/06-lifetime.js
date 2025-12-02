// 06 - CONNECTION LIFETIME EVENTS
let connection = null;
let durationInterval = null;
let heartbeatInterval = null;
let connectedAt = null;

document.addEventListener('DOMContentLoaded', function () {
    const connectBtn = document.getElementById('connectBtn');
    const disconnectBtn = document.getElementById('disconnectBtn');

    connectBtn.addEventListener('click', async function () {
        connection = new signalR.HubConnectionBuilder()
            .withUrl("/lifetimehub")
            .withAutomaticReconnect() // Otomatik reconnect
            .build();

        // Lifecycle event handlers
        connection.onreconnecting((error) => {
            addEvent('?? Yeniden ba?lan?yor...', 'warning');
            document.getElementById('connectionStatus').textContent = 'Yeniden Ba?lan?yor...';
        });

        connection.onreconnected((connectionId) => {
            addEvent('? Yeniden ba?land?: ' + connectionId, 'success');
            document.getElementById('connectionStatus').textContent = 'Ba?l? (Reconnected)';
        });

        connection.onclose((error) => {
            addEvent('? Ba?lant? kapand?', 'danger');
            stopDurationCounter();
            enableButtons(false);
        });

        // Server events
        connection.on("Welcome", (data) => {
            connectedAt = new Date(data.connectedAt);
            addEvent(`?? Ho? geldiniz! Total: ${data.totalUsers}`, 'success');
            document.getElementById('connectionId').textContent = data.connectionId;
            startDurationCounter();
        });

        connection.on("UserJoined", (data) => {
            addEvent(`?? Kullan?c? kat?ld?. Total: ${data.totalUsers}`, 'info');
        });

        connection.on("UserLeft", (data) => {
            addEvent(`?? Kullan?c? ayr?ld? (${data.connectionDuration.toFixed(1)}s). Total: ${data.totalUsers}`, 'secondary');
        });

        connection.on("HeartbeatResponse", (data) => {
            const duration = data.connectionDuration.toFixed(1);
            document.getElementById('heartbeatInfo').innerHTML = 
                `<small class="text-success">? Heartbeat OK (${duration}s)</small>`;
        });

        try {
            await connection.start();
            document.getElementById('connectionStatus').textContent = 'Ba?l?';
            connectBtn.disabled = true;
            disconnectBtn.disabled = false;
            enableButtons(true);
        } catch (err) {
            addEvent('? Ba?lant? hatas?: ' + err.message, 'danger');
        }
    });

    disconnectBtn.addEventListener('click', async () => {
        await connection.stop();
        connectBtn.disabled = false;
        disconnectBtn.disabled = true;
    });

    document.getElementById('getInfoBtn').addEventListener('click', async () => {
        const info = await connection.invoke("GetConnectionInfo");
        document.getElementById('connectionInfo').innerHTML = `
            <small>
                <strong>Connection ID:</strong> ${info.connectionId}<br>
                <strong>Connected At:</strong> ${new Date(info.connectedAt).toLocaleString()}<br>
                <strong>User Agent:</strong> ${info.userAgent}<br>
                <strong>IP Address:</strong> ${info.ipAddress}<br>
                <strong>Authenticated:</strong> ${info.isAuthenticated}
            </small>
        `;
    });

    document.getElementById('getUsersBtn').addEventListener('click', async () => {
        const data = await connection.invoke("GetConnectedUsers");
        const html = `<p><strong>Total: ${data.totalUsers}</strong></p>` +
            '<div class="list-group">' +
            data.connections.map(c => 
                `<div class="list-group-item p-1"><small>${c.connectionId.substring(0, 8)}... (${c.duration.toFixed(0)}s)</small></div>`
            ).join('') +
            '</div>';
        document.getElementById('usersList').innerHTML = html;
    });

    document.getElementById('heartbeatBtn').addEventListener('click', async () => {
        await connection.invoke("Heartbeat");
    });

    document.getElementById('autoHeartbeatBtn').addEventListener('click', function () {
        if (heartbeatInterval) {
            clearInterval(heartbeatInterval);
            heartbeatInterval = null;
            this.textContent = 'Otomatik Ba?lat';
            this.className = 'btn btn-outline-warning';
        } else {
            heartbeatInterval = setInterval(async () => {
                await connection.invoke("Heartbeat");
            }, 5000);
            this.textContent = 'Otomatik Durdur';
            this.className = 'btn btn-warning';
        }
    });

    document.getElementById('forceDisconnectBtn').addEventListener('click', async () => {
        await connection.invoke("ForceDisconnect");
        addEvent('?? Zorla disconnect edildi - reconnect bekleniyor...', 'warning');
    });

    document.getElementById('clearEvents').addEventListener('click', () => {
        document.getElementById('eventsList').innerHTML = '';
    });

    function addEvent(message, type = 'info') {
        const div = document.createElement('div');
        div.className = `alert alert-${type} p-2 mb-1`;
        div.innerHTML = `<small>${new Date().toLocaleTimeString()}: ${message}</small>`;
        document.getElementById('eventsList').appendChild(div);
    }

    function startDurationCounter() {
        durationInterval = setInterval(() => {
            if (connectedAt) {
                const duration = Math.floor((new Date() - connectedAt) / 1000);
                document.getElementById('duration').textContent = duration + 's';
            }
        }, 1000);
    }

    function stopDurationCounter() {
        if (durationInterval) {
            clearInterval(durationInterval);
            durationInterval = null;
        }
    }

    function enableButtons(enabled) {
        ['getInfoBtn', 'getUsersBtn', 'heartbeatBtn', 'autoHeartbeatBtn', 'forceDisconnectBtn'].forEach(id => {
            document.getElementById(id).disabled = !enabled;
        });
    }
});
