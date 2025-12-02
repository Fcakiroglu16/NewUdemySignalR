# Konu 2: ?stemciden Sunucuya Mesaj Gönderme

## ?? Konu Aç?klamas?

Bu örnek, istemciden sunucuya farkl? türde veri gönderme yöntemlerini detayl? olarak gösterir. Basit string parametrelerden complex object'lere, validation'dan asenkron i?lemlere kadar tüm senaryolar? kapsar.

## ?? Ö?renilen Kavramlar

### 1. **Basit Parametre Gönderme**

```javascript
// ?stemci taraf?
await connection.invoke("SendMessage", "Ahmet", "Merhaba");
```

```csharp
// Sunucu taraf?
public async Task SendMessage(string user, string message)
{
    await Clients.All.SendAsync("ReceiveMessage", user, message);
}
```

### 2. **Complex Object Gönderme**

```javascript
// ?stemci taraf? - JavaScript object
const chatMessage = {
    user: "Ahmet",
    message: "Merhaba",
    messageType: "Important"
};
await connection.invoke("SendChatMessage", chatMessage);
```

```csharp
// Sunucu taraf? - C# model
public async Task SendChatMessage(ChatMessage message)
{
    message.Timestamp = DateTime.Now;
    await Clients.All.SendAsync("ReceiveChatMessage", message);
}
```

**Önemli:** JavaScript object'i otomatik olarak C# model'e serialize edilir.

### 3. **Çoklu Farkl? Tip Parametreler**

```javascript
// String, string, string, int
await connection.invoke("SendNotification", "Ba?l?k", "Mesaj", "info", 5);
```

```csharp
public async Task SendNotification(string title, string message, string type, int priority)
{
    // 4 farkl? tipte parametre
}
```

### 4. **Array/List Gönderme**

```javascript
// JavaScript array
const messages = ["Mesaj 1", "Mesaj 2", "Mesaj 3"];
await connection.invoke("SendBulkMessages", messages);
```

```csharp
// C# List
public async Task SendBulkMessages(List<string> messages)
{
    await Clients.All.SendAsync("ReceiveBulkMessages", messages);
}
```

### 5. **Geri Dönü? De?eri Alma**

#### 5a. String Dönü?

```javascript
const result = await connection.invoke("EchoMessage", "Merhaba");
console.log(result); // "Echo: Merhaba (Sunucu saati: 14:30:45)"
```

```csharp
public string EchoMessage(string message)
{
    return $"Echo: {message} (Sunucu saati: {DateTime.Now:HH:mm:ss})";
}
```

#### 5b. Object Dönü?

```javascript
const messageInfo = await connection.invoke("GetMessageInfo", "Test");
console.log(messageInfo.user);      // "Server"
console.log(messageInfo.timestamp); // "2024-01-15T14:30:45"
```

```csharp
public ChatMessage GetMessageInfo(string messageText)
{
    return new ChatMessage
    {
        User = "Server",
        Message = messageText,
        Timestamp = DateTime.Now
    };
}
```

#### 5c. Async ??lem ve Dönü?

```javascript
const result = await connection.invoke("CalculateAsync", 5, 3);
console.log(result); // 8 (1 saniye sonra)
```

```csharp
public async Task<int> CalculateAsync(int a, int b)
{
    await Task.Delay(1000); // Async i?lem
    return a + b;
}
```

### 6. **Validation ve Hata Yönetimi**

```csharp
// Sunucu taraf? - HubException f?rlat
public async Task SendValidatedMessage(string user, string message)
{
    if (string.IsNullOrWhiteSpace(user))
        throw new HubException("Kullan?c? ad? bo? olamaz!");
    
    if (message.Length > 500)
        throw new HubException("Mesaj 500 karakterden uzun olamaz!");
    
    await Clients.All.SendAsync("ReceiveMessage", user, message);
}
```

```javascript
// ?stemci taraf? - try/catch ile yakala
try {
    await connection.invoke("SendValidatedMessage", user, message);
} catch (err) {
    console.error('Validation hatas?:', err.message);
    // "Kullan?c? ad? bo? olamaz!"
}
```

### 7. **Caller-Specific ??lemler**

#### 7a. Sadece Ça??rana Yan?t (Clients.Caller)

```csharp
public async Task SendPrivateMessage(string message)
{
    // Sadece bu istemciye gönder
    await Clients.Caller.SendAsync("ReceivePrivateMessage", 
        $"Private: {message}", 
        Context.ConnectionId);
}
```

#### 7b. Ça??ran Hariç Di?erlerine (Clients.Others)

```csharp
public async Task BroadcastToOthers(string user, string message)
{
    // Ça??ran hariç tüm istemcilere
    await Clients.Others.SendAsync("ReceiveMessage", user, message);
}
```

## ?? Önemli Noktalar

### **invoke() vs send()**

```javascript
// invoke() - Promise döner, await ile beklenebilir
await connection.invoke("SendMessage", "Ahmet", "Merhaba");

// send() - Promise döner ama sonuç almaz
connection.send("SendMessage", "Ahmet", "Merhaba");
```

