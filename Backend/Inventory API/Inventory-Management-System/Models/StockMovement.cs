using System.ComponentModel.DataAnnotations;

namespace Inventory_Management_System.Models;

public class StockMovement
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    [Required, MaxLength(20)] public string Sku { get; set; } = "";
    [Required, MaxLength(80)] public string Name { get; set; } = "";
    [Required, MaxLength(10)] public string Type { get; set; } = "";   // "in", "out" or "adjust"
    public int Delta { get; set; }       // +5 when stock comes in, -3 when it goes out
    public int QtyAfter { get; set; }    // quantity on hand after this change
    [MaxLength(80)] public string? Note { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}