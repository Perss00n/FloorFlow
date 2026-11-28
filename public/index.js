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

            const details = document.createElement('div');
            const link = document.createElement('a');
            link.className = 'customer-name';
            link.href = `customer.html?id=${encodeURIComponent(customer.id)}`;
            link.textContent = customer.name;

            const hint = document.createElement('p');
            hint.className = 'customer-hint';
            hint.textContent = 'View customer & orders →';
            details.append(link, hint);

            const contact = document.createElement('div');
            contact.className = 'customer-contact';
            const email = document.createElement('p');
            email.textContent = customer.email;
            const phone = document.createElement('p');
            phone.textContent = customer.phone;
            contact.append(email, phone);

            item.append(avatar, details, contact);
            customerList.append(item);
        }

        message.hidden = true;
    } catch {
        message.textContent = 'Could not load customers.';
    }
}

loadCustomers();
