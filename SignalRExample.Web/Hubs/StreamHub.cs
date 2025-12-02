using Microsoft.AspNetCore.SignalR;
using System.Runtime.CompilerServices;

namespace SignalRExample.Web.Hubs;

/// <summary>
/// SignalR Streaming Hub
/// Server-to-Client ve Client-to-Server streaming örnekleri
/// </summary>
public class StreamHub : Hub
{
    // ====================================================================
    // SERVER-TO-CLIENT STREAMING
    // ====================================================================
    
    /// <summary>
    /// IAsyncEnumerable ile server-to-client streaming
    /// Sunucu taraf?ndan yield edilen her item client'a stream olarak gönderilir
    /// </summary>
    public async IAsyncEnumerable<int> StreamCounter(int count, int delayMs, [EnumeratorCancellation] CancellationToken cancellationToken)
    {
        for (int i = 1; i <= count; i++)
        {
            // Cancellation kontrolü
            cancellationToken.ThrowIfCancellationRequested();

            // Client'a stream et
            yield return i;

            // Bekleme
            await Task.Delay(delayMs, cancellationToken);
        }
    }

    /// <summary>
    /// DateTime stream - Her saniye güncel saat gönderir
    /// </summary>
    public async IAsyncEnumerable<string> StreamTime(int durationSeconds, [EnumeratorCancellation] CancellationToken cancellationToken)
    {
        var endTime = DateTime.Now.AddSeconds(durationSeconds);

        while (DateTime.Now < endTime)
        {
            cancellationToken.ThrowIfCancellationRequested();

            yield return DateTime.Now.ToString("HH:mm:ss.fff");

            await Task.Delay(1000, cancellationToken);
        }
    }

    /// <summary>
    /// Random say? stream - Simüle edilmi? sensor verisi
    /// </summary>
    public async IAsyncEnumerable<SensorData> StreamSensorData(int count, [EnumeratorCancellation] CancellationToken cancellationToken)
    {
        var random = new Random();

        for (int i = 0; i < count; i++)
        {
            cancellationToken.ThrowIfCancellationRequested();

            yield return new SensorData
            {
                Id = i + 1,
                Temperature = Math.Round(20 + random.NextDouble() * 15, 2),
                Humidity = Math.Round(40 + random.NextDouble() * 40, 2),
                Timestamp = DateTime.Now
            };

            await Task.Delay(500, cancellationToken);
        }
    }

    /// <summary>
    /// Stock price simulation - Hisse senedi fiyat de?i?imi
    /// </summary>
    public async IAsyncEnumerable<StockPrice> StreamStockPrices(string symbol, int count, [EnumeratorCancellation] CancellationToken cancellationToken)
    {
        var random = new Random();
        var basePrice = 100.0;

        for (int i = 0; i < count; i++)
        {
            cancellationToken.ThrowIfCancellationRequested();

            // Fiyat de?i?imi (-2% ile +2% aras?)
            var change = (random.NextDouble() - 0.5) * 4;
            basePrice += change;
            basePrice = Math.Max(50, Math.Min(200, basePrice)); // 50-200 aras? s?n?rla

            yield return new StockPrice
            {
                Symbol = symbol,
                Price = Math.Round(basePrice, 2),
                Change = Math.Round(change, 2),
                Timestamp = DateTime.Now
            };

            await Task.Delay(1000, cancellationToken);
        }
    }

    /// <summary>
    /// Progress reporting stream - Uzun i?lem progress'i
    /// </summary>
    public async IAsyncEnumerable<ProgressInfo> StreamProgress([EnumeratorCancellation] CancellationToken cancellationToken)
    {
        var steps = new[]
        {
            "Ba?lant? kuruluyor...",
            "Veri indiriliyor...",
            "Veri i?leniyor...",
            "Sonuçlar haz?rlan?yor...",
            "Tamamland?!"
        };

        for (int i = 0; i < steps.Length; i++)
        {
            cancellationToken.ThrowIfCancellationRequested();

            yield return new ProgressInfo
            {
                Percentage = (i + 1) * 20,
                Message = steps[i],
                Timestamp = DateTime.Now
            };

            await Task.Delay(1500, cancellationToken);
        }
    }

