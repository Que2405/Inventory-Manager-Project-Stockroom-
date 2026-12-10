# Stockroom Requirements

## Purpose
Stockroom is a web-based inventory management system. It lets a small business keep a list of products, record stock coming in and going out, see what needs reordering, and review a history of changes.

**Intended users:** a staff member who manages stock in a small shop or storeroom. There are no login accounts or user roles in this version.

**Technology:** HTML, CSS and JavaScript frontend. ASP.NET Core Web API backend in C#. Entity Framework Core with Microsoft SQL Server 2025 Express.

## Functional requirements
Status values: **Done**, **In progress**, **Not started**. Update this column as cards are finished.

| ID | Requirement | Board card | Status |
|---|---|---|---|
| FR-1 | The user can add a product with SKU, name, category, quantity on hand, reorder level, unit cost, unit price and location | #7 | Done |
| FR-2 | The user can edit and delete a product. Deleting a product keeps its history | #7 | Done |
| FR-3 | Each SKU is unique. Saving a duplicate SKU shows a clear error | #7, #5 | Done |
| FR-4 | Products are grouped by category. Category is entered as text and can be used to filter the list | #7 | Done |
| FR-5 | The user can receive stock (stock in) and remove stock (stock out) with an optional note | #3, #8 | Done |
| FR-6 | Stock cannot go below zero. Removing more than is on hand is rejected | #3 | Done |
| FR-7 | Every stock change is saved to an activity history with the time, the amount and the quantity afterward | #2, #3 | Done |
| FR-8 | The Activity page lists changes newest first. The Dashboard shows the 8 most recent | #4, #15 | Done |
| FR-9 | A product is marked "Low stock" when its quantity is at or below its reorder level, and "Out of stock" at zero | #7 | Done |
| FR-10 | The Dashboard shows total products, units on hand, inventory value at cost, the number of products needing reorder, a reorder list and value by category | #7 | Done |
| FR-11 | The user can search products by name, SKU or location, filter by category and status, and sort by column | #7 | Done |
| FR-12 | The user can export the product list to a CSV file | #7 | Done |
| FR-13 | The app rejects invalid input: blank required fields, negative numbers, values over 1,000,000 and text that is too long | #5 | In progress |
| FR-14 | The app shows a clear message when the server cannot be reached or a save fails | #9 | In progress |
| FR-15 | The database includes sample products for demonstration | #10 | Not started |

## Non-functional requirements
| ID | Requirement |
|---|---|
| NFR-1 | **Persistence:** data is saved in SQL Server and survives closing the browser or restarting the app |
| NFR-2 | **Consistency:** a stock change and its history entry are saved together, so they never disagree |
| NFR-3 | **Accuracy:** the Dashboard totals always match the data in the database |
| NFR-4 | **Safety:** text typed by the user is displayed as plain text and cannot change the page |
| NFR-5 | **Usability:** the app works in current versions of Chrome, Edge and Firefox, and stays usable on a narrow window |
| NFR-6 | **Setup:** a new team member can run the project by following the README, using one command to create the database |
| NFR-7 | **Maintainability:** database changes are made only through migrations that are committed to the repository |
| NFR-8 | **Time:** times are stored in UTC and shown in the viewer's local time |

## Constraints and assumptions
- The app runs on a local computer. It is not deployed to a server in this project.
- SQL Server Express runs locally and uses Windows login.
- There is one inventory location and one currency (US dollars).
- Only one person is expected to edit the same product at the same moment. There is no conflict handling.
- There are no user accounts, so any user can change anything.

## Out of scope (this version)
- User logins and permissions
- Multiple warehouses or locations
- Purchase orders and supplier management
- Barcode scanning
- Importing data from files
- Email or phone alerts for low stock

## How requirements are checked
Each functional requirement has matching steps in the test checklist. A requirement counts as **Done** when its card is merged into `main` and its tests pass.
