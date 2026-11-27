const customerName = document.getElementById('customer-name');
const orderList = document.getElementById('orders');
const message = document.getElementById('message');

const id = new URLSearchParams(window.location.search).get('id');

async function loadCustomer() {
    try {
        const customerResponse = await fetch(
            `/api/customers/${encodeURIComponent(id)}`
        );

        if (customerResponse.status === 404) {
            message.textContent = 'Customer not found.';
            return;
        }

        if (!customerResponse.ok) {
            throw new Error('Failed to load customer');
        }

        const customer = await customerResponse.json();
        customerName.textContent = customer.name;

        const ordersResponse = await fetch(
            `/api/customers/${encodeURIComponent(id)}/orders`
        );

        if (!ordersResponse.ok) {
            throw new Error('Failed to load orders');
        }

        const orders = await ordersResponse.json();

        if (orders.length === 0) {
            message.textContent = 'This customer has no orders.';
            return;
        }

        for (const order of orders) {
            const item = document.createElement('li');
            const link = document.createElement('a');

            link.href = `order.html?id=${order.id}`;
            link.textContent = `Order #${order.id} - ${order.order_date}`;

            item.appendChild(link);
            orderList.appendChild(item);
        }
    } catch {
        message.textContent = 'Could not load customer details.';
    }
}

loadCustomer();