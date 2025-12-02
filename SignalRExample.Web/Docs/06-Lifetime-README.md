# Konu 6: Connection Lifetime Events

## ?? Konu Aç?klamas?
SignalR'da connection lifecycle events (OnConnectedAsync, OnDisconnectedAsync) ve Context kullan?m?

## ?? Ana Kavramlar

### 1. OnConnectedAsync
```csharp
public override async Task OnConnectedAsync()
{
    var connectionId = Context.ConnectionId;
    await Clients.Caller.SendAsync("Welcome", connectionId);
    await base.OnConnectedAsync();
}
```

### 2. OnDisconnectedAsync
```csharp
public override async Task OnDisconnectedAsync(Exception? exception)
{
    var connectionId = Context.ConnectionId;
    await Clients.Others.SendAsync("UserLeft", connectionId);
    await base.OnDisconnectedAsync(exception);
}
```

### 3. Context Properties
- `Context.ConnectionId` - Benzersiz ba?lant? ID
- `Context.User` - Authentication varsa kullan?c? bilgisi
- `Context.UserIdentifier` - Kullan?c? ID
- `Context.GetHttpContext()` - HTTP context

### 4. Automatic Reconnection
```javascript
connection = new signalR.HubConnectionBuilder()
    .withAutomaticReconnect()
    .build();

connection.onreconnecting(() => console.log('Reconnecting...'));
connection.onreconnected(() => console.log('Reconnected!'));
connection.onclose(() => console.log('Connection closed'));
```

## ?? Kullan?m Alanlar?
- Kullan?c? tracking
- Online/offline status
- Connection monitoring
- Heartbeat/keep-alive