**Fark:**
- `invoke()`: Method'un tamamlanmas?n? bekler, geri dönü? de?eri alabilir
- `send()`: Fire-and-forget, geri dönü? de?eri almaz

### **Method ?simlendirme**

SignalR'da method isimleri **case-insensitive**'dir:
```javascript
connection.invoke("SendMessage", ...)   // ?
connection.invoke("sendMessage", ...)   // ?
connection.invoke("sendmessage", ...)   // ?
```

Ancak best practice: PascalCase kullan?n.

### **Parametre Serile?tirme**

- JavaScript'te object ? JSON ? C# model
- Otomatik yap?l?r, manuel serialize gerekmez
- Property isimleri case-insensitive (user = User)

### **Hata Yönetimi**

```javascript
try {
    await connection.invoke("MethodName", params);
} catch (err) {
    if (err instanceof Error) {
        console.error('Hata:', err.message);
    }
}
```

C# taraf?nda:
- `HubException`: ?stemciye iletilir
- Di?er exception'lar: Genel hata mesaj? (güvenlik)

## ?? Dosya Yap?s?

```
SignalRExample.Web/
??? Hubs/
?   ??? ChatHub.cs                  # Chat Hub s?n?f? + ChatMessage model
??? Pages/
?   ??? 02-SendMessage.cshtml       # UI sayfas?
?   ??? 02-SendMessage.cshtml.cs    # Page Model
??? wwwroot/
?   ??? js/
?       ??? 02-send-message.js      # Tüm gönderme senaryolar?
??? Docs/
    ??? 02-SendMessage-README.md    # Bu dosya
```

## ?? Nas?l Çal??t?r?l?r?

1. Projeyi çal??t?r?n
2. `/02-SendMessage` sayfas?na gidin
3. "Ba?lan" butonuna t?klay?n
4. Her senaryoyu ayr? ayr? test edin:
   - Basit mesaj gönder
   - Complex object gönder
   - Notification gönder
   - Toplu mesaj gönder
   - Echo al
   - Bilgi al
   - Hesaplama yap
   - Validation test et
   - Private mesaj gönder
   - Di?erlerine mesaj gönder

## ?? Örnek Senaryolar

### Senaryo 1: Chat Uygulamas?
```javascript
const chatMessage = {
    user: "Ahmet",
    message: "Merhaba dünya!",
    messageType: "Normal"
};
await connection.invoke("SendChatMessage", chatMessage);
```

### Senaryo 2: Form Validation
```javascript
try {
    await connection.invoke("SendValidatedMessage", "", "Test");
} catch (err) {
    // "Kullan?c? ad? bo? olamaz!"
    showError(err.message);
}
```

### Senaryo 3: Çoklu Kullan?c?ya Toplu Mesaj
```javascript
const announcements = [
    "Sistem 10 dakika içinde güncellenecek",
    "Lütfen çal??malar?n?z? kaydedin",
    "Te?ekkürler"
];
await connection.invoke("SendBulkMessages", announcements);
```

### Senaryo 4: Async ??lem Takibi
```javascript
const btn = document.getElementById('calculateBtn');
btn.disabled = true;
btn.textContent = 'Hesaplan?yor...';

const result = await connection.invoke("CalculateAsync", 10, 5);
btn.textContent = 'Hesapla';
btn.disabled = false;
```

## ?? Debug ?puçlar?

### 1. Network Tab
Browser Developer Tools ? Network ? WS/WebSocket ba?lant?s?n? inceleyin.

### 2. Console Logging
```javascript
.configureLogging(signalR.LogLevel.Debug) // Detayl? log
```

### 3. Sunucu Taraf? Logging
```csharp
public async Task SendMessage(string user, string message)
{
    Console.WriteLine($"Mesaj al?nd?: {user} - {message}");
    await Clients.All.SendAsync("ReceiveMessage", user, message);
}
```

## ?? Dikkat Edilmesi Gerekenler

1. **Timeout**: Uzun i?lemler için timeout ayarlay?n
```javascript
const connection = new signalR.HubConnectionBuilder()
    .withUrl("/chathub")
    .withServerTimeout(30000) // 30 saniye
    .build();
```

2. **Büyük Veri**: Çok büyük object'ler göndermeyin (max ~32KB)

3. **Security**: Kullan?c? input'unu validate edin (hem client hem server)

4. **Error Handling**: Her invoke() ça?r?s?n? try/catch ile sar?n

## ?? ?lgili Konular

- Konu 1: Temel SignalR Hub
- Konu 3: Sunucudan ?stemciye Mesaj Gönderme
- Konu 5: Strongly Typed Hubs

## ?? Kaynaklar

- [SignalR Hub Methods](https://learn.microsoft.com/aspnet/core/signalr/hubs)
- [SignalR JavaScript Client API](https://learn.microsoft.com/aspnet/core/signalr/javascript-client)
