using Microsoft.AspNetCore.SignalR;

namespace SignalRExample.Web.Hubs;

/// <summary>
/// Temel SignalR Hub örne?i
/// Hub s?n?f?, SignalR'?n temel bile?enidir ve istemci-sunucu ileti?imini yönetir
/// </summary>
public class MyHub : Hub
{
    /// <summary>
    /// ?stemciden ça?r?labilecek basit bir method
    /// Bu method ça?r?ld???nda tüm ba?l? istemcilere mesaj gönderir
    /// </summary>
    /// <param name="user">Mesaj? gönderen kullan?c? ad?</param>
    /// <param name="message">Gönderilen mesaj</param>
    public async Task SendMessage(string user, string message)
    {
        // Clients.All: Tüm ba?l? istemcilere mesaj gönderir
        // "ReceiveMessage": ?stemci taraf?nda dinlenecek method ad?
        await Clients.All.SendAsync("ReceiveMessage", user, message);
    }

    /// <summary>
    /// Sunucudan basit bir yan?t döndüren method
    /// </summary>
    public string GetServerTime()
    {
        return DateTime.Now.ToString("HH:mm:ss");
    }

    /// <summary>
    /// Ba?lant? kuruldu?unda çal??an override method
    /// </summary>
    public override async Task OnConnectedAsync()
    {
        // Context.ConnectionId: Her ba?lant?n?n benzersiz ID'si
        Console.WriteLine($"Yeni ba?lant?: {Context.ConnectionId}");
        await base.OnConnectedAsync();
    }

    /// <summary>
    /// Ba?lant? kesildi?inde çal??an override method
    /// </summary>
    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        Console.WriteLine($"Ba?lant? kesildi: {Context.ConnectionId}");
        await base.OnDisconnectedAsync(exception);
    }
}
