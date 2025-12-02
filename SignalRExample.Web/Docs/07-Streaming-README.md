# Konu 7: SignalR Streaming

## ?? Konu Aç?klamas?

SignalR Streaming, büyük veri setlerini veya sürekli güncellenen verileri gerçek zamanl? olarak aktarmak için kullan?l?r. Server-to-Client ve Client-to-Server olmak üzere iki yönlü streaming destekler.

## ?? Ana Kavramlar

### 1. **Server-to-Client Streaming**

Server taraf?nda `IAsyncEnumerable<T>` kullanarak veri stream edilir:

```csharp
// Server-side
public async IAsyncEnumerable<int> StreamCounter(
    int count, 
    int delayMs, 
    [EnumeratorCancellation] CancellationToken cancellationToken)
{
    for (int i = 1; i <= count; i++)
    {
        cancellationToken.ThrowIfCancellationRequested();
        yield return i;
        await Task.Delay(delayMs, cancellationToken);
    }
}
```

```javascript
// Client-side
const subscription = connection.stream("StreamCounter", 10, 500)
    .subscribe({
        next: (value) => {
            console.log('Received:', value);
        },
        error: (err) => {
            console.error('Stream error:', err);
        },
        complete: () => {
            console.log('Stream completed');
        }
    });

// Stream'i iptal et
subscription.dispose();
```

**Önemli Noktalar:**
- `yield return` ile her item stream edilir
- `[EnumeratorCancellation]` attribute ile cancellation token deste?i
- Client taraf?nda `.stream()` method'u kullan?l?r
- `.subscribe()` ile stream dinlenir
- `.dispose()` ile stream iptal edilir

---

### 2. **IAsyncEnumerable ile Complex Object Streaming**

```csharp
// Server-side - Sensor data streaming
public async IAsyncEnumerable<SensorData> StreamSensorData(
    int count, 
    [EnumeratorCancellation] CancellationToken cancellationToken)
{
    var random = new Random();
    
    for (int i = 0; i < count; i++)
    {
        cancellationToken.ThrowIfCancellationRequested();
        
        yield return new SensorData
        {
            Id = i + 1,
            Temperature = 20 + random.NextDouble() * 15,
            Humidity = 40 + random.NextDouble() * 40,
            Timestamp = DateTime.Now
        };
        
        await Task.Delay(500, cancellationToken);
    }
}

public class SensorData
{
    public int Id { get; set; }
    public double Temperature { get; set; }
    public double Humidity { get; set; }
    public DateTime Timestamp { get; set; }
}
```

```javascript
// Client-side
connection.stream("StreamSensorData", 20)
    .subscribe({
        next: (data) => {
            console.log(`Sensor #${data.id}: ${data.temperature}°C, ${data.humidity}%`);
        },
        complete: () => {
            console.log('All sensor data received');
        }
    });
```

---

### 3. **Client-to-Server Streaming**

Client taraf?nda `Subject` kullanarak sunucuya veri stream edilir:

```javascript
// Client-side
const subject = new signalR.Subject();

// Server'a stream gönder
connection.send("UploadStream", subject);

// Verileri stream et
const data = ["Item 1", "Item 2", "Item 3"];
for (const item of data) {
    subject.next(item);
    await new Promise(r => setTimeout(r, 200));
}

// Stream'i tamamla
subject.complete();
```

```csharp
// Server-side
public async Task UploadStream(IAsyncEnumerable<string> stream)
{
    var count = 0;
    
    await foreach (var item in stream)
    {
        count++;
        // Her item'i i?le
        
        // Progress bildir
        if (count % 5 == 0)
        {
            await Clients.Caller.SendAsync("UploadProgress", count);
        }
    }
    
    await Clients.Caller.SendAsync("UploadComplete", count);
}
```

---

### 4. **Client-to-Server Streaming ile Geri Dönü? De?eri**

```javascript
// Client-side
const subject = new signalR.Subject();

// invoke() ile stream gönder ve sonuç bekle
const resultPromise = connection.invoke("SumStream", subject);

// Say?lar? stream et
const numbers = [1, 2, 3, 4, 5];
for (const num of numbers) {
    subject.next(num);
    await new Promise(r => setTimeout(r, 300));
}

subject.complete();

