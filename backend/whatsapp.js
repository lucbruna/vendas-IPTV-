const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const db = require('./database');

class WhatsAppService {
    constructor() {
        this.client = null;
        this.isReady = false;
        this.qrCode = null;
        this.qrCallback = null;
    }

    async initialize(qrCallback) {
        this.qrCallback = qrCallback;
        this.client = new Client({
            authStrategy: new LocalAuth({ dataPath: './whatsapp-session' }),
            puppeteer: {
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--no-zygote', '--single-process']
            }
        });

        this.client.on('qr', (qr) => {
            console.log('QR Code gerado. Escaneie com seu WhatsApp.');
            qrcode.generate(qr, { small: true });
            this.qrCode = qr;
            if (this.qrCallback) this.qrCallback('qr', qr);
        });

        this.client.on('ready', () => {
            console.log('WhatsApp conectado!');
            this.isReady = true;
            this.qrCode = null;
            if (this.qrCallback) this.qrCallback('ready', null);
        });

        this.client.on('authenticated', () => console.log('Autenticado!'));
        this.client.on('auth_failure', (msg) => console.error('Falha auth:', msg));
        this.client.on('disconnected', () => { 
            this.isReady = false; 
            if (this.qrCallback) this.qrCallback('disconnected', null);
        });

        this.client.on('message', async (msg) => await this.handleMessage(msg));
        await this.client.initialize();
    }

    async handleMessage(msg) {
        const phone = msg.from;
        const content = msg.body;
        if (phone.includes('@g.us') || phone.includes('status@broadcast')) return;
        console.log(`Recebido de ${phone}: ${content}`);
        this.saveMessage(phone, content, 'received');
        const { processSaleMessage } = require('./sales');
        await processSaleMessage(phone, content);
    }

    async sendMessage(phone, message) {
        if (!this.isReady) return false;
        try {
            const num = phone.replace(/\D/g, '');
            const full = num.startsWith('55') ? num + '@c.us' : '55' + num + '@c.us';
            await this.client.sendMessage(full, message);
            this.saveMessage(phone, message, 'sent');
            return true;
        } catch (e) { console.error('Erro enviar:', e); return false; }
    }

    saveMessage(phone, message, direction) {
        db.run('INSERT INTO messages (phone, direction, message) VALUES (?, ?, ?)', [phone, direction, message]);
    }

    getStatus() { return { isReady: this.isReady, qrCode: this.qrCode }; }
}

// Criar tabela de mensagens se nao existir
db.run(`CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT,
    direction TEXT,
    message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

module.exports = new WhatsAppService();
