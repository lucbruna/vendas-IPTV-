const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./database');
const whatsapp = require('./whatsapp');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// ============ DASHBOARD ============
app.get('/api/dashboard', (req, res) => {
    const stats = {};
    db.get('SELECT COUNT(*) as t FROM products WHERE active=1', (e, r) => { stats.products = r?.t||0; });
    db.get('SELECT COUNT(*) as t FROM customers', (e, r) => { stats.customers = r?.t||0; });
    db.get('SELECT COUNT(*) as t FROM orders', (e, r) => { stats.orders = r?.t||0; });
    db.get('SELECT COALESCE(SUM(total_price),0) as t FROM orders WHERE status IN ("payment_confirmed","completed")', (e, r) => { stats.revenue = r?.t||0; });
    db.get('SELECT COUNT(*) as t FROM orders WHERE status="waiting_payment"', (e, r) => { stats.pending = r?.t||0; });
    db.get('SELECT COUNT(*) as t FROM codes WHERE status="available"', (e, r) => { stats.codesAvailable = r?.t||0; });
    db.get('SELECT COUNT(*) as t FROM codes WHERE status="sold"', (e, r) => { stats.codesSold = r?.t||0; });
    db.all('SELECT o.*, p.name as product_name, c.name as customer_name, c.phone as customer_phone FROM orders o LEFT JOIN products p ON o.product_id=p.id LEFT JOIN customers c ON o.customer_id=c.id ORDER BY o.created_at DESC LIMIT 10', (e, rows) => {
        stats.recentOrders = rows||[];
        res.json(stats);
    });
});

// ============ PRODUTOS ============
app.get('/api/products', (req, res) => {
    db.all('SELECT * FROM products ORDER BY created_at DESC', (e, rows) => {
        if (e) return res.status(500).json({error: e.message});
        // Adicionar info de estoque para cada produto
        const products = rows||[];
        let pending = products.length;
        if (pending === 0) return res.json([]);
        products.forEach(p => {
            db.get('SELECT COUNT(*) as available FROM codes WHERE product_id=? AND status="available"', [p.id], (e, r) => {
                p.stock = r?.available||0;
                db.get('SELECT COUNT(*) as sold FROM codes WHERE product_id=? AND status="sold"', [p.id], (e, r) => {
                    p.sold = r?.sold||0;
                    pending--;
                    if (pending === 0) res.json(products);
                });
            });
        });
    });
});

app.post('/api/products', (req, res) => {
    const { name, description, price, category, delivery_type } = req.body;
    db.run('INSERT INTO products (name, description, price, category, delivery_type) VALUES (?,?,?,?,?)',
        [name, description, price, category||'iptv', delivery_type||'automatic'],
        function(e) { if (e) return res.status(500).json({error:e.message}); res.json({id:this.lastID, message:'Produto criado!'}); });
});

app.put('/api/products/:id', (req, res) => {
    const { name, description, price, category, delivery_type, active } = req.body;
    db.run('UPDATE products SET name=?, description=?, price=?, category=?, delivery_type=?, active=? WHERE id=?',
        [name, description, price, category, delivery_type, active, req.params.id],
        function(e) { if (e) return res.status(500).json({error:e.message}); res.json({message:'Atualizado!'}); });
});

app.delete('/api/products/:id', (req, res) => {
    db.run('DELETE FROM products WHERE id=?', [req.params.id], function(e) {
        if (e) return res.status(500).json({error:e.message});
        res.json({message:'Removido!'});
    });
});

// ============ CODIGOS ============
app.get('/api/codes', (req, res) => {
    const productId = req.query.product_id;
    let sql = 'SELECT c.*, p.name as product_name FROM codes c JOIN products p ON c.product_id=p.id';
    const params = [];
    if (productId) { sql += ' WHERE c.product_id=?'; params.push(productId); }
    sql += ' ORDER BY c.created_at DESC';
    db.all(sql, params, (e, rows) => { if (e) return res.status(500).json({error:e.message}); res.json(rows||[]); });
});

app.get('/api/codes/stats', (req, res) => {
    const productId = req.query.product_id;
    let where = productId ? 'WHERE product_id=?' : '';
    const params = productId ? [productId] : [];
    db.get(`SELECT COUNT(*) as total FROM codes ${where}`, params, (e, r) => {
        const total = r?.t||0;
        db.get(`SELECT COUNT(*) as available FROM codes ${where} AND status="available"`.replace('AND', where ? 'AND' : 'WHERE'), params, (e, r) => {
            const available = r?.available||0;
            db.get(`SELECT COUNT(*) as sold FROM codes ${where} AND status="sold"`.replace('AND', where ? 'AND' : 'WHERE'), params, (e, r) => {
                res.json({ total, available, sold: r?.sold||0 });
            });
        });
    });
});

