import express from 'express';
import pg from 'pg';

const app = express();
const port = process.env.PORT || 3000;

const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL
});

app.get('/', (req, res) => {
    res.send('FloorFlow 2.0');
});

app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});