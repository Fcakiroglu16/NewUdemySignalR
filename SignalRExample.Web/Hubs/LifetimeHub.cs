using Microsoft.AspNetCore.SignalR;
using System.Collections.Concurrent;

namespace SignalRExample.Web.Hubs;

/// <summary>
/// Connection Lifetime Events Hub
/// OnConnectedAsync, OnDisconnectedAsync ve Context kullan?m?
/// </summary>
public class LifetimeHub : Hub
{
    // Ba?l? kullan?c?lar? takip etmek için static dictionary
    private static readonly ConcurrentDictionary<string, UserConnection> ConnectedUsers = new();

    // ====================================================================
    // OnConnectedAsync - Ba?lant? Kuruldu?unda
    // ====================================================================
    
    public override async Task OnConnectedAsync()
    {
        var connectionId = Context.ConnectionId;
        
        // Kullan?c? bilgisini kaydet
        var userConnection = new UserConnection
        {
            ConnectionId = connectionId,
            ConnectedAt = DateTime.Now,
            UserAgent = Context.GetHttpContext()?.Request.Headers["User-Agent"].ToString() ?? "Unknown"
        };
        
        ConnectedUsers.TryAdd(connectionId, userConnection);

        // Kullan?c?ya ho? geldin mesaj?
        await Clients.Caller.SendAsync("Welcome", new
        {
            ConnectionId = connectionId,
            Message = "SignalR'a ba?land?n?z!",
            TotalUsers = ConnectedUsers.Count,
            ConnectedAt = userConnection.ConnectedAt
        });

        // Di?er kullan?c?lara bildir
        await Clients.Others.SendAsync("UserJoined", new
        {
            ConnectionId = connectionId,
            TotalUsers = ConnectedUsers.Count,
            Timestamp = DateTime.Now
        });

        // Server log
        Console.WriteLine($"[CONNECTED] {connectionId} - Total: {ConnectedUsers.Count}");

        await base.OnConnectedAsync();
    }

    // ====================================================================
    // OnDisconnectedAsync - Ba?lant? Kesildi?inde
    // ====================================================================
    
    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var connectionId = Context.ConnectionId;
        
        // Kullan?c?y? listeden ç?kar
        if (ConnectedUsers.TryRemove(connectionId, out var userConnection))
        {
            // Ba?lant? süresini hesapla
            var connectionDuration = DateTime.Now - userConnection.ConnectedAt;

            // Di?er kullan?c?lara bildir
            await Clients.Others.SendAsync("UserLeft", new
            {
                ConnectionId = connectionId,
                TotalUsers = ConnectedUsers.Count,
                ConnectionDuration = connectionDuration.TotalSeconds,
                Timestamp = DateTime.Now
            });

            // Server log
            Console.WriteLine($"[DISCONNECTED] {connectionId} - Duration: {connectionDuration.TotalSeconds}s - Total: {ConnectedUsers.Count}");
            
            if (exception != null)
            {
                Console.WriteLine($"[ERROR] Disconnect reason: {exception.Message}");
            }
        }

        await base.OnDisconnectedAsync(exception);
    }

    // ====================================================================
    // CONTEXT KULLANIMI
    // ====================================================================
    
    /// <summary>
    /// Context ile ba?lant? bilgilerini al
    /// </summary>
    public ConnectionInfo GetConnectionInfo()
    {
        var httpContext = Context.GetHttpContext();
        
        return new ConnectionInfo
        {
            ConnectionId = Context.ConnectionId,
            UserIdentifier = Context.UserIdentifier ?? "Anonymous",
            // User = Context.User?.Identity?.Name ?? "Anonymous", // Authentication varsa
            ConnectedAt = ConnectedUsers.TryGetValue(Context.ConnectionId, out var conn) 
                ? conn.ConnectedAt 
                : DateTime.Now,
            UserAgent = httpContext?.Request.Headers["User-Agent"].ToString() ?? "Unknown",
            IpAddress = httpContext?.Connection.RemoteIpAddress?.ToString() ?? "Unknown",
            IsAuthenticated = Context.User?.Identity?.IsAuthenticated ?? false
        };
    }

    /// <summary>
    /// Tüm ba?l? kullan?c?lar? getir
    /// </summary>
    public ConnectedUsersInfo GetConnectedUsers()
    {
        return new ConnectedUsersInfo
        {
            TotalUsers = ConnectedUsers.Count,
            Connections = ConnectedUsers.Values.Select(u => new
            {
                u.ConnectionId,
                u.ConnectedAt,
                Duration = (DateTime.Now - u.ConnectedAt).TotalSeconds,
                u.UserAgent
            }).ToList()
        };
    }

    // ====================================================================
    // MANUEL DISCONNECT
    // ====================================================================
    
    /// <summary>
    /// Kullan?c?y? manuel olarak disconnect et
    /// </summary>
    public async Task DisconnectMe()
    {
        // OnDisconnectedAsync otomatik ça?r?lacak
        Context.Abort();
    }

    // ====================================================================
    // HEARTBEAT / KEEP-ALIVE
    // ====================================================================
    
    /// <summary>
    /// Heartbeat - Ba?lant?n?n aktif oldu?unu kontrol et
    /// </summary>
    public async Task Heartbeat()
    {
        if (ConnectedUsers.TryGetValue(Context.ConnectionId, out var conn))
        {
            conn.LastHeartbeat = DateTime.Now;
            
            await Clients.Caller.SendAsync("HeartbeatResponse", new
            {
                Timestamp = DateTime.Now,
                ConnectionDuration = (DateTime.Now - conn.ConnectedAt).TotalSeconds
            });
        }
    }

    // ====================================================================
    // RECONNECTION SIMULATION
    // ====================================================================
    
    /// <summary>
    /// Reconnection test için connection'? zorla kes
    /// </summary>
    public void ForceDisconnect()
    {
        Context.Abort();
    }
}

// ====================================================================
// MODEL SINIFLARI
// ====================================================================

public class UserConnection
{
    public string ConnectionId { get; set; } = string.Empty;
    public DateTime ConnectedAt { get; set; }
    public DateTime LastHeartbeat { get; set; }
    public string UserAgent { get; set; } = string.Empty;
}

public class ConnectionInfo
{
    public string ConnectionId { get; set; } = string.Empty;
    public string UserIdentifier { get; set; } = string.Empty;
    public DateTime ConnectedAt { get; set; }
    public string UserAgent { get; set; } = string.Empty;
    public string IpAddress { get; set; } = string.Empty;
    public bool IsAuthenticated { get; set; }
}

public class ConnectedUsersInfo
{
    public int TotalUsers { get; set; }
    public object Connections { get; set; } = new();
}
