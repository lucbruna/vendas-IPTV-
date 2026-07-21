const db = require('./database');
const whatsapp = require('./whatsapp');

const customerStates = new Map();

function genOrderNum() {
    return 'PED-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
}

const q = (sql, p=[]) => new Promise((r, j) => db.all(sql, p, (e, rows) => e ? j(e) : r(rows)));
const q1 = (sql, p=[]) => new Promise((r, j) => db.get(sql, p, (e, row) => e ? j(e) : r(row)));
const qi = (sql, p=[]) => new Promise((r, j) => db.run(sql, p, function(e) { e ? j(e) : r(this); }));

async function getAvailableCode(productId) {
    const row = await q1('SELECT id, code FROM codes WHERE product_id=? AND status="available" LIMIT 1', [productId]);
    return row;
}

async function getStockCount(productId) {
    const row = await q1('SELECT COUNT(*) as total FROM codes WHERE product_id=? AND status="available"', [productId]);
    return row ? row.total : 0;
}

async function getSoldCount(productId) {
    const row = await q1('SELECT COUNT(*) as total FROM codes WHERE product_id=? AND status="sold"', [productId]);
    return row ? row.total : 0;
}

async function getCustomer(phone) {
    let c = await q1('SELECT * FROM customers WHERE phone=?', [phone]);
    if (!c) { const r = await qi('INSERT INTO customers (phone) VALUES (?)', [phone]); c = await q1('SELECT * FROM customers WHERE id=?', [r.lastID]); }
    return c;
}

async function createOrder(custId, prodId, qty, total) {
    const num = genOrderNum();
    const r = await qi('INSERT INTO orders (order_number, customer_id, product_id, quantity, total_price) VALUES (?,?,?,?,?)', [num, custId, prodId, qty, total]);
    return await q1('SELECT * FROM orders WHERE id=?', [r.lastID]);
}

async function processSaleMessage(phone, message) {
    try {
        const customer = await getCustomer(phone);
        let state = customerStates.get(phone) || { step: 'initial' };
        const msg = message.toLowerCase().trim();

        if (msg === 'menu' || msg === 'inicio') state = { step: 'initial' };
        if (msg === 'ajuda' || msg === 'help') { await sendHelp(phone); return; }

        switch (state.step) {
            case 'initial': await stepInitial(phone, state); break;
            case 'showing_products': await stepProducts(phone, msg, state); break;
            case 'selecting': await stepSelecting(phone, msg, state); break;
            case 'quantity': await stepQuantity(phone, msg, state); break;
            case 'confirm': await stepConfirm(phone, msg, state, customer); break;
            case 'customer_name': await stepName(phone, msg, state); break;
            case 'customer_email': await stepEmail(phone, msg, state, customer); break;
            case 'payment': await stepPayment(phone, msg, state); break;
            case 'waiting_payment': await stepWaitingPayment(phone, msg, state); break;
            default: await stepInitial(phone, state);
        }
        customerStates.set(phone, state);
    } catch (e) { console.error(e); await whatsapp.sendMessage(phone, 'Erro. Digite "menu" para recomecar.'); }
}

async function stepInitial(phone, state) {
    await whatsapp.sendMessage(phone, `Bem-vindo(a)! Sou assistente virtual.\n\n1 - Ver produtos\n2 - Meus pedidos\n3 - Ajuda\n\nDigite o numero da opcao.`);
    state.step = 'showing_products';
}

async function stepProducts(phone, msg, state) {
    if (msg === '1') {
        const prods = await q('SELECT * FROM products WHERE active=1');
        if (!prods.length) { await whatsapp.sendMessage(phone, 'Nenhum produto disponivel.'); return; }
        let txt = '📦 *PRODUTOS:*\n\n';
        for (const p of prods) {
            const stock = await getStockCount(p.id);
            const sold = await getSoldCount(p.id);
            txt += `━━━━━━━━━━━━━━━━\n`;
            txt += `📋 *${p.name}*\n`;
            txt += `💰 R$ ${p.price.toFixed(2)}\n`;
            if (p.description) txt += `📝 ${p.description}\n`;
            txt += `📦 Estoque: ${stock} | Vendidos: ${sold}\n`;
            txt += `⚡ Entrega: ${p.delivery_type === 'automatic' ? 'Automatica' : 'Manual'}\n`;
        }
        txt += '\n━━━━━━━━━━━━━━━━\n👉 Digite o ID do produto para selecionar';
        await whatsapp.sendMessage(phone, txt);
        state.step = 'selecting';
        state.products = prods;
    } else if (msg === '2') {
        await showOrders(phone, state);
    } else if (msg === '3') {
        await sendHelp(phone);
    } else {
        const prods = await q('SELECT * FROM products WHERE active=1');
        const p = prods.find(x => x.id === parseInt(msg));
        if (p) {
            state.selectedProduct = p;
            state.step = 'quantity';
            const stock = await getStockCount(p.id);
            await whatsapp.sendMessage(phone, `📋 *${p.name}*\n💰 R$ ${p.price.toFixed(2)}\n📦 Estoque: ${stock}\n\n👉 Quantidade desejada?`);
        } else {
            await whatsapp.sendMessage(phone, 'Opcao invalida. Digite 1 para ver produtos.');
        }
    }
}

