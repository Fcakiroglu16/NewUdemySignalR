# Konu 1: Temel SignalR Hub Kullan?m?

## ?? Konu Aç?klamas?

Bu örnek, SignalR'?n en temel kullan?m?n? gösterir. SignalR Hub nedir, nas?l ba?lant? kurulur, mesaj gönderilir ve al?n?r konular?n? kapsar.

## ?? Ö?renilen Kavramlar

### 1. **SignalR Hub Nedir?**
- Hub, SignalR'?n temel bile?enidir
- ?stemci ve sunucu aras?nda RPC (Remote Procedure Call) sa?lar
- ?ki yönlü ileti?im (bidirectional) sunar

### 2. **Hub S?n?f? Olu?turma**
```csharp
public class MyHub : Hub
{
    public async Task SendMessage(string user, string message)
    {
        await Clients.All.SendAsync("ReceiveMessage", user, message);
    }
}
```

### 3. **Hub'? Kaydetme (Program.cs)**
```csharp
builder.Services.AddSignalR();  // SignalR servisi
app.MapHub<MyHub>("/myhub");   // Hub endpoint
```

### 4. **?stemci Taraf? - Ba?lant? Kurma**
```javascript
const connection = new signalR.HubConnectionBuilder()
    .withUrl("/myhub")
    .withAutomaticReconnect()
    .build();

await connection.start();
```

### 5. **Mesaj Gönderme (?stemciden Sunucuya)**
```javascript
connection.invoke("SendMessage", user, message);
```

### 6. **Mesaj Alma (Sunucudan ?stemciye)**
```javascript
connection.on("ReceiveMessage", function (user, message) {
    // Mesaj geldi?inde çal???r
    console.log(`${user}: ${message}`);
});
```

## ?? Önemli Noktalar

### **Hub Method Ça?r?lar?**
- `invoke()`: Sunucu methodunu ça??r?r, sonuç bekleyebilir
- `send()`: Sunucu methodunu ça??r?r, sonuç beklemez

### **?stemci Bildirimleri**
- `on()`: Sunucudan gelen mesajlar? dinler
- `off()`: Dinlemeyi durdurur

### **Clients API**
- `Clients.All`: Tüm ba?l? istemcilere mesaj
- `Clients.Caller`: Sadece ça??ran istemciye mesaj
- `Clients.Others`: Ça??ran hariç di?erlerine mesaj

### **Connection Lifecycle**
- `OnConnectedAsync()`: Ba?lant? kuruldu?unda
- `OnDisconnectedAsync()`: Ba?lant? kesildi?inde
- `Context.ConnectionId`: Her ba?lant?n?n benzersiz ID'si

## ?? Dosya Yap?s?

```
SignalRExample.Web/
??? Hubs/
?   ??? MyHub.cs                    # Hub s?n?f?
??? Pages/
?   ??? 01-BasicHub.cshtml          # Razor Page
?   ??? 01-BasicHub.cshtml.cs       # Page Model
??? wwwroot/
?   ??? js/
?       ??? 01-basic-hub.js         # ?stemci JavaScript
??? Program.cs                      # SignalR konfigürasyonu
```

## ?? Nas?l Çal??t?r?l?r?

1. Projeyi çal??t?r?n
2. `/01-BasicHub` sayfas?na gidin
3. "Ba?lan" butonuna t?klay?n
4. Kullan?c? ad? ve mesaj girin
5. "Gönder" butonuna t?klay?n
6. Mesaj?n tüm ba?l? istemcilere gitti?ini görün

## ?? Örnekler

### Örnek 1: Basit Mesaj Gönderme
1. Sayfay? iki farkl? taray?c?da aç?n
2. Her ikisinde de "Ba?lan"a t?klay?n
3. Birinden mesaj gönderin
4. Di?erinde mesaj?n göründü?ünü görün

### Örnek 2: Sunucu Methodunu Ça??rma
1. "Saat Al" butonuna t?klay?n
2. `GetServerTime()` methodu ça?r?l?r
3. Sunucunun anl?k saati görüntülenir

## ?? Debug ?puçlar?

### Console Loglar?
```javascript
.configureLogging(signalR.LogLevel.Information)
```
Bu ayar, taray?c? konsolunda detayl? loglar gösterir.

### Ba?lant? Durumu
```javascript
console.log(connection.state);
// Disconnected, Connecting, Connected, Reconnecting
```

## ?? Dikkat Edilmesi Gerekenler

1. **CORS**: Farkl? domain'den ba?lan?yorsan?z CORS ayarlar? gereklidir
2. **Method ?simleri**: Case-insensitive'dir (SendMessage = sendMessage)
3. **Otomatik Yeniden Ba?lanma**: `withAutomaticReconnect()` kullan?n
4. **Memory Leak**: Sayfadan ç?karken `connection.stop()` ça??r?n

## ?? ?lgili Konular

- Konu 2: ?stemciden Sunucuya Mesaj Gönderme
- Konu 3: Sunucudan ?stemciye Mesaj Gönderme
- Konu 6: Connection Lifetime Events

## ?? Kaynaklar

- [Microsoft SignalR Dökümantasyonu](https://learn.microsoft.com/aspnet/core/signalr)
- [SignalR JavaScript Client](https://learn.microsoft.com/aspnet/core/signalr/javascript-client)
