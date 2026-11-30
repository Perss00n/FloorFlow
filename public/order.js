const backLink = document.getElementById('back-link');
const orderTitle = document.getElementById('order-title');
const orderDate = document.getElementById('order-date');
const orderStatus = document.getElementById('order-status');
const orderItems = document.getElementById('order-items');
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
const quantityFormat = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2
});

async function loadOrder() {
    if (!id?.trim()) {
        message.classList.add('is-error');
        message.textContent = 'Could not load order details.';
        return;
    }

    try {
        const response = await fetch(
            `/api/orders/${encodeURIComponent(id)}`
        );

        if (response.status === 404) {
            message.classList.add('is-error');
            message.textContent = 'Order not found.';
            return;
        }

        if (!response.ok) {
            throw new Error('Failed to load order');
        }

        const order = await response.json();
        const customerUrl = `customer.html?id=${encodeURIComponent(order.customer_id)}`;
        backLink.href = customerUrl;
        backLink.textContent = '← Back to customer';

        const customerBreadcrumb = document.getElementById('customer-breadcrumb');
        customerBreadcrumb.href = customerUrl;
        customerBreadcrumb.textContent = order.customer_name;
        document.getElementById('customer-breadcrumb-item').hidden = false;

        const orderCustomer = document.getElementById('order-customer');
        orderCustomer.href = customerUrl;
        orderCustomer.textContent = order.customer_name;

        document.title = `${order.order_number} | FloorFlow`;
        orderTitle.textContent = order.order_number;
        orderDate.textContent = dateFormat.format(new Date(order.order_date));
        orderStatus.classList.add(`status-${order.status.toLowerCase()}`);
        orderStatus.textContent = order.status;
        document.getElementById('customer-email').textContent = order.email;
        document.getElementById('customer-phone').textContent = order.phone;
        document.getElementById('order-total').textContent = `${moneyFormat.format(order.order_total)} SEK`;
        document.getElementById('item-count').textContent = order.items.length;
        document.getElementById('order-summary').hidden = false;
        document.getElementById('items-header').hidden = false;

        if (order.items.length === 0) {
            message.textContent = 'This order has no items.';
            return;
        }

        for (const item of order.items) {
            const row = orderItems.insertRow();
            row.setAttribute('role', 'row');

            const article = row.insertCell();
            article.setAttribute('role', 'cell');
            article.dataset.label = 'Article';
            const name = document.createElement('span');
            name.className = 'article-name';
            name.textContent = item.article_name;
            const articleNumber = document.createElement('span');
            articleNumber.className = 'article-number';
            articleNumber.textContent = item.article_number;
            article.append(name, articleNumber);

            const quantity = row.insertCell();
            quantity.setAttribute('role', 'cell');
            quantity.dataset.label = 'Quantity';
            quantity.textContent = `${quantityFormat.format(item.quantity)} ${item.unit}`;

            const price = row.insertCell();
            price.setAttribute('role', 'cell');
            price.dataset.label = 'Unit price';
            price.className = 'amount';
            price.textContent = `${moneyFormat.format(item.unit_price)} SEK`;

            const total = row.insertCell();
            total.setAttribute('role', 'cell');
            total.dataset.label = 'Line total';
            total.className = 'amount';
            total.textContent = `${moneyFormat.format(item.line_total)} SEK`;
        }

        document.getElementById('items-table').hidden = false;
        message.hidden = true;
    } catch {
        message.classList.add('is-error');
        message.textContent = 'Could not load order details.';
    }
}

loadOrder();
