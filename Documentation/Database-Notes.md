# Stockroom Database Notes

## Overview
| Item | Value |
|---|---|
| Database system | Microsoft SQL Server 2025 Express |
| Database name | `Stockroom` |
| How it is created | Entity Framework Core migrations (code-first). The C# models are the source of truth |
| Connection string | `appsettings.json` → `ConnectionStrings:Default` |
| Default connection | `Server=localhost\SQLEXPRESS;Database=Stockroom;Trusted_Connection=True;TrustServerCertificate=True` (Windows login, local machine) |
| Backend project | `Backend/Inventory API/Inventory-Management-System` |

The database lives on each person's own computer. Nobody shares data. The migration files in `Migrations/` are what keep everyone's tables the same.

## Tables

### `Products`
One row per product. The current quantity on hand is stored here.

| Column | Type | Null? | Notes |
|---|---|---|---|
| `Id` | int | No | Primary key, starts at 1 and counts up by 1 |
| `Sku` | nvarchar(20) | No | Unique (index `IX_Products_Sku`) |
| `Name` | nvarchar(80) | No | |
| `Cat` | nvarchar(30) | No | Category name, stored as text |
| `Qty` | int | No | Units on hand |
| `Min` | int | No | Reorder level. A product is "Low stock" when `Qty` ≤ `Min`, and "Out of stock" when `Qty` = 0 |
| `Cost` | decimal(18,2) | No | Unit cost |
| `Price` | decimal(18,2) | No | Unit price |
| `Loc` | nvarchar(30) | Yes | Storage location |

### `StockMovements`
One row for each change to a product's quantity. This is the activity history.

| Column | Type | Null? | Notes |
|---|---|---|---|
| `Id` | int | No | Primary key |
| `ProductId` | int | No | The product's `Id` at the time. **Not a foreign key** (see below) |
| `Sku` | nvarchar(20) | No | Copy of the product's SKU at the time |
| `Name` | nvarchar(80) | No | Copy of the product's name at the time |
| `Type` | nvarchar(10) | No | `in`, `out` or `adjust` |
| `Delta` | int | No | Change in quantity. Positive for stock in, negative for stock out |
| `QtyAfter` | int | No | Quantity on hand after the change |
| `Note` | nvarchar(80) | Yes | Optional comment |
| `CreatedAt` | datetime2 | No | Time of the change in **UTC** |

**Movement types**
| Type | When it is created |
|---|---|
| `in` | Receiving stock, or the "Initial stock" row when a product is created with a quantity above 0 |
| `out` | Removing stock |
| `adjust` | The quantity was changed by editing the product ("Edited product") |

## Relationships and design decisions
- **There is no foreign key** between `StockMovements` and `Products`. This is on purpose. Deleting a product must not delete its history, and the SKU and name are copied into each movement so history still makes sense afterward.
- **Categories are text** on each product, not a separate table. The category filter and "Value by category" chart group by this text.
- **Quantity is stored on `Products`** and every change also writes a `StockMovements` row. Both are saved together in one step, so they cannot disagree.
- **Times are saved in UTC.** SQL Server returns them without a time zone marker, so the frontend adds one and converts to the viewer's local time.

## Rules enforced by the API
| Rule | Where |
|---|---|
| SKU is required, 20 characters or fewer, and unique (capitals ignored, spaces at the ends removed) | Product model and controller |
| Name is required (80 characters or fewer) and category is required (30 characters or fewer) | Product model |
| Quantity, reorder level, cost and price must be between 0 and 1,000,000 | Product model (card #5) |
| Removing stock cannot take the quantity below 0 | Stock endpoint |
| Receiving stock cannot take the quantity above 1,000,000 | Stock endpoint (card #5) |
| A note is 80 characters or fewer | Stock endpoint |

## API endpoints that use the database
| Method and address | What it does |
|---|---|
| `GET /api/products` | List all products |
| `POST /api/products` | Create a product (also logs "Initial stock" if quantity is above 0) |
| `PUT /api/products/{id}` | Update a product (logs an `adjust` row if the quantity changed) |
| `DELETE /api/products/{id}` | Delete a product (history is kept) |
| `POST /api/products/{id}/movements` | Receive or remove stock. Body: `{ "type": "in" or "out", "units": number, "note": text }` |
| `GET /api/movements` | The 300 most recent changes, newest first |

## Common tasks
Run all of these from the `Inventory-Management-System` folder with the app **stopped**.

| Task | Command |
|---|---|
| Create or update your database | `dotnet ef database update` |
| Change the tables after editing a model | `dotnet ef migrations add NameOfChange` then `dotnet ef database update` |
| Start over with an empty database | `dotnet ef database drop` then `dotnet ef database update` |
| Install the EF tool (once per computer) | `dotnet tool install --global dotnet-ef --version "10.*"` |

**Team rules for migrations**
- Only one person creates a migration at a time. Tell the team first.
- Commit the migration files together with the model change.
- After pulling a new migration, everyone runs `dotnet ef database update`.
- Never edit or delete a migration that has been merged. Add a new one instead.

## Other notes
- If your SQL Server has a different name than `localhost\SQLEXPRESS`, change the connection string on your computer. Check it with the server name shown when you connect in SSMS.
- An older database called `InventoryManagementDB` (with `Categories`, `Products` and `StockTransactions` tables) may exist on some computers. **The app does not use it.** The app only uses `Stockroom`.
- There are no sample products in the database yet (card #10).
