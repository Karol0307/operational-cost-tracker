import 'dotenv/config';
import express from 'express';
import cors from 'cors'; 
import mysql from 'mysql2/promise';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'cost_tracker_db',
    waitForConnections: true,
    connectionLimit: 10
});

app.get('/api/health', async(req, res) => {
    try {
        await pool.query('SELECT 1');
        res.status(200).json({status:'ok', database: 'connected'});
    } catch(error) {
        res.status(500).json( { status: 'error', message: error.message});
    }
});

app.get('/api/categories', async (req, res) => {
    try {
        const[rows] = await pool.query('SELECT id, name FROM categories ORDER BY id ASC');
        res.status(200).json(rows);
    } catch(error) {
        console.error('Error fetching categorires:', error.message);
        res.status(500).json({ error: 'Failed to fetch categories'});
    }
});

app.get('/api/operations', async (req, res) => {
    try {
        const sql = `
        SELECT
         o.id,
         o.season,
         o.type,
         o.title,
         o.category_id,
         c.name AS category_name,
         o.quantity,
         o.unit,
         o.unit_price,
         o.total_amount,
         DATE_FORMAT(o.operation_date, '%Y-%m-%d') AS operation_date
        FROM operations o
        INNER JOIN categories c ON o.category_id = c.id
        ORDER BY o.operation_date DESC, o.id DESC
        `;
        const [rows] = await pool.query(sql);
        res.status(200).json(rows);
    } catch(error) {
        console.error('Error fetching operations:', error.message);
        res.status(500).json({error: 'Failed to fetch operations'});
    }
});


app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
});