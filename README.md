# 📦 Stockroom – Inventory Management System

A web-based inventory management application designed to help businesses efficiently manage products, monitor stock levels, and track inventory activity.

---

## 📋 Project Overview

**Stockroom** provides a centralized platform for managing inventory operations. Users can organize products, monitor availability, track stock movements, and identify low-stock items through an intuitive dashboard.

The goal is to simplify inventory management while providing an organized and reliable system for tracking business inventory.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| **Frontend** | HTML5, CSS3, JavaScript |
| **Backend** | C#, ASP.NET Core Web API (.NET 10) |
| **ORM** | Entity Framework Core 10 (code-first migrations) |
| **Database** | Microsoft SQL Server 2025 Express |
| **Database Management** | SQL Server Management Studio (SSMS) |
| **Development Tools** | Visual Studio, Git, GitHub |

## ✨ Features

- 📊 **Inventory Dashboard** – Total products, units on hand, inventory value, items needing reorder, value by category and recent activity.
- 📦 **Product Management** – Create, view, update, and delete products.
- 🗂️ **Product Categories** – Organize inventory into categories and filter by category.
- 📥 **Stock-In Tracking** – Record incoming inventory.
- 📤 **Stock-Out Tracking** – Record outgoing inventory. Stock cannot go below zero.
- ⚠️ **Low-Stock Alerts** – Products at or below their reorder level appear in the Dashboard's reorder list.
- 🔎 **Search & Filtering** – Search by name, SKU or location, filter by category and status, and sort by any column.
- 📜 **Inventory Activity History** – Every stock change is saved with its time, amount and resulting quantity.
- 📄 **CSV Export** – Download the product list as `inventory.csv`.

---

## 🚀 How to Run the App

These steps are for **Windows** with SQL Server Express installed. The database login uses your Windows account, so no password is needed.

### 1. Install the prerequisites