async function stepSelecting(phone, msg, state) {
    const p = state.products.find(x => x.id === parseInt(msg));
    if (p) {
        const stock = await getStockCount(p.id);
        if (stock === 0) { await whatsapp.sendMessage(phone, 'Produto sem estoque! Escolha outro.'); return; }
        state.selectedProduct = p;
        state.step = 'quantity';
        await whatsapp.sendMessage(phone, `📋 *${p.name}*\n💰 R$ ${p.price.toFixed(2)}\n📦 Estoque: ${stock}\n\n👉 Quantidade?`);
    } else {
        await whatsapp.sendMessage(phone, 'ID invalido. Digite o numero do produto.');
    }
}

async function stepQuantity(phone, msg, state) {
    if (isNaN(msg) || parseInt(msg) < 1) { await whatsapp.sendMessage(phone, 'Digite um numero valido.'); return; }
    const qty = parseInt(msg);
    const stock = await getStockCount(state.selectedProduct.id);
    if (qty > stock) { await whatsapp.sendMessage(phone, `Estoque insuficiente. Disponivel: ${stock}`); return; }
    state.quantity = qty;
    state.total = state.selectedProduct.price * qty;
    state.step = 'confirm';
    await whatsapp.sendMessage(phone, `📋 *RESUMO:*\n\nProduto: ${state.selectedProduct.name}\nPreco: R$ ${state.selectedProduct.price.toFixed(2)}\nQtd: ${qty}\nTotal: R$ ${state.total.toFixed(2)}\n\n1 - Confirmar\n2 - Cancelar\n3 - Alterar qtd`);
}

async function stepConfirm(phone, msg, state, customer) {
    if (msg === '1') {
        state.step = 'customer_name';
        await whatsapp.sendMessage(phone, '👤 Qual seu nome completo?');
    } else if (msg === '2') {
        customerStates.delete(phone);
        await whatsapp.sendMessage(phone, 'Pedido cancelado. Digite "menu" para recomecar.');
    } else if (msg === '3') {
        state.step = 'quantity';
        await whatsapp.sendMessage(phone, '👉 Nova quantidade?');
    }
}

async function stepName(phone, msg, state) {
    state.customerName = msg;
    state.step = 'customer_email';
    await whatsapp.sendMessage(phone, `Obrigado, ${msg}! Qual seu email? (ou digite "pular")`);
}

async function stepEmail(phone, msg, state, customer) {
    if (msg !== 'pular') state.customerEmail = msg;
    await qi('UPDATE customers SET name=?, email=? WHERE id=?', [state.customerName, state.customerEmail || '', customer.id]);
    state.step = 'payment';
    await whatsapp.sendMessage(phone, `💳 *FORMA DE PAGAMENTO:*\n\n1 - PIX (instantaneo)\n2 - Boleto (3 dias)\n3 - Cartao (ate 6x)\n\nTotal: R$ ${state.total.toFixed(2)}\n\nEscolha 1, 2 ou 3`);
}

async function stepPayment(phone, msg, state) {
    const methods = { '1': 'PIX', '2': 'BOLETO', '3': 'CARTAO' };
    const method = methods[msg];
    if (!method) { await whatsapp.sendMessage(phone, 'Opcao invalida. Digite 1, 2 ou 3.'); return; }
    state.paymentMethod = method;
    const order = await createOrder(state.customerId || 0, state.selectedProduct.id, state.quantity, state.total);
    state.orderId = order.id;
    state.orderNumber = order.order_number;

    if (method === 'PIX') {
        const pixKey = (await q1('SELECT setting_value FROM settings WHERE setting_key="pix_key"')).setting_value;
        const pixQr = (await q1('SELECT setting_value FROM settings WHERE setting_key="pix_qr"')).setting_value;
        let txt = `💳 *PIX*\n\nChave: ${pixKey || 'Configure no admin'}\nValor: R$ ${state.total.toFixed(2)}\nPedido: ${state.orderNumber}\n\n1. Abra seu banco\n2. Pague com PIX\n3. Envie o comprovante aqui\n\nOu digite "ja paguei"`;
        await whatsapp.sendMessage(phone, txt);
    } else if (method === 'BOLETO') {
        await whatsapp.sendMessage(phone, `📋 *BOLETO*\n\nValor: R$ ${state.total.toFixed(2)}\nPedido: ${state.orderNumber}\n\nBoleto sera enviado em breve. Prazo: 3 dias uteis.`);
    } else {
        await whatsapp.sendMessage(phone, `💳 *CARTAO*\n\nValor: R$ ${state.total.toFixed(2)}\nPedido: ${state.orderNumber}\n\n1x R$ ${state.total.toFixed(2)}\n2x R$ ${(state.total/2).toFixed(2)}\n3x R$ ${(state.total/3).toFixed(2)}\n\nLink sera enviado em breve.`);
    }
    state.step = 'waiting_payment';
    await qi('UPDATE orders SET status="waiting_payment", payment_method=? WHERE id=?', [method, state.orderId]);
}

