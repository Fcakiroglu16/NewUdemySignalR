# Konu 4: SignalR Grup Yönetimi

## ?? Konu Aç?klamas?
SignalR'da gruplar, istemcilerin mant?ksal koleksiyonlar?d?r. Belirli istemci gruplar?na mesaj göndermek için kullan?l?r.

## ?? Ana Kavramlar

### 1. Gruba Ekleme/Ç?karma
```csharp
// Gruba ekle
await Groups.AddToGroupAsync(Context.ConnectionId, groupName);

// Gruptan ç?kar
await Groups.RemoveFromGroupAsync(Context.ConnectionId, groupName);
```

### 2. Gruba Mesaj Gönderme
```csharp
// Tüm grup üyelerine
await Clients.Group(groupName).SendAsync("ReceiveMessage", message);

// Gönderen hariç grup üyelerine
await Clients.OthersInGroup(groupName).SendAsync("ReceiveMessage", message);

// Birden fazla gruba
await Clients.Groups(groupNames).SendAsync("ReceiveMessage", message);
```

### 3. Chat Odas? Örne?i
```javascript
// Odaya kat?l
await connection.invoke("JoinChatRoom", "Room1", "Ahmet");

// Mesaj gönder
await connection.invoke("SendChatRoomMessage", "Room1", "Ahmet", "Merhaba!");

// Odadan ayr?l
await connection.invoke("LeaveChatRoom", "Room1", "Ahmet");
```

## ?? Önemli Notlar
- Disconnect olunca kullan?c? otomatik olarak tüm gruplardan ç?kar
- Gruplar sunucu belle?inde tutulur
- Grup isimleri case-sensitive'dir
- Kullan?c? birden fazla gruba ait olabilir

## ?? Kullan?m Alanlar?
- Chat odalar?
- Bildirim gruplar? (Departman, ?ehir, Rol bazl?)
- Oyun odalar?
- ?? ak??? gruplar?
