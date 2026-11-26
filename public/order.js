const backLink = document.getElementById('back-link');
const orderTitle = document.getElementById('order-title');
const orderDate = document.getElementById('order-date');
const orderItems = document.getElementById('order-items');
const message = document.getElementById('message');

const id = new URLSearchParams(window.location.search).get('id');

async function loadOrder() {
    try {
        const response = await fetch(
            `/api/orders/${encodeURIComponent(id)}`
        );

        if (response.status === 404) {
            message.textContent = 'Order not found.';
            return;
        }

        if (!response.ok) {
            throw new Error('Failed to load order');
        }

        const order = await response.json();

        backLink.href = `customer.html?id=${order.customer_id}`;
        backLink.textContent = 'Back to customer';

        orderTitle.textContent = `Order #${order.id}`;
        orderDate.textContent = `Order date: ${order.order_date}`;

        if (order.items.length === 0) {
            message.textContent = 'This order has no items.';
            return;
        }

        for (const item of order.items) {
            const row = document.createElement('tr');
            const article = document.createElement('td');
            const quantity = document.createElement('td');

            article.textContent = item.article_name;
            quantity.textContent = item.quantity;

            row.appendChild(article);
            row.appendChild(quantity);
            orderItems.appendChild(row);
        }
    } catch {
        message.textContent = 'Could not load order details.';
    }
}

loadOrder();