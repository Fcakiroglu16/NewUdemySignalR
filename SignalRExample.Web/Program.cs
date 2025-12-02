using SignalRExample.Web.Hubs;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddRazorPages();

// SignalR servisi ekleniyor
builder.Services.AddSignalR();

// Background service ekle
builder.Services.AddHostedService<NotificationBackgroundService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();

app.UseRouting();

app.UseAuthorization();

// SignalR Hub endpoint'lerini map ediyoruz
app.MapHub<MyHub>("/myhub");
app.MapHub<ChatHub>("/chathub");
app.MapHub<NotificationHub>("/notificationhub");
app.MapHub<GroupHub>("/grouphub");
app.MapHub<TypedHub>("/typedhub");
app.MapHub<LifetimeHub>("/lifetimehub");
app.MapHub<StreamHub>("/streamhub");

app.MapStaticAssets();
app.MapRazorPages()
   .WithStaticAssets();

app.Run();
