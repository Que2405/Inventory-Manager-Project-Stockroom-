using Inventory_Management_System.Data;
using Inventory_Management_System.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Inventory_Management_System.Controllers;

public record MovementRequest(string Type, int Units, string? Note);

[ApiController]
public class MovementsController(AppDbContext db) : ControllerBase
{
    [HttpPost("api/products/{id}/movements")]
    public async Task<IActionResult> Create(int id, MovementRequest req)

    {
        var type = req.Type.Trim().ToLowerInvariant();
        if (type != "in" && type != "out") return BadRequest("Type must be 'in' or 'out'.");
        if (req.Units < 1) return BadRequest("Units must be at least 1.");
        var note = string.IsNullOrWhiteSpace(req.Note) ? null : req.Note.Trim();
        if (note is { Length: > 80 }) return BadRequest("Note must be 80 characters or fewer.");

        var product = await db.Products.FindAsync(id);
        if (product is null) return NotFound();
        if (type == "out" && req.Units > product.Qty)
            return BadRequest($"Only {product.Qty} on hand.");

        var delta = type == "out" ? -req.Units : req.Units;
        product.Qty += delta;

        var movement = new StockMovement
        {
            ProductId = product.Id,
            Sku = product.Sku,
            Name = product.Name,
            Type = type,
            Delta = delta,
            QtyAfter = product.Qty,
            Note = note
        };
        db.StockMovements.Add(movement);
        await db.SaveChangesAsync();   // saves the new quantity and the history together

        return Ok(new { product, movement });

    }

    [HttpGet("api/movements")]
    public async Task<List<StockMovement>> GetAll() =>
    await db.StockMovements
        .OrderByDescending(m => m.CreatedAt)
        .ThenByDescending(m => m.Id)
        .Take(300)
        .ToListAsync();

}