# SignalR E?itim Projesi - Tüm Konular

## ?? Proje Hakk?nda

Bu proje, ASP.NET Core SignalR'?n tüm önemli konular?n? ad?m ad?m örneklerle anlatmaktad?r. Her konu için ayr? Razor Page, JavaScript dosyas? ve README bulunmaktad?r.

## ?? Konu Listesi

### ? Tamamlanm?? Konular

#### 1. [Temel SignalR Hub](./SignalRExample.Web/Docs/01-BasicHub-README.md)
- SignalR Hub nedir?
- Ba?lant? kurma ve kesme
- Basit mesaj gönderme/alma
- Server method ça??rma
- Connection lifecycle events

**Sayfa:** `/01-BasicHub`

#### 2. [?stemciden Sunucuya Mesaj Gönderme](./SignalRExample.Web/Docs/02-SendMessage-README.md)
- Basit string parametreler
- Complex object gönderme
- Çoklu parametreler
- Array/List gönderme
- Geri dönü? de?eri alma (string, object, async)
- Validation ve hata yönetimi
- Caller-specific i?lemler

**Sayfa:** `/02-SendMessage`

#### 3. [Sunucudan ?stemciye Mesaj Gönderme](./SignalRExample.Web/Docs/03-ReceiveMessage-README.md)
- `Clients.All` - Tüm istemcilere
- `Clients.Caller` - Sadece ça??rana
- `Clients.Others` - Ça??ran hariç
- `Clients.Client` - Belirli bir istemciye
- `Clients.Clients` - Belirli istemcilere (liste)
- `Clients.AllExcept` - Belirtilen hariç tümüne
- Background Service ile otomatik mesaj

**Sayfa:** `/03-ReceiveMessage`

#### 4. [Grup Yönetimi](./SignalRExample.Web/Docs/04-Groups-README.md)
- Gruba ekleme/ç?karma
- Gruba mesaj gönderme
- Çoklu grup i?lemleri
- Chat odalar? örne?i
- `Clients.Group`, `Clients.OthersInGroup`, `Clients.Groups`

**Sayfa:** `/04-Groups`

#### 5. [Strongly Typed Hubs](./SignalRExample.Web/Docs/05-StronglyTyped-README.md)
- Interface tan?mlama (`ITypedHubClient`)
- Type-safe client calls
- IntelliSense deste?i
- Compile-time hata kontrolü
- Progress tracking örne?i

**Sayfa:** `/05-StronglyTyped`

#### 6. [Connection Lifetime Events](./SignalRExample.Web/Docs/06-Lifetime-README.md)
- `OnConnectedAsync` event
- `OnDisconnectedAsync` event
- Context bilgileri (ConnectionId, User, etc.)
- User tracking
- Automatic reconnection
- Heartbeat/keep-alive

**Sayfa:** `/06-Lifetime`

#### 7. [Streaming](./SignalRExample.Web/Docs/07-Streaming-README.md) ? YEN?
- Server-to-Client streaming (`IAsyncEnumerable<T>`)
- Client-to-Server streaming (`Subject`)
- Real-time data feeds (sensor, stock prices)
- Progress tracking ile streaming
- Cancellation ve error handling
- `ChannelReader` kullan?m?

**Sayfa:** `/07-Streaming`

### ?? Gelecek Konular (?ste?e Ba?l? Eklenebilir)

#### 8. Authentication & Authorization
- JWT Authentication
- Cookie Authentication
- `[Authorize]` attribute
- User identity
- Claims-based authorization

## ??? Proje Yap?s?

```
SignalRExample.Web/
??? Hubs/                          # SignalR Hub s?n?flar?
?   ??? MyHub.cs                   # Temel hub
?   ??? ChatHub.cs                 # Chat hub
?   ??? NotificationHub.cs         # Notification hub + Background Service
?   ??? GroupHub.cs                # Grup yönetimi hub
?   ??? TypedHub.cs                # Strongly typed hub
?   ??? LifetimeHub.cs             # Lifetime events hub
?   ??? StreamHub.cs               # Streaming hub (YEN?)
??? Pages/                         # Razor Pages
?   ??? 01-BasicHub.cshtml         # Konu 1
?   ??? 02-SendMessage.cshtml      # Konu 2
?   ??? 03-ReceiveMessage.cshtml   # Konu 3
?   ??? 04-Groups.cshtml           # Konu 4
?   ??? 05-StronglyTyped.cshtml    # Konu 5
?   ??? 06-Lifetime.cshtml         # Konu 6
?   ??? 07-Streaming.cshtml        # Konu 7 (YEN?)
??? wwwroot/
?   ??? js/                        # JavaScript dosyalar?
?       ??? 01-basic-hub.js        # Konu 1 JS
?       ??? 02-send-message.js     # Konu 2 JS
?       ??? 03-receive-message.js  # Konu 3 JS
?       ??? 04-groups.js           # Konu 4 JS
?       ??? 05-strongly-typed.js   # Konu 5 JS
?       ??? 06-lifetime.js         # Konu 6 JS
?       ??? 07-streaming.js        # Konu 7 JS (YEN?)
??? Docs/                          # README dosyalar?
?   ??? 01-BasicHub-README.md
?   ??? 02-SendMessage-README.md
?   ??? 03-ReceiveMessage-README.md
?   ??? 04-Groups-README.md
?   ??? 05-StronglyTyped-README.md
?   ??? 06-Lifetime-README.md
?   ??? 07-Streaming-README.md     # (YEN?)
??? Program.cs                     # Hub endpoint konfigürasyonu
```