async function stepWaitingPayment(phone, msg, state) {
    if (msg.includes('paguei') || msg.includes('pago') || msg.includes('confirm')) {
        const order = await q1('SELECT * FROM orders WHERE id=?', [state.orderId]);
        const product = await q1('SELECT * FROM products WHERE id=?', [order.product_id]);

        if (product.delivery_type === 'automatic') {
            // Entrega automatica - buscar codigo disponivel
            const code = await getAvailableCode(product.id);
            if (code) {
                await qi('UPDATE codes SET status="sold", order_id=?, sold_at=CURRENT_TIMESTAMP WHERE id=?', [state.orderId, code.id]);
                await qi('UPDATE orders SET status="completed", delivery_code=? WHERE id=?', [code.code, state.orderId]);
                
                let txt = `🎉 *PAGAMENTO APROVADO!*\n\n📦 *${product.name}*\n\n🔑 *SEU CODIGO:*\n\`${code.code}\`\n\n📖 Como usar:\n1. Baixe o app IPTV\n2. Abra e digite o codigo\n3. Aproveite!\n\nPedido: ${state.orderNumber}`;
                await whatsapp.sendMessage(phone, txt);
            } else {
                await qi('UPDATE orders SET status="payment_confirmed" WHERE id=?', [state.orderId]);
                await whatsapp.sendMessage(phone, `✅ Pagamento confirmado! Estoque vazio, aguarde reposicao. Pedido: ${state.orderNumber}`);
            }
        } else {
            await qi('UPDATE orders SET status="payment_confirmed" WHERE id=?', [state.orderId]);
            await whatsapp.sendMessage(phone, `✅ Pagamento confirmado! Envio manual em breve. Pedido: ${state.orderNumber}`);
        }

        // Notificar admin
        const adminPhone = (await q1('SELECT setting_value FROM settings WHERE setting_key="admin_phone"')).setting_value;
        if (adminPhone) {
            await whatsapp.sendMessage(adminPhone, `🔔 NOVO PEDIDO!\n\nProduto: ${product.name}\nQtd: ${state.quantity}\nTotal: R$ ${state.total.toFixed(2)}\nPagamento: ${state.paymentMethod}\nPedido: ${state.orderNumber}\nCliente: ${state.customerName||'N/A'}`);
        }
        customerStates.delete(phone);
    } else if (msg.includes('cancelar')) {
        await qi('UPDATE orders SET status="cancelled" WHERE id=?', [state.orderId]);
        customerStates.delete(phone);
        await whatsapp.sendMessage(phone, '❌ Pedido cancelado.');
    } else if (msg.includes('status')) {
        const o = await q1('SELECT * FROM orders WHERE id=?', [state.orderId]);
        await whatsapp.sendMessage(phone, `📋 Pedido: ${o.order_number}\nStatus: ${o.status}\nValor: R$ ${o.total_price.toFixed(2)}`);
    } else {
        await whatsapp.sendMessage(phone, 'Digite "ja paguei" para confirmar ou "cancelar" para cancelar.');
    }
}

async function showOrders(phone, state) {
    const customer = await getCustomer(phone);
    const orders = await q('SELECT o.*, p.name as product_name FROM orders o JOIN products p ON o.product_id=p.id WHERE o.customer_id=? ORDER BY o.created_at DESC LIMIT 5', [customer.id]);
    if (!orders.length) { await whatsapp.sendMessage(phone, 'Voce ainda nao fez pedidos.\n\nDigite 1 para ver produtos.'); return; }
    let txt = '📋 *SEUS PEDIDOS:*\n\n';
    orders.forEach(o => { txt += `━━━━━━━━━━━━━━━━\n${o.product_name}\nNº: ${o.order_number}\nR$ ${o.total_price.toFixed(2)}\nStatus: ${o.status}\n`; });
    txt += '\nDigite 1 para novo pedido.';
    await whatsapp.sendMessage(phone, txt);
}

async function sendHelp(phone) {
    await whatsapp.sendMessage(phone, `❓ *AJUDA:*\n\n"menu" - Inicio\n"produtos" - Ver produtos\n"pedidos" - Seus pedidos\n"ajuda" - Esta ajuda\n\nSuporte: digite "atendente"`);
}

module.exports = { processSaleMessage, customerStates };
