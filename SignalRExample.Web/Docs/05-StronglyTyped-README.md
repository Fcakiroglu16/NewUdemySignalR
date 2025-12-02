# Konu 5: Strongly Typed Hubs

## ?? Konu Aç?klamas?

Strongly Typed Hubs, SignalR'da client method'lar?n? interface ile tan?mlayarak type-safe calls ve IntelliSense deste?i sa?lar. Bu sayede derleme zaman?nda hata kontrolü yap?labilir ve kod kalitesi artar.

## ?? Ana Kavramlar

### 1. **Interface Tan?mlama**

```csharp
// ?stemci taraf?ndaki methodlar?n interface'i
public interface ITypedHubClient
{
    Task ReceiveMessage(string user, string message);
    Task ReceiveNotification(NotificationMessage notification);
    Task UpdateProgress(int percentage);
}
```

**Önemli:**
- Her method `Task` döner
- Parametre tipleri aç?kça belirtilir
- Method isimleri client-side handler isimleridir

### 2. **Strongly Typed Hub S?n?f?**

```csharp
// Hub<ITypedHubClient> kullan?m?
public class TypedHub : Hub<ITypedHubClient>
{
    public async Task SendMessage(string user, string message)
    {
        // IntelliSense ile ReceiveMessage otomatik tamamlan?r
        await Clients.All.ReceiveMessage(user, message);
    }
}
```

**Avantajlar?:**
- ? IntelliSense deste?i
- ? Compile-time hata kontrolü
- ? Refactoring kolayl???
- ? Type safety

### 3. **Client-Side Handler Kaydetme**

```javascript
// JavaScript taraf?nda ayn? isimli handler
connection.on("ReceiveMessage", (user, message) => {
    console.log(`${user}: ${message}`);
});
```

**Dikkat:** Method isimleri case-insensitive olsa da, best practice olarak ayn? yaz?lmal?d?r.

### 4. **Complex Object Kullan?m?**

```csharp
// Server-side model
public class NotificationMessage
{
    public string Title { get; set; }
    public string Message { get; set; }
    public string Type { get; set; }
    public DateTime Timestamp { get; set; }
}

// Interface'de kullan?m?
public interface ITypedHubClient
{
    Task ReceiveNotification(NotificationMessage notification);
}

// Hub'da kullan?m?
public async Task SendNotification(string title, string message, string type)
{
    var notification = new NotificationMessage
    {
        Title = title,
        Message = message,
        Type = type,
        Timestamp = DateTime.Now
    };

    await Clients.All.ReceiveNotification(notification);
}
```

```javascript
// JavaScript taraf?nda
connection.on("ReceiveNotification", (notification) => {
    console.log(notification.title);
    console.log(notification.message);
    console.log(notification.timestamp);
});
```

## ?? Normal Hub vs Strongly Typed Hub

### Normal Hub

```csharp
public class NormalHub : Hub
{
    public async Task SendMessage(string message)
    {
        // Method ad? string olarak yaz?l?r - hata riski
        await Clients.All.SendAsync("ReceiveMessage", message);
        //                            ^^^^^^^^^^^^^^ 
        //                            Yaz?m hatas? derleme zaman?nda yakalanmaz
    }
}
```

**Dezavantajlar?:**
- ? IntelliSense yok
- ? Yaz?m hatalar? runtime'da ortaya ç?kar
- ? Refactoring zorla??r
- ? Parametre tipleri kontrol edilmez

### Strongly Typed Hub

```csharp
public interface ITypedHubClient
{
    Task ReceiveMessage(string message);
}

public class TypedHub : Hub<ITypedHubClient>
{
    public async Task SendMessage(string message)
    {
        // IntelliSense ile method ad? otomatik tamamlan?r
        await Clients.All.ReceiveMessage(message);
        //                ^^^^^^^^^^^^^^
        //                Yaz?m hatas? compile-time'da yakalan?r
    }
}
```

**Avantajlar?:**
- ? IntelliSense deste?i
- ? Compile-time hata kontrolü
- ? Kolay refactoring
- ? Type safety

## ?? Dosya Yap?s?

```
SignalRExample.Web/
??? Hubs/
?   ??? TypedHub.cs                 # Interface + Hub + Models
??? Pages/
?   ??? 05-StronglyTyped.cshtml     # UI
?   ??? 05-StronglyTyped.cshtml.cs  # Page Model
??? wwwroot/
?   ??? js/
?       ??? 05-strongly-typed.js    # Client-side handlers
??? Docs/
    ??? 05-StronglyTyped-README.md  # Bu dosya
```

