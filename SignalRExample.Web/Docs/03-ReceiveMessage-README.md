# Konu 3: Sunucudan ?stemciye Mesaj Gönderme

## ?? Konu Aç?klamas?

Bu örnek, SignalR'da sunucudan istemcilere mesaj göndermenin tüm yollar?n? gösterir. Hub'dan farkl? istemci gruplar?na nas?l mesaj gönderilece?ini ve Background Service ile otomatik mesaj göndermeyi kapsar.

## ?? Ö?renilen Kavramlar

### 1. **Clients.All - Tüm ?stemcilere Mesaj**

```csharp
// Sunucu taraf?
public async Task BroadcastMessage(string message)
{
    // Tüm ba?l? istemcilere gönder
    await Clients.All.SendAsync("ReceiveBroadcast", message, DateTime.Now);
}
```

```javascript
// ?stemci taraf? - Handler kaydet
connection.on("ReceiveBroadcast", (message, timestamp) => {
    console.log(`Broadcast: ${message}`);
});

// Method'u ça??r
await connection.invoke("BroadcastMessage", "Herkese merhaba!");
```

**Kullan?m Alanlar?:**
- Genel duyurular
- Chat mesajlar?
- Sistem bildirimleri

---

### 2. **Clients.Caller - Sadece Ça??rana Mesaj**

```csharp
// Sunucu taraf?
public async Task SendToMe(string message)
{
    // Sadece method'u ça??ran istemciye gönder
    await Clients.Caller.SendAsync("ReceivePersonalMessage", 
        $"Ki?isel mesaj?n?z: {message}",
        Context.ConnectionId);
}
```

```javascript
// ?stemci taraf?
connection.on("ReceivePersonalMessage", (message, connectionId) => {
    console.log(`Personal: ${message}`);
});

await connection.invoke("SendToMe", "Bana özel mesaj");
```

**Kullan?m Alanlar?:**
- Kullan?c? onaylar?
- Ki?isel bildirimler
- Hata mesajlar?

---

### 3. **Clients.Others - Ça??ran Hariç Di?erlerine**

```csharp
// Sunucu taraf?
public async Task NotifyOthers(string userName, string action)
{
    // Ça??ran hariç di?er tüm istemcilere gönder
    await Clients.Others.SendAsync("ReceiveUserAction", 
        userName, 
        action, 
        DateTime.Now);
}
```

```javascript
// ?stemci taraf?
connection.on("ReceiveUserAction", (userName, action, timestamp) => {
    console.log(`${userName} ${action}`);
});

await connection.invoke("NotifyOthers", "Ahmet", "dosya yükledi");
```

**Kullan?m Alanlar?:**
- "Kullan?c? yaz?yor..." bildirimi
- Online/offline durumu
- Kullan?c? aktiviteleri

---

### 4. **Clients.Client - Belirli Bir ?stemciye Mesaj**

```csharp
// Sunucu taraf?
public async Task SendToSpecificClient(string connectionId, string message)
{
    // ConnectionId ile belirli bir istemciye gönder
    await Clients.Client(connectionId).SendAsync("ReceiveDirectMessage", 
        message, 
        Context.ConnectionId);
}
```

```javascript
// ?stemci taraf?
connection.on("ReceiveDirectMessage", (message, senderId) => {
    console.log(`Direct from ${senderId}: ${message}`);
});

await connection.invoke("SendToSpecificClient", "targetConnectionId", "Özel mesaj");
```

**Kullan?m Alanlar?:**
- Özel mesajla?ma
- Hedefli bildirimler
- Admin mesajlar?

---

### 5. **Clients.Clients - Belirli ?stemcilere Mesaj (Liste)**

```csharp
// Sunucu taraf?
public async Task SendToMultipleClients(List<string> connectionIds, string message)
{
    // Birden fazla connectionId'ye gönder
    await Clients.Clients(connectionIds).SendAsync("ReceiveGroupMessage", message);
}
```

```javascript
// ?stemci taraf?
connection.on("ReceiveGroupMessage", (message) => {
    console.log(`Group message: ${message}`);
});

const connectionIds = ["id1", "id2", "id3"];
await connection.invoke("SendToMultipleClients", connectionIds, "Grup mesaj?");
```

**Kullan?m Alanlar?:**
- Departman bildirimleri
- Seçili kullan?c?lara mesaj
- Ad-hoc gruplar

---

### 6. **Clients.AllExcept - Belirli ?stemciler Hariç Tümüne**

