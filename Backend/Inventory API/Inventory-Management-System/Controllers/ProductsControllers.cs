using Inventory_Management_System.Data;
using Inventory_Management_System.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Inventory_Management_System.Controllers;

[ApiController]
[Route("api/products")]
public class ProductsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<List<Product>> GetAll() => await db.Products.ToListAsync();

    [HttpPost]
    public async Task<IActionResult> Create(Product p)
    {
        if (await db.Products.AnyAsync(x => x.Sku == p.Sku)) return Conflict("SKU already exists.");
        p.Id = 0;
        db.Products.Add(p);
        await db.SaveChangesAsync();

        if (p.Qty > 0)
        {
            db.StockMovements.Add(new StockMovement
            {
                ProductId = p.Id,
                Sku = p.Sku,
                Name = p.Name,
                Type = "in",
                Delta = p.Qty,
                QtyAfter = p.Qty,
                Note = "Initial stock"
            });
            await db.SaveChangesAsync();
        }

        return Created($"/api/products/{p.Id}", p);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, Product p)
    {
        var existing = await db.Products.FindAsync(id);
        if (existing is null) return NotFound();
        if (await db.Products.AnyAsync(x => x.Sku == p.Sku && x.Id != id)) return Conflict("SKU already exists.");

        var oldQty = existing.Qty;
        p.Id = id;
        db.Entry(existing).CurrentValues.SetValues(p);

        if (p.Qty != oldQty)
        {
            db.StockMovements.Add(new StockMovement
            {
                ProductId = id,
                Sku = p.Sku,
                Name = p.Name,
                Type = "adjust",
                Delta = p.Qty - oldQty,
                QtyAfter = p.Qty,
                Note = "Edited product"
            });
        }

        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var existing = await db.Products.FindAsync(id);
        if (existing is null) return NotFound();
        db.Products.Remove(existing);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
