import express from 'express';
import pg from 'pg';
import { readFileSync } from 'node:fs';
import { timingSafeEqual } from 'node:crypto';

const requiredEnvironmentVariables = [
    'DATABASE_URL',
    'AI_DATABASE_URL',
    'AZURE_OPENAI_ENDPOINT',
    'AZURE_OPENAI_API_KEY',
    'AZURE_OPENAI_DEPLOYMENT',
    'DEMO_USERNAME',
    'DEMO_PASSWORD'
];

for (const name of requiredEnvironmentVariables) {
    if (!process.env[name]?.trim()) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
}

const app = express();
const port = process.env.PORT || 3000;

const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 5000
});

pool.on('error', (error) => {
    console.error('Unexpected database pool error:', error.message);
});

const schema = readFileSync('schema.sql', 'utf8');

async function askAI(messages) {
    const response = await fetch(
        `${process.env.AZURE_OPENAI_ENDPOINT}/openai/v1/chat/completions`,
        {
            method: 'POST',
            signal: AbortSignal.timeout(30_000),
            headers: {
                'Content-Type': 'application/json',
                'api-key': process.env.AZURE_OPENAI_API_KEY
            },
            body: JSON.stringify({
                model: process.env.AZURE_OPENAI_DEPLOYMENT,
                messages
            })
        }
    );

    if (!response.ok) {
        throw new Error(`Azure OpenAI request failed: ${response.status}`);
    }

    const result = await response.json();
    const content = result.choices?.[0]?.message?.content;

    if (typeof content !== 'string' || !content.trim()) {
        throw new Error('Azure OpenAI returned an empty or invalid response');
    }

    return content;
}

async function generateSQL(question) {
    return await askAI([
        {
            role: 'system',
            content: `You translate English questions into one PostgreSQL SELECT query.
Sales refer to completed orders unless otherwise specified.

Database schema:
${schema}`
        },
        {
            role: 'user',
            content: question
        }
    ]);
}

function validateSQL(sql) {
    if (typeof sql !== 'string' || !/^SELECT\b/i.test(sql.trim())) {
        throw new Error('Only SELECT queries are allowed');
    }
}

async function executeSQL(sql) {
    validateSQL(sql);

    const client = new pg.Client({
        connectionString: process.env.AI_DATABASE_URL,
        connectionTimeoutMillis: 5000
    });

    try {
        await client.connect();

        await client.query('BEGIN READ ONLY');

        const result = await client.query({
            text: sql,
            queryMode: 'extended'
        });

        if (result.rows.length > 100) {
            throw new Error('Too many rows returned');
        }

        if (Buffer.byteLength(JSON.stringify(result.rows), 'utf8') > 50_000) {
            throw new Error('Query result is too large');
        }

        return result.rows;
    } finally {
        await client.end();
    }
}

async function generateAnswer(question, rows) {
    return await askAI([
        {
            role: 'system',
            content: `Answer the user's question using only the provided database result.
Do not invent information.
Use natural language and express monetary amounts in SEK excluding VAT.`
        },
        {
            role: 'user',
            content: `Question: ${question}

Database result:
${JSON.stringify(rows)}`
        }
    ]);
}

const expectedCredentials = Buffer.from(
    `${process.env.DEMO_USERNAME}:${process.env.DEMO_PASSWORD}`,
    'utf8'
);

app.use((req, res, next) => {
    const authorization = req.headers.authorization;

    if (authorization?.startsWith('Basic ')) {
        const credentials = Buffer.from(
            authorization.slice(6),
            'base64'
        );

        if (
            credentials.length === expectedCredentials.length &&
            timingSafeEqual(credentials, expectedCredentials)
        ) {
            return next();
        }
    }

    res.set('WWW-Authenticate', 'Basic realm="FloorFlow Demo", charset="UTF-8"');

    res.status(401).json({ error: 'Authentication required' });
});

app.use(express.static('public'));
app.use(express.json({ limit: '10kb' }));

app.get('/api/customers', async (req, res) => {
    const result = await pool.query(
        'SELECT id, name, email, phone FROM customers ORDER BY name'
    );

    res.json(result.rows);
});

app.get('/api/customers/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
        return res.status(400).json({ error: 'Invalid customer ID' });
    }

    const result = await pool.query(
        'SELECT id, name, email, phone FROM customers WHERE id = $1',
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
        `SELECT
            o.id,
            o.order_number,
            o.order_date::text AS order_date,
            o.status,
            COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS order_total
         FROM orders o
         LEFT JOIN order_items oi ON oi.order_id = o.id
         WHERE o.customer_id = $1
         GROUP BY o.id
         ORDER BY o.order_date DESC`,
        [id]
    );

    res.json(result.rows);
});

app.get('/api/orders/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
        return res.status(400).json({ error: 'Invalid order ID' });
    }

    const orderResult = await pool.query(
        `SELECT
            o.id,
            o.customer_id,
            o.order_number,
            o.order_date::text AS order_date,
            o.status,
            c.name AS customer_name,
            c.email,
            c.phone,
            COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS order_total
         FROM orders o
         JOIN customers c ON c.id = o.customer_id
         LEFT JOIN order_items oi ON oi.order_id = o.id
         WHERE o.id = $1
         GROUP BY o.id, c.id`,
        [id]
    );

    if (orderResult.rows.length === 0) {
        return res.status(404).json({ error: 'Order not found' });
    }

    const itemsResult = await pool.query(
        `SELECT
            a.name AS article_name,
            a.article_number,
            a.unit,
            oi.quantity,
            oi.unit_price,
            oi.quantity * oi.unit_price AS line_total
         FROM order_items oi
         JOIN articles a ON a.id = oi.article_id
         WHERE oi.order_id = $1
         ORDER BY oi.id`,
        [id]
    );

    res.json({
        ...orderResult.rows[0],
        items: itemsResult.rows
    });
});

let assistantBusy = false;
const assistantRequestTimes = [];

app.post('/api/assistant/chat', async (req, res) => {
    const question = req.body?.question;

    if (
        typeof question !== 'string' ||
        question.trim().length === 0 ||
        question.length > 1000
    ) {
        return res.status(400).json({
            error: 'Question must contain between 1 and 1000 characters'
        });
    }

    if (assistantBusy) {
        return res.status(429).json({
            error: 'The assistant is busy. Please try again shortly.'
        });
    }

    const now = Date.now();

    while (
        assistantRequestTimes.length > 0 &&
        now - assistantRequestTimes[0] >= 60_000
    ) {
        assistantRequestTimes.shift();
    }

    if (assistantRequestTimes.length >= 5) {
        return res.status(429).json({
            error: 'Too many questions. Please try again later.'
        });
    }

    assistantRequestTimes.push(now);
    assistantBusy = true;

    try {
        const sql = await generateSQL(question.trim());
        const rows = await executeSQL(sql);
        const answer = await generateAnswer(question.trim(), rows);

        res.json({ answer, sql });
    } finally {
        assistantBusy = false;
    }
});

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Invalid JSON' });
    }

    if (error.type === 'entity.too.large') {
        return res.status(413).json({ error: 'Request body is too large' });
    }

    console.error('Request failed:', error.message);

    res.status(500).json({ error: 'An unexpected error occurred' });
});

app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});