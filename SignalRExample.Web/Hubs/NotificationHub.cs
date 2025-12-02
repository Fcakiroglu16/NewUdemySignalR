using Microsoft.AspNetCore.SignalR;

namespace SignalRExample.Web.Hubs;

/// <summary>
/// Sunucudan istemciye farkl? yollarla mesaj gönderme örnekleri
/// </summary>
public class NotificationHub : Hub
{
    // Bu hub için static IHubContext - dependency injection ile al?nabilir
    private static IHubContext<NotificationHub>? _hubContext;

    public static void SetHubContext(IHubContext<NotificationHub> hubContext)
    {
        _hubContext = hubContext;
    }

    // ====================================================================
    // 1. CLIENTS.ALL - TÜM ?STEMC?LERE MESAJ
    // ====================================================================
    
    /// <summary>
    /// Tüm ba?l? istemcilere mesaj gönder
    /// </summary>
    public async Task BroadcastMessage(string message)
    {
        await Clients.All.SendAsync("ReceiveBroadcast", message, DateTime.Now);
    }

    // ====================================================================
    // 2. CLIENTS.CALLER - SADECE ÇA?IRANA MESAJ
    // ====================================================================
    
    /// <summary>
    /// Sadece method'u ça??ran istemciye mesaj gönder
    /// </summary>
    public async Task SendToMe(string message)
    {
        await Clients.Caller.SendAsync("ReceivePersonalMessage", 
            $"Ki?isel mesaj?n?z: {message}",
            Context.ConnectionId);
    }

    // ====================================================================
    // 3. CLIENTS.OTHERS - ÇA?IRAN HAR?Ç D??ERLER?NE
    // ====================================================================
    
    /// <summary>
    /// Ça??ran hariç di?er tüm istemcilere mesaj gönder
    /// </summary>
    public async Task NotifyOthers(string userName, string action)
    {
        await Clients.Others.SendAsync("ReceiveUserAction", 
            userName, 
            action, 
            DateTime.Now);
    }

    // ====================================================================
    // 4. CLIENTS.CLIENT - BEL?RL? B?R ?STEMC?YE MESAJ
    // ====================================================================
    
    /// <summary>
    /// ConnectionId ile belirli bir istemciye mesaj gönder
    /// </summary>
    public async Task SendToSpecificClient(string connectionId, string message)
    {
        await Clients.Client(connectionId).SendAsync("ReceiveDirectMessage", 
            message, 
            Context.ConnectionId);
    }

    // ====================================================================
    // 5. CLIENTS.CLIENTS - BEL?RL? ?STEMC?LERE MESAJ (LISTE)
    // ====================================================================
    
    /// <summary>
    /// Birden fazla connectionId'ye mesaj gönder
    /// </summary>
    public async Task SendToMultipleClients(List<string> connectionIds, string message)
    {
        await Clients.Clients(connectionIds).SendAsync("ReceiveGroupMessage", message);
    }

    // ====================================================================
    // 6. CLIENTS.ALLEXCEPT - BEL?RL?LER? HAR?Ç TÜMÜNE
    // ====================================================================
    
    /// <summary>
    /// Belirtilen connectionId'ler hariç herkese mesaj gönder
    /// </summary>
    public async Task SendToAllExcept(List<string> excludedConnectionIds, string message)
    {
        await Clients.AllExcept(excludedConnectionIds).SendAsync("ReceiveBroadcast", message, DateTime.Now);
    }

    // ====================================================================
    // 7. ÇOKLU MESAJ GÖNDERME
    // ====================================================================
    
    /// <summary>
    /// Farkl? istemci gruplar?na farkl? mesajlar gönder
    /// </summary>
    public async Task SendMultipleNotifications(string publicMessage, string adminMessage)
    {
        // Tüm istemcilere genel mesaj
        await Clients.All.SendAsync("ReceivePublicNotification", publicMessage);
        
        // Ça??rana özel mesaj
        await Clients.Caller.SendAsync("ReceiveAdminNotification", adminMessage);
    }

    // ====================================================================
    // CONNECTION EVENTS
    // ====================================================================
    
    public override async Task OnConnectedAsync()
    {
        var connectionId = Context.ConnectionId;
        
        // Ba?lanan kullan?c?ya ho? geldin mesaj?
        await Clients.Caller.SendAsync("ReceiveWelcome", 
            $"Ho? geldiniz! Connection ID: {connectionId}");
        
        // Di?er kullan?c?lara bildir
        await Clients.Others.SendAsync("ReceiveUserJoined", 
            connectionId, 
            DateTime.Now);
        
        Console.WriteLine($"Kullan?c? ba?land?: {connectionId}");
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var connectionId = Context.ConnectionId;
        
        // Di?er kullan?c?lara ayr?lma bildirimi
        await Clients.Others.SendAsync("ReceiveUserLeft", 
            connectionId, 
            DateTime.Now);
        
        Console.WriteLine($"Kullan?c? ayr?ld?: {connectionId}");
        await base.OnDisconnectedAsync(exception);
    }

    // ====================================================================
    // YARDIMCI METHODLAR - CONNECTION B?LG?LER?
    // ====================================================================
    
    /// <summary>
    /// Ba?l? kullan?c? say?s?n? döndür (gerçek say?m için static de?i?ken gerekir)
    /// </summary>
    public string GetConnectionId()
    {
        return Context.ConnectionId;
    }
}

// ====================================================================
// BACKGROUND SERVICE - SUNUCU BA?LATIMLI MESAJLAR
// ====================================================================

/// <summary>
/// Background service ile sunucudan otomatik mesaj gönderme
/// </summary>
public class NotificationBackgroundService : BackgroundService
{
    private readonly IHubContext<NotificationHub> _hubContext;
    private readonly ILogger<NotificationBackgroundService> _logger;

    public NotificationBackgroundService(
        IHubContext<NotificationHub> hubContext,
        ILogger<NotificationBackgroundService> logger)
    {
        _hubContext = hubContext;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Notification Background Service ba?lat?ld?");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                // Her 30 saniyede bir tüm istemcilere otomatik mesaj
                await Task.Delay(TimeSpan.FromSeconds(30), stoppingToken);

                var serverTime = DateTime.Now.ToString("HH:mm:ss");
                await _hubContext.Clients.All.SendAsync(
                    "ReceiveServerNotification",
                    $"Otomatik sunucu mesaj? - Saat: {serverTime}",
                    stoppingToken);

                _logger.LogInformation("Otomatik mesaj gönderildi: {Time}", serverTime);
            }
            catch (OperationCanceledException)
            {
                // Service durduruluyor
                _logger.LogInformation("Notification Background Service durduruluyor");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Background service hatas?");
            }
        }
    }
}
