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
            item.textContent = customer.name;
            customerList.appendChild(item);
        }
    } catch (error) {
        message.textContent = 'Could not load customers.';
    }
}

loadCustomers();