## ?? Nas?l Çal??t?r?l?r?

### Gereksinimler
- .NET 10 SDK
- Visual Studio 2022+ veya VS Code

### Ad?mlar
1. Projeyi klonlay?n
2. Terminal'de proje klasörüne gidin
3. `dotnet restore` çal??t?r?n
4. `dotnet run` ile projeyi ba?lat?n
5. Taray?c?da `https://localhost:5001` aç?n
6. ?stedi?iniz konuya gidin (örn: `/01-BasicHub`)

## ?? Ö?renme Yolu

### Yeni Ba?layanlar ?çin
1. **Konu 1:** Temel SignalR Hub ? SignalR'?n temellerini ö?renin
2. **Konu 2:** ?stemciden Sunucuya ? Veri göndermeyi ö?renin
3. **Konu 3:** Sunucudan ?stemciye ? Farkl? hedeflere mesaj göndermeyi ö?renin
4. **Konu 4:** Grup Yönetimi ? Chat odalar? gibi grup sistemleri olu?turun

### Orta Seviye
5. **Konu 5:** Strongly Typed Hubs ? Type-safe geli?tirme
6. **Konu 6:** Lifetime Events ? Connection monitoring ve tracking

### ?leri Seviye
7. **Konu 7:** Streaming ? Real-time veri ak??lar?, IAsyncEnumerable
8. Security ? Güvenli uygulamalar (yak?nda)

## ?? Kullan?m ?puçlar?

### Çoklu Test
Her örne?i test ederken:
1. Sayfay? birden fazla taray?c? penceresinde aç?n
2. Her birinde "Ba?lan" butonuna t?klay?n
3. Connection ID'leri not edin
4. Farkl? senaryolar? deneyin

### Debug
- Browser Developer Tools ? Console'da log'lar? izleyin
- Network tab'da WebSocket ba?lant?s?n? inceleyin
- Sunucu taraf?nda console log'lar?na bak?n

### Best Practices
- `withAutomaticReconnect()` kullan?n
- Error handling her zaman yap?n
- Connection durumunu UI'da gösterin
- Büyük mesajlarda chunking kullan?n
- Streaming için cancellation token kullan?n

## ?? Teknolojiler

- **Framework:** ASP.NET Core 10.0
- **UI:** Razor Pages + Bootstrap 5
- **SignalR:** Microsoft.AspNetCore.SignalR.Client 10.0.0
- **JavaScript:** Vanilla JS (SignalR JavaScript Client 8.0.0)

## ?? Kaynaklar

### Resmi Dökümantasyon
- [ASP.NET Core SignalR](https://learn.microsoft.com/aspnet/core/signalr/introduction)
- [SignalR Hubs](https://learn.microsoft.com/aspnet/core/signalr/hubs)
- [JavaScript Client](https://learn.microsoft.com/aspnet/core/signalr/javascript-client)
- [Groups](https://learn.microsoft.com/aspnet/core/signalr/groups)
- [Streaming](https://learn.microsoft.com/aspnet/core/signalr/streaming)

### Ö?renme Kaynaklar?
- [SignalR Tutorial - Microsoft Learn](https://learn.microsoft.com/training/modules/aspnet-core-signalr/)
- [Real-time Web Applications](https://learn.microsoft.com/aspnet/core/tutorials/signalr)

## ?? Katk?da Bulunma

Yeni konular eklemek için:
1. `Hubs/` klasörüne yeni Hub olu?turun
2. `Pages/` klasörüne Razor Page ekleyin
3. `wwwroot/js/` klasörüne JavaScript dosyas? ekleyin
4. `Docs/` klasörüne README ekleyin
5. `Program.cs`'e endpoint mapping yap?n
6. `_Layout.cshtml`'e navigasyon linki ekleyin

## ?? Sorun Giderme

### Ba?lant? Kurulam?yor
- HTTPS sertifikas?na güvendi?inizden emin olun
- CORS ayarlar?n? kontrol edin
- URL'nin do?ru oldu?unu kontrol edin

### Mesajlar Gelmiyor
- Event handler'lar?n do?ru kay?tl? oldu?unu kontrol edin
- Method isimlerinin e?le?ti?ini kontrol edin
- Connection durumunu kontrol edin

### Streaming Sorunlar?
- `[EnumeratorCancellation]` attribute kullan?lm?? m??
- Client-side `.subscribe()` do?ru yaz?lm?? m??
- Cancellation token düzgün çal???yor mu?

### Performance Sorunlar?
- Message buffering kullan?n
- Compression aç?n
- Transport protocol'ünü optimize edin

## ?? Lisans

Bu proje e?itim amaçl?d?r ve özgürce kullan?labilir.

## ?? ?leti?im

Sorular?n?z için GitHub Issues kullanabilirsiniz.

---

**Happy Coding! ??**
