import express from 'express';
import pg from 'pg';

const app = express();
const port = process.env.PORT || 3000;

const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL
});

app.use(express.static('public'));

app.get('/api/customers', async (req, res) => {
    const result = await pool.query(
        'SELECT id, name FROM customers ORDER BY name'
    );

    res.json(result.rows);
});

app.get('/api/customers/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
        return res.status(400).json({ error: 'Invalid customer ID' });
    }

    const result = await pool.query(
        'SELECT id, name FROM customers WHERE id = $1',
        [id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Customer not found' });
    }

    res.json(result.rows[0]);
});

app.get('/api/customers/:id/orders', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
        return res.status(400).json({ error: 'Invalid customer ID' });
    }

    const result = await pool.query(
        'SELECT id, order_date::text as order_date FROM orders WHERE customer_id = $1 ORDER BY orders.order_date DESC',
        [id]
    );

    res.json(result.rows);
});

app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});