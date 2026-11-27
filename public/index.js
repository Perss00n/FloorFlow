const customerList = document.getElementById('customers');
const message = document.getElementById('message');

async function loadCustomers() {
    try {
        const response = await fetch('/api/customers');

        if (!response.ok) {
            throw new Error('Failed to load customers');
        }

        const customers = await response.json();

        if (customers.length === 0) {
            message.textContent = 'No customers found.';
            return;
        }

        for (const customer of customers) {
            const item = document.createElement('li');
            const link = document.createElement('a');

            link.href = `customer.html?id=${customer.id}`;
            link.textContent = customer.name;

            item.appendChild(link);
            customerList.appendChild(item);
        }
    } catch {
        message.textContent = 'Could not load customers.';
    }
}

loadCustomers();