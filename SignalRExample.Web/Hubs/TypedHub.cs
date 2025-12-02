using Microsoft.AspNetCore.SignalR;

namespace SignalRExample.Web.Hubs;

// ====================================================================
// STRONGLY TYPED HUB - INTERFACE TANIMI
// ====================================================================

/// <summary>
/// ?stemci taraf?nda ça?r?labilecek methodlar?n interface'i
/// Bu sayede type-safe client calls yap?labilir
/// </summary>
public interface ITypedHubClient
{
    // Her method Task döner
    Task ReceiveMessage(string user, string message);
    Task ReceiveNotification(NotificationMessage notification);
    Task ReceiveTypedMessage(TypedMessage message);
    Task UpdateProgress(int percentage);
    Task ReceiveError(string errorMessage);
}

// ====================================================================
// STRONGLY TYPED HUB SINIFI
// ====================================================================

/// <summary>
/// Strongly Typed Hub - Hub&lt;ITypedHubClient&gt; 
/// IntelliSense deste?i ve compile-time hata kontrolü sa?lar
/// </summary>
public class TypedHub : Hub<ITypedHubClient>
{
    // ====================================================================
    // TYPE-SAFE CLIENT CALLS
    // ====================================================================
    
    /// <summary>
    /// Type-safe mesaj gönderme - IntelliSense ile method önerisi
    /// </summary>
    public async Task SendMessage(string user, string message)
    {
        // Clients.All.ReceiveMessage otomatik tamamlan?r
        // Method imzas? interface'den gelir
        await Clients.All.ReceiveMessage(user, message);
    }

    /// <summary>
    /// Type-safe notification gönderme
    /// </summary>
    public async Task SendNotification(string title, string message, string type)
    {
        var notification = new NotificationMessage
        {
            Title = title,
            Message = message,
            Type = type,
            Timestamp = DateTime.Now
        };

        // Interface'de tan?ml? method
        await Clients.All.ReceiveNotification(notification);
    }

    /// <summary>
    /// Complex typed object gönderme
    /// </summary>
    public async Task SendTypedMessage(string sender, string content, string category)
    {
        var typedMessage = new TypedMessage
        {
            Id = Guid.NewGuid(),
            Sender = sender,
            Content = content,
            Category = category,
            Timestamp = DateTime.Now,
            IsRead = false
        };

        await Clients.All.ReceiveTypedMessage(typedMessage);
    }

    // ====================================================================
    // TARGETED TYPE-SAFE CALLS
    // ====================================================================
    
    /// <summary>
    /// Sadece ça??rana type-safe mesaj
    /// </summary>
    public async Task SendToMeTyped(string message)
    {
        await Clients.Caller.ReceiveMessage("Server", $"Ki?isel: {message}");
    }

    /// <summary>
    /// Di?erlerine type-safe mesaj
    /// </summary>
    public async Task NotifyOthersTyped(string user, string action)
    {
        await Clients.Others.ReceiveMessage(user, $"{action} yapt?");
    }

    /// <summary>
    /// Belirli bir istemciye type-safe mesaj
    /// </summary>
    public async Task SendToClientTyped(string connectionId, string message)
    {
        await Clients.Client(connectionId).ReceiveMessage("Direct", message);
    }

    /// <summary>
    /// Gruba type-safe mesaj
    /// </summary>
    public async Task SendToGroupTyped(string groupName, string message)
    {
        await Clients.Group(groupName).ReceiveMessage("Group", message);
    }

    // ====================================================================
    // PROGRESS TRACKING ÖRNE?I
    // ====================================================================
    
    /// <summary>
    /// ??lem ilerlemesini type-safe ?ekilde bildirme
    /// </summary>
    public async Task SimulateProgress()
    {
        for (int i = 0; i <= 100; i += 10)
        {
            await Clients.Caller.UpdateProgress(i);
            await Task.Delay(500); // Simülasyon için bekleme
        }
    }

    // ====================================================================
    // ERROR HANDLING
    // ====================================================================
    
    /// <summary>
    /// Type-safe hata bildirimi
    /// </summary>
    public async Task ProcessData(string data)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(data))
                throw new ArgumentException("Veri bo? olamaz");

            // ??lem ba?ar?l?
            await Clients.Caller.ReceiveMessage("System", "Veri i?lendi: " + data);
        }
        catch (Exception ex)
        {
            // Type-safe hata mesaj?
            await Clients.Caller.ReceiveError(ex.Message);
        }
    }

    // ====================================================================
    // MULTIPLE CALLS
    // ====================================================================
    
    /// <summary>
    /// Birden fazla type-safe method ça?r?s?
    /// </summary>
    public async Task BroadcastMultiple(string user, string message)
    {
        // Tüm istemcilere mesaj
        await Clients.All.ReceiveMessage(user, message);

        // Ça??rana bildirim
        await Clients.Caller.ReceiveNotification(new NotificationMessage
        {
            Title = "Mesaj Gönderildi",
            Message = "Mesaj?n?z tüm kullan?c?lara iletildi",
            Type = "success",
            Timestamp = DateTime.Now
        });

        // Di?erlerine progress update
        await Clients.Others.UpdateProgress(100);
    }

    // ====================================================================
    // CONNECTION EVENTS
    // ====================================================================
    
    public override async Task OnConnectedAsync()
    {
        await Clients.All.ReceiveMessage("System", 
            $"Kullan?c? ba?land?: {Context.ConnectionId}");
        
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        await Clients.All.ReceiveMessage("System", 
            $"Kullan?c? ayr?ld?: {Context.ConnectionId}");
        
        await base.OnDisconnectedAsync(exception);
    }
}

// ====================================================================
// MODEL SINIFLARI
// ====================================================================

/// <summary>
/// Bildirim mesaj? modeli
/// </summary>
public class NotificationMessage
{
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = "info"; // info, success, warning, error
    public DateTime Timestamp { get; set; }
}

/// <summary>
/// Typed mesaj modeli
/// </summary>
public class TypedMessage
{
    public Guid Id { get; set; }
    public string Sender { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string Category { get; set; } = "general";
    public DateTime Timestamp { get; set; }
    public bool IsRead { get; set; }
}