    // ====================================================================
    // CLIENT-TO-SERVER STREAMING
    // ====================================================================
    
    /// <summary>
    /// Client'tan stream al?r ve i?ler
    /// </summary>
    public async Task UploadStream(IAsyncEnumerable<string> stream)
    {
        var count = 0;
        var messages = new List<string>();

        await foreach (var item in stream)
        {
            count++;
            messages.Add(item);
            
            // Her 5 item'de bir progress bildir
            if (count % 5 == 0)
            {
                await Clients.Caller.SendAsync("UploadProgress", count);
            }
        }

        // Tamamland? bildirimi
        await Clients.Caller.SendAsync("UploadComplete", new
        {
            TotalItems = count,
            Messages = messages
        });
    }

    /// <summary>
    /// Client'tan say? stream'i al?r ve toplar
    /// </summary>
    public async Task<int> SumStream(IAsyncEnumerable<int> numbers)
    {
        var sum = 0;

        await foreach (var number in numbers)
        {
            sum += number;
            
            // Ara toplam bildir
            await Clients.Caller.SendAsync("StreamSum", sum);
        }

        return sum;
    }

    // ====================================================================
    // CHANNEL-BASED STREAMING (Alternatif Yöntem)
    // ====================================================================
    
    /// <summary>
    /// ChannelReader kullanarak streaming
    /// Daha fazla kontrol sa?lar
    /// </summary>
    public System.Threading.Channels.ChannelReader<int> StreamCounterChannel(int count, int delayMs, CancellationToken cancellationToken)
    {
        var channel = System.Threading.Channels.Channel.CreateUnbounded<int>();

        _ = Task.Run(async () =>
        {
            try
            {
                for (int i = 1; i <= count; i++)
                {
                    cancellationToken.ThrowIfCancellationRequested();
                    await channel.Writer.WriteAsync(i, cancellationToken);
                    await Task.Delay(delayMs, cancellationToken);
                }
            }
            catch (OperationCanceledException)
            {
                // Streaming cancelled
            }
            finally
            {
                channel.Writer.Complete();
            }
        }, cancellationToken);

        return channel.Reader;
    }

    // ====================================================================
    // BROADCAST STREAMING - Tüm ?stemcilere Stream
    // ====================================================================
    
    /// <summary>
    /// Broadcast stream - Tüm ba?l? istemcilere stream gönderir
    /// </summary>
    public async Task StartBroadcastStream(int durationSeconds)
    {
        var endTime = DateTime.Now.AddSeconds(durationSeconds);

        while (DateTime.Now < endTime)
        {
            var broadcastData = new BroadcastData
            {
                Message = $"Broadcast at {DateTime.Now:HH:mm:ss}",
                UserCount = ConnectedUserCount(), // Varsay?lan say?
                Timestamp = DateTime.Now
            };

            await Clients.All.SendAsync("ReceiveBroadcast", broadcastData);
            await Task.Delay(2000);
        }
    }

    private int ConnectedUserCount()
    {
        // Gerçek implementasyonda connected user tracking yap?l?r
        return 1;
    }
}

// ====================================================================
// MODEL SINIFLARI
// ====================================================================

/// <summary>
/// Sensor verisi modeli
/// </summary>
public class SensorData
{
    public int Id { get; set; }
    public double Temperature { get; set; }
    public double Humidity { get; set; }
    public DateTime Timestamp { get; set; }
}

/// <summary>
/// Hisse senedi fiyat modeli
/// </summary>
public class StockPrice
{
    public string Symbol { get; set; } = string.Empty;
    public double Price { get; set; }
    public double Change { get; set; }
    public DateTime Timestamp { get; set; }
}

/// <summary>
/// Progress bilgi modeli
/// </summary>
public class ProgressInfo
{
    public int Percentage { get; set; }
    public string Message { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
}

/// <summary>
/// Broadcast veri modeli
/// </summary>
public class BroadcastData
{
    public string Message { get; set; } = string.Empty;
    public int UserCount { get; set; }
    public DateTime Timestamp { get; set; }
}