app.post('/api/codes', (req, res) => {
    const { product_id, codes } = req.body;
    if (!codes || !Array.isArray(codes) || codes.length === 0) {
        return res.status(400).json({error:'Envie um array de codigos'});
    }
    const stmt = db.prepare('INSERT OR IGNORE INTO codes (product_id, code) VALUES (?, ?)');
    let inserted = 0;
    codes.forEach(code => {
        stmt.run(product_id, code.trim(), function(e) { if (!e) inserted++; });
    });
    stmt.finalize();
    res.json({message: `${inserted} codigos adicionados!`, inserted});
});

app.post('/api/codes/batch', (req, res) => {
    const { product_id, text } = req.body;
    if (!text) return res.status(400).json({error:'Envie o texto com os codigos'});
    const codes = text.split('\n').map(c => c.trim()).filter(c => c.length > 0);
    const stmt = db.prepare('INSERT OR IGNORE INTO codes (product_id, code) VALUES (?, ?)');
    let inserted = 0;
    codes.forEach(code => { stmt.run(product_id, code, function(e) { if (!e) inserted++; }); });
    stmt.finalize();
    res.json({message: `${inserted} codigos importados!`, inserted, total: codes.length});
});

app.delete('/api/codes/:id', (req, res) => {
    db.run('DELETE FROM codes WHERE id=? AND status="available"', [req.params.id], function(e) {
        if (e) return res.status(500).json({error:e.message});
        res.json({message:'Codigo removido!'});
    });
});

app.delete('/api/codes/product/:productId', (req, res) => {
    db.run('DELETE FROM codes WHERE product_id=? AND status="available"', [req.params.productId], function(e) {
        if (e) return res.status(500).json({error:e.message});
        res.json({message:'Codigos do produto removidos!'});
    });
});

// ============ PEDIDOS ============
app.get('/api/orders', (req, res) => {
    db.all('SELECT o.*, p.name as product_name, c.name as customer_name, c.phone as customer_phone FROM orders o LEFT JOIN products p ON o.product_id=p.id LEFT JOIN customers c ON o.customer_id=c.id ORDER BY o.created_at DESC', (e, rows) => {
        if (e) return res.status(500).json({error:e.message}); res.json(rows||[]);
    });
});

app.put('/api/orders/:id/status', (req, res) => {
    const { status } = req.body;
    db.run('UPDATE orders SET status=? WHERE id=?', [status, req.params.id], function(e) {
        if (e) return res.status(500).json({error:e.message});
        res.json({message:'Status atualizado!'});
    });
});

// ============ CLIENTES ============
app.get('/api/customers', (req, res) => {
    db.all('SELECT * FROM customers ORDER BY created_at DESC', (e, rows) => {
        if (e) return res.status(500).json({error:e.message}); res.json(rows||[]);
    });
});

// ============ CONFIGURACOES ============
app.get('/api/settings', (req, res) => {
    db.all('SELECT * FROM settings', (e, rows) => { if (e) return res.status(500).json({error:e.message}); res.json(rows||[]); });
});

app.put('/api/settings', (req, res) => {
    const settings = req.body;
    const stmt = db.prepare('UPDATE settings SET setting_value=? WHERE setting_key=?');
    Object.entries(settings).forEach(([k, v]) => stmt.run(v, k));
    stmt.finalize();
    res.json({message:'Configuracoes salvas!'});
});

// ============ WHATSAPP ============
app.get('/api/whatsapp/status', (req, res) => res.json(whatsapp.getStatus()));

app.get('/api/messages', (req, res) => {
    db.all('SELECT * FROM messages ORDER BY created_at DESC LIMIT 100', (e, rows) => {
        if (e) return res.status(500).json({error:e.message}); res.json(rows||[]);
    });
});

app.post('/api/messages/send', async (req, res) => {
    const { phone, message } = req.body;
    const ok = await whatsapp.sendMessage(phone, message);
    res.json({success: ok});
});

// ============ INICIAR ============
app.listen(PORT, '0.0.0.0', () => {
    console.log(`\nServidor rodando em http://localhost:${PORT}`);
    console.log('Painel admin: abra no navegador\n');
});

(async () => {
    try {
        console.log('Iniciando WhatsApp...');
        await whatsapp.initialize((event, data) => {
            if (event === 'ready') console.log('WhatsApp pronto!');
            if (event === 'disconnected') console.log('WhatsApp desconectado.');
        });
    } catch (e) {
        console.error('Erro WhatsApp:', e.message);
        console.log('Sistema continua sem WhatsApp. Conecte depois pelo admin.');
    }
})();
