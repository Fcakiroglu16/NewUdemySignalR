// 04 - GRUP YÖNET?M?
let connection = null;

document.addEventListener('DOMContentLoaded', function () {
    const connectBtn = document.getElementById('connectBtn');
    const connectionStatus = document.getElementById('connectionStatus');
    const connectionId = document.getElementById('connectionId');

    connectBtn.addEventListener('click', async function () {
        connection = new signalR.HubConnectionBuilder()
            .withUrl("/grouphub")
            .withAutomaticReconnect()
            .build();

        // Event handlers
        connection.on("JoinedGroup", (groupName) => {
            addMessage(`? Gruba kat?ld?n?z: ${groupName}`, 'success');
        });

        connection.on("LeftGroup", (groupName) => {
            addMessage(`Gruptan ayr?ld?n?z: ${groupName}`, 'warning');
        });

        connection.on("UserJoinedGroup", (connId, groupName, timestamp) => {
            addMessage(`?? ${connId} gruba kat?ld?: ${groupName}`, 'info');
        });

        connection.on("UserLeftGroup", (connId, groupName, timestamp) => {
            addMessage(`?? ${connId} gruptan ayr?ld?: ${groupName}`, 'secondary');
        });

        connection.on("ReceiveGroupMessage", (connId, groupName, message, timestamp) => {
            const time = new Date(timestamp).toLocaleTimeString();
            addMessage(`[${groupName}] ${connId}: ${message} (${time})`, 'primary');
        });

        connection.on("ChatRoomMessage", (userName, message, roomName, timestamp) => {
            const time = new Date(timestamp).toLocaleTimeString();
            addMessage(`[${roomName}] <strong>${userName}</strong>: ${message} <small>(${time})</small>`, 'dark');
        });

        try {
            await connection.start();
            connectionStatus.textContent = 'Ba?l?';
            connectionId.textContent = connection.connectionId;
            connectBtn.disabled = true;
            enableButtons(true);
        } catch (err) {
            console.error('Ba?lant? hatas?:', err);
        }
    });

    // Gruba kat?l
    document.getElementById('joinBtn').addEventListener('click', async function () {
        const groupName = document.getElementById('groupName').value;
        if (!groupName) return alert('Grup ad? giriniz!');
        await connection.invoke("JoinGroup", groupName);
    });

    // Gruptan ayr?l
    document.getElementById('leaveBtn').addEventListener('click', async function () {
        const groupName = document.getElementById('groupName').value;
        if (!groupName) return alert('Grup ad? giriniz!');
        await connection.invoke("LeaveGroup", groupName);
    });

    // Gruba mesaj gönder
    document.getElementById('sendGroupBtn').addEventListener('click', async function () {
        const groupName = document.getElementById('groupName').value;
        const message = document.getElementById('groupMsg').value;
        if (!groupName || !message) return alert('Grup ad? ve mesaj giriniz!');
        await connection.invoke("SendToGroup", groupName, message);
        document.getElementById('groupMsg').value = '';
    });

    // Chat odas?na kat?l
    document.getElementById('joinRoomBtn').addEventListener('click', async function () {
        const roomName = document.getElementById('roomName').value;
        const userName = document.getElementById('userName').value;
        if (!roomName || !userName) return alert('Oda ve kullan?c? ad? giriniz!');
        await connection.invoke("JoinChatRoom", roomName, userName);
    });

    // Chat odas?ndan ayr?l
    document.getElementById('leaveRoomBtn').addEventListener('click', async function () {
        const roomName = document.getElementById('roomName').value;
        const userName = document.getElementById('userName').value;
        if (!roomName || !userName) return alert('Oda ve kullan?c? ad? giriniz!');
        await connection.invoke("LeaveChatRoom", roomName, userName);
    });

    // Chat mesaj? gönder
    document.getElementById('sendChatBtn').addEventListener('click', async function () {
        const roomName = document.getElementById('roomName').value;
        const userName = document.getElementById('userName').value;
        const message = document.getElementById('chatMsg').value;
        if (!roomName || !userName || !message) return alert('Tüm alanlar? doldurunuz!');
        await connection.invoke("SendChatRoomMessage", roomName, userName, message);
        document.getElementById('chatMsg').value = '';
    });

    // Mesajlar? temizle
    document.getElementById('clearBtn').addEventListener('click', function () {
        document.getElementById('messagesList').innerHTML = '';
    });

    function addMessage(content, type = 'info') {
        const div = document.createElement('div');
        div.className = `alert alert-${type} p-2 mb-1`;
        div.innerHTML = content;
        document.getElementById('messagesList').appendChild(div);
    }

    function enableButtons(enabled) {
        ['joinBtn', 'leaveBtn', 'sendGroupBtn', 'joinRoomBtn', 'leaveRoomBtn', 'sendChatBtn'].forEach(id => {
            document.getElementById(id).disabled = !enabled;
        });
    }
});