```csharp
// Sunucu taraf?
public async Task SendToAllExcept(List<string> excludedConnectionIds, string message)
{
    // Belirtilen connectionId'ler hariç herkese gönder
    await Clients.AllExcept(excludedConnectionIds).SendAsync("ReceiveBroadcast", message, DateTime.Now);
}
```

```javascript
// ?stemci taraf?
const excludedIds = ["id1", "id2"];
await connection.invoke("SendToAllExcept", excludedIds, "Bu iki ki?i hariç herkese");
```

**Kullan?m Alanlar?:**
- Belirli kullan?c?lar? hariç tutma
- Filtrelenmi? yay?n
- Özel durum yönetimi

---

### 7. **Çoklu Mesaj Gönderme**

```csharp
// Sunucu taraf? - Ayn? methodda farkl? hedeflere mesaj
public async Task SendMultipleNotifications(string publicMessage, string adminMessage)
{
    // Tüm istemcilere genel mesaj
    await Clients.All.SendAsync("ReceivePublicNotification", publicMessage);
    
    // Ça??rana özel mesaj
    await Clients.Caller.SendAsync("ReceiveAdminNotification", adminMessage);
}
```

**Kullan?m Alanlar?:**
- Farkl? seviyede bildirimler
- Kombine mesajla?ma
- Rol bazl? mesajlar

---

### 8. **Connection Lifecycle Events**

```csharp
// Sunucu taraf?
public override async Task OnConnectedAsync()
{
    var connectionId = Context.ConnectionId;
    
    // Ba?lanan kullan?c?ya ho? geldin
    await Clients.Caller.SendAsync("ReceiveWelcome", 
        $"Ho? geldiniz! Connection ID: {connectionId}");
    
    // Di?er kullan?c?lara bildir
    await Clients.Others.SendAsync("ReceiveUserJoined", 
        connectionId, 
        DateTime.Now);
    
    await base.OnConnectedAsync();
}

public override async Task OnDisconnectedAsync(Exception? exception)
{
    var connectionId = Context.ConnectionId;
    
    // Di?er kullan?c?lara ayr?lma bildirimi
    await Clients.Others.SendAsync("ReceiveUserLeft", 
        connectionId, 
        DateTime.Now);
    
    await base.OnDisconnectedAsync(exception);
}
```

```javascript
// ?stemci taraf?
connection.on("ReceiveWelcome", (message) => {
    console.log("Ho? geldiniz:", message);
});

connection.on("ReceiveUserJoined", (connectionId, timestamp) => {
    console.log(`Kullan?c? ba?land?: ${connectionId}`);
});

connection.on("ReceiveUserLeft", (connectionId, timestamp) => {
    console.log(`Kullan?c? ayr?ld?: ${connectionId}`);
});
```

---

### 9. **Background Service ile Otomatik Mesaj Gönderme**

```csharp
// Background Service
public class NotificationBackgroundService : BackgroundService
{
    private readonly IHubContext<NotificationHub> _hubContext;

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            // Her 30 saniyede bir mesaj gönder
            await Task.Delay(TimeSpan.FromSeconds(30), stoppingToken);

            var serverTime = DateTime.Now.ToString("HH:mm:ss");
            await _hubContext.Clients.All.SendAsync(
                "ReceiveServerNotification",
                $"Otomatik sunucu mesaj? - Saat: {serverTime}",
                stoppingToken);
        }
    }
}

// Program.cs'de kaydet
builder.Services.AddHostedService<NotificationBackgroundService>();
```

```javascript
// ?stemci taraf?
connection.on("ReceiveServerNotification", (message) => {
    console.log("Sunucu mesaj?:", message);
});
```

**Kullan?m Alanlar?:**
- Periyodik güncellemeler
- Heartbeat mesajlar?
- Zamanlanm?? bildirimler
- Sunucu durumu bildirimleri

## ?? Önemli Noktalar

### **Clients API Özeti**

| Method | Hedef | Kullan?m |
|--------|-------|----------|
| `Clients.All` | Tüm istemciler | `await Clients.All.SendAsync(...)` |
| `Clients.Caller` | Sadece ça??ran | `await Clients.Caller.SendAsync(...)` |
| `Clients.Others` | Ça??ran hariç | `await Clients.Others.SendAsync(...)` |
| `Clients.Client(id)` | Belirli bir istemci | `await Clients.Client(connectionId).SendAsync(...)` |
| `Clients.Clients(ids)` | Belirli istemciler | `await Clients.Clients(List<string>).SendAsync(...)` |
| `Clients.AllExcept(ids)` | Hariç tümü | `await Clients.AllExcept(List<string>).SendAsync(...)` |
| `Clients.Group(name)` | Belirli grup | `await Clients.Group(groupName).SendAsync(...)` |
| `Clients.Groups(names)` | Belirli gruplar | `await Clients.Groups(List<string>).SendAsync(...)` |

