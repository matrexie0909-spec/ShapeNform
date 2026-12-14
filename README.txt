SHAPE & FORM — FIXED FRONTEND DEMO

1. Extract the entire ZIP. Keep the commerce folder and its assets together.
2. Open the commerce folder in VS Code.
3. Install Live Server (if not already installed), then right-click index.html and select Open with Live Server.
   Use the same browser and server address for every page so localStorage is shared.
4. Use Admin in the navigation (admin.html) to manage products, stock, and orders.
5. Open a product, select its quantity and Add to cart. Use the cart/Checkout link.
   Fill in sample delivery information, select a demo payment method, accept terms and place the order.
6. Admin dashboard displays the transaction, deducts stock and can export the sales CSV.
   Open the CSV in Excel, Google Sheets or another spreadsheet application.
   Cancelling a demo order returns its stock.

Existing design, photos, product names and prices are retained. Initial stock of 10 per product
is a sample value (no stock counts were provided). Categories are assigned based on the existing labels.
Shipping is free at ₱1,000 or more, otherwise ₱50; no extra tax is assumed.

This is a static school project: there is no secure admin login, backend, real payment, email,
or delivery processing. No payment credentials or delivery addresses are stored. Cart,
product changes, preferences and demo sales are saved in the browser's localStorage.
The site can display via opening HTML directly, but browser handling of local file storage may
differ between pages; Live Server is strongly recommended.

Main files:
 index.html                    storefront
 product.html                  product details (query string chooses product)
 checkout.html                 cart and demo order workflow
 admin.html                    inventory and sales dashboard
 assets/js/data.js             starter products and storage helper
 assets/js/main.js             site interactions and checkout
 assets/js/admin.js            administration and CSV
 assets/css/base.css           original shared styling
 assets/css/style.css          original theme and additional interaction styles