| Tool | Notes |
|---|---|
| [.NET 10 SDK](https://dotnet.microsoft.com/download) | Check with `dotnet --version` (it should start with 10) |
| [SQL Server Express](https://www.microsoft.com/sql-server/sql-server-downloads) | The default instance name is `SQLEXPRESS` |
| [Git](https://git-scm.com/downloads) | To download the code |
| A web browser | Chrome, Edge or Firefox |
| Visual Studio with the **ASP.NET and web development** workload | Optional. You can run everything from a terminal instead |
| SQL Server Management Studio (SSMS) | Optional. Lets you look inside the database |

### 2. Download the code

```powershell
git clone https://github.com/Que2405/Inventory-Manager-Project-Stockroom-.git
cd Inventory-Manager-Project-Stockroom-
```

### 3. Check the database connection

Open `Backend/Inventory API/Inventory-Management-System/appsettings.json` and look at the connection string:

```json
"ConnectionStrings": {
  "Default": "Server=localhost\\SQLEXPRESS;Database=Stockroom;Trusted_Connection=True;TrustServerCertificate=True"
}
```

If your SQL Server has a different name than `localhost\SQLEXPRESS` (the name shown when you connect in SSMS), change the `Server=` part. Leave the rest alone.

### 4. Create the database

Go to the project folder and install the Entity Framework tool (one time only):

```powershell
cd "Backend/Inventory API/Inventory-Management-System"
dotnet tool install --global dotnet-ef --version "10.*"
```

Then create the `Stockroom` database and its tables:

```powershell
dotnet ef database update
```

It should finish with the word **Done**. This runs the migrations in the `Migrations` folder, which create the `Products` and `StockMovements` tables.

### 5. Start the app

From the same folder:

```powershell
dotnet run --launch-profile https
```

**Or in Visual Studio:** open `Backend/Inventory API/Inventory-Management-System.slnx`, choose the **https** profile next to the green button, and press the green button.

### 6. Open it in your browser

Go to **https://localhost:7297**

The app serves both the website and the API, so there is nothing else to start. If your browser warns about the certificate, run this once, then restart the app:

```powershell
dotnet dev-certs https --trust
```

The database starts **empty**. Click **Add product** to add your first product. To stop the app, press **Ctrl+C** in the terminal (or the red square in Visual Studio).

---

## 🧭 Using the App

| Page | What you can do |
|---|---|
| **Dashboard** | See totals, the reorder list, value by category and the latest activity. Click **Receive** on a low-stock item to add stock |
| **Products** | Add, edit and delete products. Use **Adjust** to receive or remove stock. Search, filter, sort and export to CSV |
| **Activity** | See every stock change, newest first |

**Stock status:** a product is **In stock** when its quantity is above its reorder level, **Low stock** when it is at or below the reorder level, and **Out of stock** at zero.

---

## 📁 Project Structure

```text
Stockroom/
│
├── Frontend/                           # Website: index.html, css/, js/
│
├── Backend/
│   └── Inventory API/
│       ├── Inventory-Management-System.slnx
│       └── Inventory-Management-System/
│           ├── Controllers/            # API endpoints
│           ├── Models/                 # Product and StockMovement
│           ├── Data/                   # Database context
│           ├── Migrations/             # Database tables as code
│           ├── appsettings.json        # Database connection string
│           └── Program.cs              # App startup
│
├── Documentation/                      # Database notes and requirements
│
└── README.md                           # This file
```

## 🔌 API Endpoints

| Method and address | What it does |
|---|---|
| `GET /api/products` | List all products |
| `POST /api/products` | Create a product |
| `PUT /api/products/{id}` | Update a product |
| `DELETE /api/products/{id}` | Delete a product (its history is kept) |
| `POST /api/products/{id}/movements` | Receive or remove stock. Body: `{ "type": "in" or "out", "units": 5, "note": "optional" }` |
| `GET /api/movements` | The 300 most recent stock changes, newest first |

## 🗄️ Database

The database is called `Stockroom` and has two tables:

- **Products** – one row per product, including the quantity on hand.
- **StockMovements** – one row per stock change (the activity history).

See [Documentation/Database-Notes.md](Documentation/Database-Notes.md) for every column, the design decisions and the commands for changing the database.

## 📚 Documentation

- [Requirements](Documentation/Requirements.md) – what the app must do and its status
- [Database Notes](Documentation/Database-Notes.md) – tables, rules and migration commands
- [Testing Checklist](Testing%20Checklist) – steps to check each feature

---

## 🛟 Troubleshooting

| Problem | What to do |
|---|---|
| `dotnet ef` says it can't find a project | You are in the wrong folder. Go to `Backend/Inventory API/Inventory-Management-System` (the folder with the `.csproj` file) |
| `database update` can't connect to the server | Check that SQL Server is running and that the `Server=` name in `appsettings.json` matches the one you see in SSMS |
| The build says a file is "locked by" the app | The app is still running. Stop it first, then try again |
| The page is blank or looks old | Press **Ctrl+F5** to reload without the saved copy |
| The page shows "Cannot reach the server" | The app has stopped. Start it again |
| The lists are empty | The database starts empty. Add products with **Add product** |
| Certificate warning in the browser | Run `dotnet dev-certs https --trust` and restart the app |

---

## ⚙️ Development Status

**Current Phase:** Testing and documentation

- [x] Initial frontend interface
- [x] SQL Server database setup
- [x] Initial ASP.NET Core project setup
- [x] Entity Framework Core configuration
- [x] Product management API endpoints
- [x] Frontend and backend integration
- [x] Inventory transaction functionality
- [x] Dashboard and activity history data integration
- [ ] Testing and debugging

## 👥 Team & Course Information

**Project:** Stockroom – Inventory Management System  
**Course:** CPS 4420 – Software Engineering  
**Institution:** Central State University  
**Project Type:** Academic Group Project

---

*Developed as part of the CPS 4420 Software Engineering course.*