## ?? Kullan?m Örnekleri

### Örnek 1: Basit Mesaj

```csharp
// Interface
public interface ITypedHubClient
{
    Task ReceiveMessage(string user, string message);
}

// Hub
public async Task SendMessage(string user, string message)
{
    await Clients.All.ReceiveMessage(user, message);
}
```

```javascript
// Client
connection.on("ReceiveMessage", (user, message) => {
    console.log(`${user}: ${message}`);
});
```

### Örnek 2: Progress Tracking

```csharp
// Interface
public interface ITypedHubClient
{
    Task UpdateProgress(int percentage);
}

// Hub
public async Task SimulateProgress()
{
    for (int i = 0; i <= 100; i += 10)
    {
        await Clients.Caller.UpdateProgress(i);
        await Task.Delay(500);
    }
}
```

```javascript
// Client
connection.on("UpdateProgress", (percentage) => {
    updateProgressBar(percentage);
});
```

### Örnek 3: Error Handling

```csharp
// Interface
public interface ITypedHubClient
{
    Task ReceiveError(string errorMessage);
}

// Hub
public async Task ProcessData(string data)
{
    try
    {
        if (string.IsNullOrWhiteSpace(data))
            throw new ArgumentException("Veri bo? olamaz");
        
        // ??lem...
    }
    catch (Exception ex)
    {
        await Clients.Caller.ReceiveError(ex.Message);
    }
}
```

```javascript
// Client
connection.on("ReceiveError", (errorMessage) => {
    showError(errorMessage);
});
```

## ?? Best Practices

### 1. Interface Organizasyonu

```csharp
// Tüm client methodlar?n? tek interface'de topla
public interface ITypedHubClient
{
    // Mesajlar
    Task ReceiveMessage(string user, string message);
    Task ReceiveNotification(NotificationMessage notification);
    
    // Progress
    Task UpdateProgress(int percentage);
    
    // Hatalar
    Task ReceiveError(string errorMessage);
}
```

### 2. Model S?n?flar?

```csharp
// Her complex type için ayr? model s?n?f?
public class NotificationMessage
{
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = "info";
    public DateTime Timestamp { get; set; }
}
```

### 3. Naming Convention

```csharp
// Client method'lar? "Receive" ile ba?lat
Task ReceiveMessage(...);
Task ReceiveNotification(...);
Task ReceiveUpdate(...);
```

### 4. Documentation

```csharp
/// <summary>
/// ?stemciye mesaj gönderir
/// </summary>
/// <param name="user">Gönderen kullan?c?</param>
/// <param name="message">Mesaj içeri?i</param>
Task ReceiveMessage(string user, string message);
```

## ?? Dikkat Edilmesi Gerekenler

1. **Interface De?i?iklikleri:**
   - Interface'i de?i?tirdi?inizde tüm implementasyonlar güncellenmeli
   - Client-side handler'lar da güncellenmeli

2. **Nullable Types:**
   ```csharp
   Task ReceiveMessage(string? user, string message); // Nullable parametre
   ```

3. **Optional Parameters:**
   - Interface'de optional parameter kullan?lamaz
   - Overload methodlar kullan?n

4. **Return Values:**
   - Client method'lar? sadece `Task` döner
   - Geri dönü? de?eri alamazs?n?z

## ?? Debug ?puçlar?

### IntelliSense Çal??m?yorsa

1. Projeyi rebuild edin
2. Visual Studio'yu yeniden ba?lat?n
3. Interface'in do?ru inherit edildi?ini kontrol edin

### Compile Error

```
Error: 'IHubClients<ITypedHubClient>' does not contain a definition for 'SendAsync'
```

**Çözüm:** `Hub<ITypedHubClient>` kulland???n?zdan emin olun, `Hub` de?il.

## ?? ?lgili Konular

- Konu 1: Temel SignalR Hub
- Konu 2: ?stemciden Sunucuya Mesaj
- Konu 3: Sunucudan ?stemciye Mesaj

## ?? Kaynaklar

- [Strongly Typed Hubs - Microsoft Docs](https://learn.microsoft.com/aspnet/core/signalr/hubs#strongly-typed-hubs)
- [SignalR Best Practices](https://learn.microsoft.com/aspnet/core/signalr/security)
