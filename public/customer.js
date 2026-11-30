const customerName = document.getElementById('customer-name');
const ordersTable = document.getElementById('orders-table');
const orderRows = document.getElementById('orders');
const orderCount = document.getElementById('order-count');
const message = document.getElementById('message');

const id = new URLSearchParams(window.location.search).get('id');
const dateFormat = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
});
const moneyFormat = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

async function loadCustomer() {
    if (!id) {
        message.classList.add('is-error');
        message.textContent = 'Could not load customer details.';
        return;
    }

    try {
        const customerResponse = await fetch(
            `/api/customers/${encodeURIComponent(id)}`
        );

        if (customerResponse.status === 404) {
            message.classList.add('is-error');
            message.textContent = 'Customer not found.';
            return;
        }

        if (!customerResponse.ok) {
            throw new Error('Failed to load customer');
        }

        const customer = await customerResponse.json();
        customerName.textContent = customer.name;
        document.title = `${customer.name} | FloorFlow`;
        document.getElementById('customer-email').textContent = customer.email;
        document.getElementById('customer-phone').textContent = customer.phone;
        document.getElementById('customer-contact').hidden = false;
        document.getElementById('orders-header').hidden = false;

        const ordersResponse = await fetch(
            `/api/customers/${encodeURIComponent(id)}/orders`
        );

        if (!ordersResponse.ok) {
            throw new Error('Failed to load orders');
        }

        const orders = await ordersResponse.json();
        orderCount.textContent = orders.length;
        orderCount.hidden = false;

        if (orders.length === 0) {
            message.textContent = 'This customer has no orders.';
            return;
        }

        for (const order of orders) {
            const row = orderRows.insertRow();
            row.setAttribute('role', 'row');

            const number = row.insertCell();
            number.setAttribute('role', 'cell');
            number.dataset.label = 'Order number';
            const link = document.createElement('a');
            link.href = `order.html?id=${encodeURIComponent(order.id)}`;
            link.textContent = order.order_number;
            number.append(link);

            const status = row.insertCell();
            status.setAttribute('role', 'cell');
            status.dataset.label = 'Status';
            const badge = document.createElement('span');
            badge.className = `status status-${order.status.toLowerCase()}`;
            badge.textContent = order.status;
            status.append(badge);

            const date = row.insertCell();
            date.setAttribute('role', 'cell');
            date.dataset.label = 'Created';
            date.textContent = dateFormat.format(new Date(order.order_date));

            const total = row.insertCell();
            total.setAttribute('role', 'cell');
            total.dataset.label = 'Order total';
            total.textContent = `${moneyFormat.format(order.order_total)} SEK`;
        }

        ordersTable.hidden = false;
        message.hidden = true;
    } catch {
        message.classList.add('is-error');
        message.textContent = 'Could not load customer details.';
    }
}

loadCustomer();