// Sonucu al
const sum = await resultPromise;
console.log('Total sum:', sum); // 15
```

```csharp
// Server-side
public async Task<int> SumStream(IAsyncEnumerable<int> numbers)
{
    var sum = 0;
    
    await foreach (var number in numbers)
    {
        sum += number;
        // Ara toplam bildir
        await Clients.Caller.SendAsync("StreamSum", sum);
    }
    
    return sum; // Nihai toplam
}
```

---

### 5. **ChannelReader Kullan?m? (Alternatif)**

```csharp
using System.Threading.Channels;

public ChannelReader<int> StreamCounterChannel(
    int count, 
    int delayMs, 
    CancellationToken cancellationToken)
{
    var channel = Channel.CreateUnbounded<int>();
    
    _ = Task.Run(async () =>
    {
        try
        {
            for (int i = 1; i <= count; i++)
            {
                await channel.Writer.WriteAsync(i, cancellationToken);
                await Task.Delay(delayMs, cancellationToken);
            }
        }
        finally
        {
            channel.Writer.Complete();
        }
    }, cancellationToken);
    
    return channel.Reader;
}
```

**IAsyncEnumerable vs ChannelReader:**
- `IAsyncEnumerable`: Daha basit, async/await do?al
- `ChannelReader`: Daha fazla kontrol, producer/consumer pattern

---

### 6. **Streaming Cancellation**

```javascript
// Client-side - Stream'i iptal etme
const subscription = connection.stream("StreamCounter", 100, 100)
    .subscribe({
        next: (value) => console.log(value),
        complete: () => console.log('Completed')
    });

// 5 saniye sonra iptal et
setTimeout(() => {
    subscription.dispose(); // Stream iptal edilir
    console.log('Stream cancelled');
}, 5000);
```

```csharp
// Server-side - Cancellation handling
public async IAsyncEnumerable<int> StreamCounter(
    int count,
    [EnumeratorCancellation] CancellationToken cancellationToken)
{
    for (int i = 1; i <= count; i++)
    {
        // Cancellation kontrolü
        cancellationToken.ThrowIfCancellationRequested();
        
        yield return i;
        await Task.Delay(100, cancellationToken);
    }
}
```

**Önemli:** `[EnumeratorCancellation]` attribute olmadan cancellation çal??maz!

---

## ?? Önemli Noktalar

### **Server-to-Client Streaming**

| Özellik | Aç?klama |
|---------|----------|
| Return Type | `IAsyncEnumerable<T>` veya `ChannelReader<T>` |
| Client Method | `connection.stream(methodName, ...args)` |
| Subscribe | `.subscribe({ next, error, complete })` |
| Cancel | `subscription.dispose()` |

### **Client-to-Server Streaming**

| Özellik | Aç?klama |
|---------|----------|
| Client Object | `new signalR.Subject()` |
| Send Data | `subject.next(item)` |
| Complete | `subject.complete()` |
| Server Parameter | `IAsyncEnumerable<T>` |
| Server Method | `send()` veya `invoke()` |

### **Cancellation**

```csharp
// [EnumeratorCancellation] attribute zorunlu
public async IAsyncEnumerable<T> StreamMethod(
    [EnumeratorCancellation] CancellationToken cancellationToken)
{
    // ...
}
```

### **Error Handling**

```javascript
connection.stream("StreamMethod")
    .subscribe({
        next: (item) => { /* ... */ },
        error: (err) => {
            // Stream hatas?
            console.error('Stream error:', err);
        },
        complete: () => {
            // Stream tamamland?
        }
    });
```

---

## ?? Dosya Yap?s?

```
SignalRExample.Web/
??? Hubs/
?   ??? StreamHub.cs               # Streaming hub
??? Pages/
?   ??? 07-Streaming.cshtml        # UI
?   ??? 07-Streaming.cshtml.cs     # Page Model
??? wwwroot/
?   ??? js/
?       ??? 07-streaming.js        # Client streaming
??? Docs/
    ??? 07-Streaming-README.md     # Bu dosya
```

## ?? Kullan?m Örnekleri

### Örnek 1: Real-time Saat Ak???

```csharp
public async IAsyncEnumerable<string> StreamTime(
    int durationSeconds,
    [EnumeratorCancellation] CancellationToken cancellationToken)
{
    var endTime = DateTime.Now.AddSeconds(durationSeconds);
    
    while (DateTime.Now < endTime)
    {
        yield return DateTime.Now.ToString("HH:mm:ss.fff");
        await Task.Delay(1000, cancellationToken);
    }
}
```

```javascript
connection.stream("StreamTime", 10)
    .subscribe({
        next: (time) => {
            document.getElementById('clock').textContent = time;
        }
    });
