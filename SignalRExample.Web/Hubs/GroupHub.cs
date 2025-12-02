using Microsoft.AspNetCore.SignalR;

namespace SignalRExample.Web.Hubs;

/// <summary>
/// SignalR Grup Yönetimi Hub
/// Gruplar, istemcilerin mant?ksal koleksiyonlar?d?r
/// </summary>
public class GroupHub : Hub
{
    // ====================================================================
    // GRUP YÖNET?M? - EKLEME VE ÇIKARMA
    // ====================================================================
    
    /// <summary>
    /// Kullan?c?y? gruba ekle
    /// </summary>
    public async Task JoinGroup(string groupName)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, groupName);
        
        // Kullan?c?ya onay
        await Clients.Caller.SendAsync("JoinedGroup", groupName);
        
        // Grup üyelerine bildir
        await Clients.Group(groupName).SendAsync("UserJoinedGroup", 
            Context.ConnectionId, groupName, DateTime.Now);
    }

    /// <summary>
    /// Kullan?c?y? gruptan ç?kar
    /// </summary>
    public async Task LeaveGroup(string groupName)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, groupName);
        
        // Kullan?c?ya onay
        await Clients.Caller.SendAsync("LeftGroup", groupName);
        
        // Grup üyelerine bildir
        await Clients.Group(groupName).SendAsync("UserLeftGroup", 
            Context.ConnectionId, groupName, DateTime.Now);
    }

    // ====================================================================
    // GRUBA MESAJ GÖNDERME
    // ====================================================================
    
    /// <summary>
    /// Belirli bir gruba mesaj gönder
    /// </summary>
    public async Task SendToGroup(string groupName, string message)
    {
        await Clients.Group(groupName).SendAsync("ReceiveGroupMessage", 
            Context.ConnectionId, groupName, message, DateTime.Now);
    }

    /// <summary>
    /// Gruba mesaj gönder (gönderen hariç)
    /// </summary>
    public async Task SendToGroupExceptCaller(string groupName, string message)
    {
        await Clients.OthersInGroup(groupName).SendAsync("ReceiveGroupMessage", 
            Context.ConnectionId, groupName, message, DateTime.Now);
    }

    // ====================================================================
    // ÇOKLU GRUPLARA MESAJ
    // ====================================================================
    
    /// <summary>
    /// Birden fazla gruba mesaj gönder
    /// </summary>
    public async Task SendToMultipleGroups(List<string> groupNames, string message)
    {
        await Clients.Groups(groupNames).SendAsync("ReceiveMultiGroupMessage", 
            groupNames, message, DateTime.Now);
    }

    // ====================================================================
    // GRUP YÖNET?M? - ÇOKLU ??LEMLER
    // ====================================================================
    
    /// <summary>
    /// Kullan?c?y? birden fazla gruba ekle
    /// </summary>
    public async Task JoinMultipleGroups(List<string> groupNames)
    {
        foreach (var groupName in groupNames)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, groupName);
            await Clients.Group(groupName).SendAsync("UserJoinedGroup", 
                Context.ConnectionId, groupName, DateTime.Now);
        }
        
        await Clients.Caller.SendAsync("JoinedMultipleGroups", groupNames);
    }

    /// <summary>
    /// Kullan?c?y? birden fazla gruptan ç?kar
    /// </summary>
    public async Task LeaveMultipleGroups(List<string> groupNames)
    {
        foreach (var groupName in groupNames)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, groupName);
            await Clients.Group(groupName).SendAsync("UserLeftGroup", 
                Context.ConnectionId, groupName, DateTime.Now);
        }
        
        await Clients.Caller.SendAsync("LeftMultipleGroups", groupNames);
    }

    // ====================================================================
    // CHAT ODALARI ÖRNE??
    // ====================================================================
    
    /// <summary>
    /// Chat odas?na kat?l
    /// </summary>
    public async Task JoinChatRoom(string roomName, string userName)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, roomName);
        
        await Clients.Group(roomName).SendAsync("ChatRoomMessage", 
            "System", 
            $"{userName} odaya kat?ld?", 
            roomName, 
            DateTime.Now);
    }

    /// <summary>
    /// Chat odas?ndan ayr?l
    /// </summary>
    public async Task LeaveChatRoom(string roomName, string userName)
    {
        await Clients.Group(roomName).SendAsync("ChatRoomMessage", 
            "System", 
            $"{userName} odadan ayr?ld?", 
            roomName, 
            DateTime.Now);
        
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, roomName);
    }

    /// <summary>
    /// Chat odas?na mesaj gönder
    /// </summary>
    public async Task SendChatRoomMessage(string roomName, string userName, string message)
    {
        await Clients.Group(roomName).SendAsync("ChatRoomMessage", 
            userName, 
            message, 
            roomName, 
            DateTime.Now);
    }

    // ====================================================================
    // CONNECTION EVENTS
    // ====================================================================
    
    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        // Not: Kullan?c? disconnect oldu?unda SignalR otomatik olarak tüm gruplardan ç?kar?r
        Console.WriteLine($"Kullan?c? disconnect oldu: {Context.ConnectionId}");
        await base.OnDisconnectedAsync(exception);
    }
}