### **Context Özellikleri**

```csharp
Context.ConnectionId      // Ba?lant? ID'si
Context.User              // Kullan?c? bilgisi (authenticated)
Context.UserIdentifier    // Kullan?c? ID'si
```

### **IHubContext Kullan?m?**

Hub d???ndan (Controller, Service vb.) mesaj göndermek için:

```csharp
public class MyController : Controller
{
    private readonly IHubContext<NotificationHub> _hubContext;

    public MyController(IHubContext<NotificationHub> hubContext)
    {
        _hubContext = hubContext;
    }

    public async Task<IActionResult> SendNotification(string message)
    {
        await _hubContext.Clients.All.SendAsync("ReceiveBroadcast", message, DateTime.Now);
        return Ok();
    }
}
```

## ?? Dosya Yap?s?

```
SignalRExample.Web/
??? Hubs/
?   ??? NotificationHub.cs          # Hub + Background Service
??? Pages/
?   ??? 03-ReceiveMessage.cshtml    # UI
?   ??? 03-ReceiveMessage.cshtml.cs # Page Model
??? wwwroot/
?   ??? js/
?       ??? 03-receive-message.js   # Tüm handler'lar
??? Docs/
    ??? 03-ReceiveMessage-README.md # Bu dosya
```

## ?? Nas?l Test Edilir?

1. **Çoklu Pencere:**
   - Sayfay? 3-4 farkl? taray?c? penceresinde aç?n
   - Her birinde "Ba?lan"a t?klay?n
   - Connection ID'leri not edin

2. **Broadcast Test:**
   - Bir pencereden broadcast mesaj gönderin
   - Tüm pencerelerde mesaj?n göründü?ünü kontrol edin

3. **Caller Test:**
   - "Bana Gönder" butonunu kullan?n
   - Sadece o pencerede mesaj?n göründü?ünü kontrol edin

4. **Others Test:**
   - "Di?erlerine" butonunu kullan?n
   - Di?er pencerelerde göründü?ünü, gönderen pencerede görünmedi?ini kontrol edin

5. **Specific Client Test:**
   - Bir pencerenin Connection ID'sini kopyalay?n
   - Ba?ka bir pencereden o ID'ye mesaj gönderin
   - Sadece hedef pencerede mesaj?n göründü?ünü kontrol edin

6. **Background Service:**
   - Ba?land?ktan sonra bekleyin
   - Her 30 saniyede otomatik mesaj geldi?ini görün

## ?? Örnek Senaryolar

### Senaryo 1: Chat Odas?
```csharp
// Kullan?c? mesaj gönderdi?inde di?erlerine bildir
public async Task SendChatMessage(string user, string message)
{
    await Clients.Others.SendAsync("ReceiveChatMessage", user, message);
}
```

### Senaryo 2: Admin Paneli
```csharp
// Admin'e özel mesaj, herkese genel bildirim
public async Task AdminAction(string action)
{
    await Clients.All.SendAsync("ReceiveNotification", $"Admin: {action}");
    await Clients.Caller.SendAsync("ReceiveConfirmation", "??lem ba?ar?l?");
}
```

### Senaryo 3: Kullan?c? Takibi
```csharp
public override async Task OnConnectedAsync()
{
    // Ba?lanan kullan?c?y? herkese bildir
    await Clients.Others.SendAsync("UserOnline", Context.ConnectionId);
    await base.OnConnectedAsync();
}
```

## ?? Dikkat Edilmesi Gerekenler

1. **Connection ID Güvenli?i:** Connection ID'leri hassas bilgi de?ildir ama session bazl?d?r
2. **Memory Leak:** Background Service'i do?ru dispose edin
3. **Error Handling:** SendAsync hata f?rlatabilir, try-catch kullan?n
4. **Performance:** Çok büyük listelere mesaj gönderirken dikkatli olun
5. **Reconnection:** `withAutomaticReconnect()` kullan?n

## ?? ?lgili Konular

- Konu 1: Temel SignalR Hub
- Konu 2: ?stemciden Sunucuya Mesaj Gönderme
- Konu 4: Grup Yönetimi
- Konu 8: Authentication ve Authorization

## ?? Kaynaklar

- [SignalR Clients API](https://learn.microsoft.com/aspnet/core/signalr/hubs#send-messages-to-clients)
- [Background Services](https://learn.microsoft.com/aspnet/core/fundamentals/host/hosted-services)