```

### Örnek 2: Progress Tracking

```csharp
public async IAsyncEnumerable<ProgressInfo> StreamProgress(
    [EnumeratorCancellation] CancellationToken cancellationToken)
{
    var steps = new[] { "Ba?l?yor...", "??leniyor...", "Tamamland?!" };
    
    for (int i = 0; i < steps.Length; i++)
    {
        yield return new ProgressInfo
        {
            Percentage = (i + 1) * 33,
            Message = steps[i]
        };
        await Task.Delay(1500, cancellationToken);
    }
}
```

### Örnek 3: Dosya Upload Stream

```javascript
const subject = new signalR.Subject();
connection.send("UploadFile", subject);

const file = document.getElementById('fileInput').files[0];
const chunkSize = 1024 * 64; // 64KB chunks
let offset = 0;

while (offset < file.size) {
    const chunk = file.slice(offset, offset + chunkSize);
    const base64 = await fileToBase64(chunk);
    subject.next(base64);
    offset += chunkSize;
}

subject.complete();
```

---

## ?? Kullan?m Alanlar?

### Real-time Data Feeds
- Hisse senedi fiyatlar?
- Kripto para de?erleri
- Spor müsabaka skorlar?
- Sensor verileri (IoT)

### Progress Tracking
- Dosya upload/download
- Uzun i?lem takibi
- Batch processing

### Live Updates
- Log streaming
- Chat mesajlar? (geçmi?)
- Notification stream

### Data Export
- Büyük veri setleri
- Raporlar
- CSV/Excel export

---

## ?? Dikkat Edilmesi Gerekenler

### 1. Memory Management
```csharp
// ? Kötü - Tüm veriyi bellekte tutar
public async IAsyncEnumerable<Data> StreamData()
{
    var allData = GetAllData(); // Milyonlarca kay?t
    foreach (var item in allData)
    {
        yield return item;
    }
}

// ? ?yi - Sayfalama ile
public async IAsyncEnumerable<Data> StreamData()
{
    int page = 0;
    while (true)
    {
        var batch = await GetDataBatch(page++, 100);
        if (!batch.Any()) break;
        
        foreach (var item in batch)
        {
            yield return item;
        }
    }
}
```

### 2. Cancellation Token Kullan?m?
```csharp
// ? Cancellation attribute yok
public async IAsyncEnumerable<int> StreamData()
{
    // Client dispose() ça??rsa bile stream devam eder!
}

// ? Cancellation attribute var
public async IAsyncEnumerable<int> StreamData(
    [EnumeratorCancellation] CancellationToken cancellationToken)
{
    // Client dispose() ça??r?nca stream iptal edilir
}
```

### 3. Error Handling
```csharp
public async IAsyncEnumerable<Data> StreamData()
{
    try
    {
        // Stream logic
    }
    catch (Exception ex)
    {
        // Hata logla
        throw; // Client'a hata ilet
    }
}
```

### 4. Performance
- Streaming büyük veri için uygundur (>1MB)
- Küçük veriler için normal invoke kullan?n
- Buffer size dikkatli seçin
- Network bandwidth'i göz önünde bulundurun

---

## ?? Debug ?puçlar?

### Client-side Logging
```javascript
connection.stream("StreamMethod")
    .subscribe({
        next: (item) => {
            console.log('Received:', item);
        },
        error: (err) => {
            console.error('Stream error:', err);
        },
        complete: () => {
            console.log('Stream completed');
        }
    });
```

### Server-side Logging
```csharp
public async IAsyncEnumerable<int> StreamData(
    [EnumeratorCancellation] CancellationToken cancellationToken)
{
    _logger.LogInformation("Stream started");
    
    for (int i = 0; i < 10; i++)
    {
        _logger.LogDebug($"Yielding: {i}");
        yield return i;
    }
    
    _logger.LogInformation("Stream completed");
}
```

---

## ?? ?lgili Konular

- Konu 2: ?stemciden Sunucuya Mesaj Gönderme
- Konu 3: Sunucudan ?stemciye Mesaj Gönderme
- Konu 6: Connection Lifetime Events

---

## ?? Kaynaklar

- [SignalR Streaming - Microsoft Docs](https://learn.microsoft.com/aspnet/core/signalr/streaming)
- [IAsyncEnumerable in C#](https://learn.microsoft.com/dotnet/csharp/whats-new/csharp-8#asynchronous-streams)
- [Channels in .NET](https://learn.microsoft.com/dotnet/core/extensions/channels)
