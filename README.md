<div align="center">

<img src="public/favicon.svg" alt="FloorFlow logo" width="64" />

<h1>FloorFlow 2.0</h1>

<p><strong>A workspace for customers, flooring orders and sales questions.</strong></p>

</div>

## What is FloorFlow?

FloorFlow is a web app for a fictional flooring business. Start with a customer,
look up their order history, and open an order to see the materials, labor and
agreed prices. Version 2.0 restores the original FloorFlow design across all
three views and adapts the layout for smaller screens.

### Core features

- **Customer directory** with contact details and links to each customer's order history.
- **Order history** with public order numbers, dates, totals, and Pending, Completed and Cancelled statuses.
- **Order breakdown** with article numbers, quantities, units, unit prices and line totals in SEK excluding VAT.
- **Sales assistant** that answers questions in plain English using the order data. Expand **Show SQL** to inspect the query behind an answer.

## Screenshots

The screenshots use fictional data. The assistant shows an illustrative answer
based on the six completed orders in the demo.

### Customer directory and sales assistant

![Customer directory beside the sales assistant, showing an example answer with its SQL expanded](screenshots/customers.png)

### Customer details

![Emma Carter's contact details and order history, showing a pending order and a completed order](screenshots/customer-details.png)

### Order details

![Order FF-2026-009 showing flooring materials, installation labor and a total of 31,908.00 SEK](screenshots/order-details.png)

## My role

I built the customer and order views, the API and the PostgreSQL data model,
and integrated the sales assistant. The interface uses HTML, CSS and vanilla
JavaScript. Node.js and Express serve the app, and PostgreSQL calculates the
line totals and order totals.

## 📫 Contact

Interested in talking about the project, the code, or a potential collaboration?

- **Email:** [Perss00n@gmail.com](mailto:Perss00n@gmail.com)
- **Website:** [marcuslehm.se](https://marcuslehm.se)
- **GitHub:** [@Perss00n](https://github.com/Perss00n)

<div align="center">

— *Marcus Lehm · 2026* —
