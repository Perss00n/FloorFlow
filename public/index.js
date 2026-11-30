const customerList = document.getElementById('customers');
const customerCount = document.getElementById('customer-count');
const message = document.getElementById('message');

async function loadCustomers() {
    try {
        const response = await fetch('/api/customers');

        if (!response.ok) {
            throw new Error('Failed to load customers');
        }

        const customers = await response.json();
        customerCount.textContent = customers.length;
        customerCount.hidden = false;

        if (customers.length === 0) {
            message.textContent = 'No customers found.';
            return;
        }

        for (const customer of customers) {
            const item = document.createElement('li');
            item.className = 'customer-row';

            const avatar = document.createElement('span');
            avatar.className = 'avatar';
            avatar.setAttribute('aria-hidden', 'true');
            avatar.textContent = customer.name.slice(0, 1).toUpperCase();

            const link = document.createElement('a');
            link.className = 'customer-link';
            link.href = `customer.html?id=${encodeURIComponent(customer.id)}`;

            const identity = document.createElement('span');
            identity.className = 'customer-identity';
            const name = document.createElement('span');
            name.textContent = customer.name;
            identity.append(avatar, name);

            const email = document.createElement('span');
            email.className = 'customer-email';
            email.textContent = customer.email;
            const phone = document.createElement('span');
            phone.className = 'customer-phone';
            phone.textContent = customer.phone;

            link.append(identity, email, phone);
            item.append(link);
            customerList.append(item);
        }

        message.hidden = true;
    } catch {
        message.classList.add('is-error');
        message.textContent = 'Could not load customers.';
    }
}

loadCustomers();
