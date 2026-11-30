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

app.post('/api/operations', async (req, res) => {
    try {
        const { season, type, title, category_id, quantity, unit, unit_price, operation_date } = req.body;

        if(!season || !['expense', 'income'].includes(type) || !title || !category_id || !operation_date) {
            return res.status(400).json({ error: 'Missing or invalid required fields.' });
        }

        const qty = Number(quantity);
        const price = Number(unit_price);

        if(isNaN(qty) || qty <= 0 || isNaN(price) || price < 0){
            return res.status(400).json({error: 'Quantity must be > 0 and unit price >= 0.' });
        }

        const totalAmount = Number((qty * price).toFixed(2));

        const insertSql = `
        INSERT INTO operations
            (season, type, title, category_id, quantity, unit, unit_price, total_amount, operation_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [result] = await pool.query(insertSql, [
            String(season).trim(),
            type,
            title.trim(),
            Number(category_id),
            qty,
            (unit || 'pcs').trim(),
            price,
            totalAmount,
            operation_date
        ]);

        const [createdRows] = await pool.query(
            `SELECT
             o.id, o.season, o.type, o.title, o.category_id, c.name as category_name, o.quantity, o.unit, o.unit_price, o.total_amount,
             DATE_FORMAT(o.operation_date, '5Y-%m-%d') AS operation_date
            FROM operations o
            INNER JOIN categories c ON o.category_id = c.id
            WHERE o.id = ?`,
            [result.insertId]
        );

        res.status(201).json(createdRows[0]);
    } catch(error) {
        console.error('Error creating operation:', error.message);
        res.status(500).json({ error: 'Failed to create operation' });
    }
});


app.delete('/api/operations/:id', async (req, res) => {
    try {
        const operationId = Number(req.params.id);
        if(isNaN(operationId)) {
            return res.status(400).json( {error: 'Invalid operation ID' });
        }

        const [result] = await pool.query('DELETE FROM operations WHERE id = ?', [operationId]);


        if(result.affectedRows === 0){
            return res.status(404).json({ error: 'Operation not found' });
        }

        res.status(200).json({ message: 'Operation deleted succesfully', id: operationId});
    } catch(error) {
        console.error('Error deleting operation:', error.message);
        res.status(500).json({ error: 'Failed to delete operation'});
    }
});



app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
});