using Microsoft.AspNetCore.SignalR;

namespace SignalRExample.Web.Hubs;

/// <summary>
/// Chat Hub - ?stemciden sunucuya farkl? türde mesaj gönderme örnekleri
/// </summary>
public class ChatHub : Hub
{
    // ====================================================================
    // 1. BASIT PARAMETRE GÖNDERME
    // ====================================================================
    
    /// <summary>
    /// String parametrelerle basit mesaj gönderme
    /// </summary>
    public async Task SendMessage(string user, string message)
    {
        await Clients.All.SendAsync("ReceiveMessage", user, message);
    }

    // ====================================================================
    // 2. COMPLEX OBJECT GÖNDERME
    // ====================================================================
    
    /// <summary>
    /// Complex object (ChatMessage) gönderme
    /// </summary>
    public async Task SendChatMessage(ChatMessage message)
    {
        // Sunucu taraf?nda timestamp ekle
        message.Timestamp = DateTime.Now;
        
        // Tüm istemcilere gönder
        await Clients.All.SendAsync("ReceiveChatMessage", message);
    }

    // ====================================================================
    // 3. ÇOKLU PARAMETRE GÖNDERME
    // ====================================================================
    
    /// <summary>
    /// Birden fazla farkl? tipte parametre gönderme
    /// </summary>
    public async Task SendNotification(string title, string message, string type, int priority)
    {
        var notification = new
        {
            Title = title,
            Message = message,
            Type = type,
            Priority = priority,
            Timestamp = DateTime.Now
        };
        
        await Clients.All.SendAsync("ReceiveNotification", notification);
    }

    // ====================================================================
    // 4. ARRAY/LIST GÖNDERME
    // ====================================================================
    
    /// <summary>
    /// Array veya List gönderme
    /// </summary>
    public async Task SendBulkMessages(List<string> messages)
    {
        await Clients.All.SendAsync("ReceiveBulkMessages", messages);
    }

    // ====================================================================
    // 5. GER? DÖNÜ? DE?ER? OLAN METHODLAR
    // ====================================================================
    
    /// <summary>
    /// ?stemciye veri döndüren method
    /// </summary>
    public string EchoMessage(string message)
    {
        return $"Echo: {message} (Sunucu saati: {DateTime.Now:HH:mm:ss})";
    }

    /// <summary>
    /// Complex object döndüren method
    /// </summary>
    public ChatMessage GetMessageInfo(string messageText)
    {
        return new ChatMessage
        {
            User = "Server",
            Message = messageText,
            Timestamp = DateTime.Now,
            MessageType = "Info"
        };
    }

    /// <summary>
    /// Asenkron i?lem yap?p sonuç döndüren method
    /// </summary>
    public async Task<int> CalculateAsync(int a, int b)
    {
        // Simüle edilmi? asenkron i?lem
        await Task.Delay(1000);
        return a + b;
    }

    // ====================================================================
    // 6. VALIDATION ?ÇEREN METHODLAR
    // ====================================================================
    
    /// <summary>
    /// Validation yapan ve hata f?rlatabilen method
    /// </summary>
    public async Task SendValidatedMessage(string user, string message)
    {
        // Validation
        if (string.IsNullOrWhiteSpace(user))
            throw new HubException("Kullan?c? ad? bo? olamaz!");

        if (string.IsNullOrWhiteSpace(message))
            throw new HubException("Mesaj bo? olamaz!");

        if (message.Length > 500)
            throw new HubException("Mesaj 500 karakterden uzun olamaz!");

        // Mesaj? gönder
        await Clients.All.SendAsync("ReceiveMessage", user, message);
    }

    // ====================================================================
    // 7. CALLER B?LG?S?NE GÖRE ??LEM YAPMA
    // ====================================================================
    
    /// <summary>
    /// Sadece gönderene yan?t veren method
    /// </summary>
    public async Task SendPrivateMessage(string message)
    {
        // Sadece ça??ran istemciye yan?t gönder
        await Clients.Caller.SendAsync("ReceivePrivateMessage", 
            $"Private: {message}", 
            Context.ConnectionId);
    }

    /// <summary>
    /// Gönderen hariç di?erlerine mesaj gönder
    /// </summary>
    public async Task BroadcastToOthers(string user, string message)
    {
        // Ça??ran hariç di?er tüm istemcilere gönder
        await Clients.Others.SendAsync("ReceiveMessage", user, message);
    }

    // ====================================================================
    // 8. T?PS?Z PARAMETRE (DYNAMIC) GÖNDERME
    // ====================================================================
    
    /// <summary>
    /// Dynamic obje kabul eden method
    /// </summary>
    public async Task SendDynamicData(object data)
    {
        await Clients.All.SendAsync("ReceiveDynamicData", data);
    }
}

// ====================================================================
// CHAT MESSAGE MODEL
// ====================================================================

/// <summary>
/// Chat mesaj? için model s?n?f?
/// </summary>
public class ChatMessage
{
    public string User { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
    public string MessageType { get; set; } = "Normal"; // Normal, System, Private, etc.
}
