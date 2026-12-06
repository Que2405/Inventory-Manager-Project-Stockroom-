using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace Inventory_Management_System.Models;

[Index(nameof(Sku), IsUnique = true)]
public class Product
{
    public int Id { get; set; }
    [Required, MaxLength(20)] public string Sku { get; set; } = "";
    [Required, MaxLength(80)] public string Name { get; set; } = "";
    [Required, MaxLength(30)] public string Cat { get; set; } = "";
    [Range(0, int.MaxValue)] public int Qty { get; set; }
    [Range(0, int.MaxValue)] public int Min { get; set; }
    [Precision(18, 2)] public decimal Cost { get; set; }
    [Precision(18, 2)] public decimal Price { get; set; }
    [MaxLength(30)] public string? Loc { get; set; }
}