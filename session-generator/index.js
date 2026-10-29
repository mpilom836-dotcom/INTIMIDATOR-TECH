// ============================================================
//  Intimidator MD — Session ID Generator
//  Standalone web tool. Produces an INTIMIDATOR-MD: session
//  string to paste into SESSION_ID.
// ============================================================
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import { bold, smallCaps } from '../lib/fancy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMP_ROOT = path.join(__dirname, 'temp_sessions');
if (!fs.existsSync(TEMP_ROOT)) fs.mkdirSync(TEMP_ROOT, { recursive: true });

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const jobs = new Map();

const RESTART_REQUIRED = 515;
const LOGGED_OUT = 401;
const MAX_RECONNECT_ATTEMPTS = 6;
const MAX_PAIRING_CODE_ATTEMPTS = 3;
const REPO_URL = process.env.GITHUB_REPO_URL || '';

function cleanupJob(job) {
    if (job.timer) { clearTimeout(job.timer); job.timer = null; }
    try { job.sock?.ev?.removeAllListeners(); } catch {}
    try { job.sock?.ws?.close(); } catch {}
    try { job.sock?.end?.(); } catch {}
    try { if (job.dir && fs.existsSync(job.dir)) fs.rmSync(job.dir, { recursive: true, force: true }); } catch {}
}

setInterval(() => {
    const now = Date.now();
    for (const [key, job] of jobs.entries()) {
        if (now - job.createdAt > 10 * 60 * 1000) {
            cleanupJob(job);
            jobs.delete(key);
        }
    }
}, 60 * 1000);

// Ask WhatsApp for a pairing code on THIS socket. Each socket gets its own
// code, and a code from a dead socket is useless — so whenever we reconnect
// before the phone has linked, a fresh code is requested and shown.
async function requestPairingCodeWithRetry(job, sock, phone, attempt = 1) {
    if (job.cancelled || job.status === 'connected' || job.sock !== sock) return;
    if (sock.__codeRequested) return;
    sock.__codeRequested = true;
    try {
        const code = await sock.requestPairingCode(phone);
        if (job.sock !== sock) return; // socket was replaced while waiting
        job.code = String(code).replace(/[^A-Za-z0-9]/g, '').toUpperCase().match(/.{1,4}/g)?.join('-') || code;
        job.codeVersion = (job.codeVersion || 0) + 1;
        job.codeIssuedAt = Date.now();
        job.status = 'code';
    } catch (error) {
        sock.__codeRequested = false;
        if (attempt < MAX_PAIRING_CODE_ATTEMPTS && job.status !== 'connected' && job.sock === sock) {
            job.timer = setTimeout(() => requestPairingCodeWithRetry(job, sock, phone, attempt + 1), 2500);
        } else if (job.sock === sock) {
            job.status = 'error';
            job.error = error.message || 'Failed to request pairing code from WhatsApp.';
        }
    }
}

async function connectSocket(job, phone) {
    if (job.status === 'connected' || job.cancelled) return;

    const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, makeCacheableSignalKeyStore, Browsers } = await import('@whiskeysockets/baileys');

    // Detach the old socket completely before making a new one.
    if (job.sock) {
        try { job.sock.ev.removeAllListeners(); } catch {}
        try { job.sock.ws.close(); } catch {}
    }

    // Load auth state ONCE per job and reuse it across reconnects. Re-reading
    // from disk raced with saveCreds and could make a freshly-linked device
    // look "unregistered" again, which produced wrong/second codes.
    if (!job.auth) job.auth = await useMultiFileAuthState(job.dir);
    const { state, saveCreds } = job.auth;
    const { version } = await fetchLatestBaileysVersion();
    const silentLogger = { level: 'silent', trace(){}, debug(){}, info(){}, warn(){}, error(){}, fatal(){}, child(){ return silentLogger; } };
    const sock = makeWASocket({
        version,
        logger: silentLogger,
        browser: Browsers.ubuntu('Chrome'),
        printQRInTerminal: false,
        connectTimeoutMs: 60000,
        keepAliveIntervalMs: 20000,
        markOnlineOnConnect: false,
        auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, silentLogger) }
    });
    job.sock = sock;
    sock.ev.on('creds.update', saveCreds);

    const askForCode = () => {
        if (!state.creds.registered && job.status !== 'connected') {
            if (job.timer) clearTimeout(job.timer);
            job.timer = setTimeout(() => requestPairingCodeWithRetry(job, sock, phone), 1200);
        }
    };

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;

        // WhatsApp sends a "qr" ref once the handshake is finished — that is
        // the moment it is actually ready to hand out a pairing code.
        if (qr) askForCode();
        // Fallback in case the qr event is missed.
        if (connection === 'connecting' && !state.creds.registered && !sock.__fallbackSet) {
            sock.__fallbackSet = true;
            setTimeout(() => askForCode(), 3500);
        }

        if (connection === 'open') {
            try {
                const credsPath = path.join(job.dir, 'creds.json');
                const credsRaw = fs.readFileSync(credsPath, 'utf8');
                const base64 = Buffer.from(credsRaw, 'utf8').toString('base64');
                job.sessionId = `INTIMIDATOR-MD:${base64}`;
                job.status = 'connected';

                (async () => {
                    try {
                        await sock.sendMessage(sock.user.id, {
                            text: `✅ ${bold('INTIMIDATOR MD')} — ${bold('Linked!')}\n\n` +
                                  `Your session string (copy into your bot's \`SESSION_ID\`):\n\n` +
                                  `${job.sessionId}\n\n` +
                                  (REPO_URL ? `📦 Repo: ${REPO_URL}\n\n` : '') +
                                  `⚠️ ${smallCaps("Keep this private — it's full access to this WhatsApp account.")}`
                        });
                    } catch {}
                })();
            } catch (error) {
                job.status = 'error';
                job.error = `Connected but failed to read session: ${error.message}`;
            }
            setTimeout(() => cleanupJob(job), 5000);
        }

        if (connection === 'close') {
            if (job.status === 'connected' || job.cancelled || job.sock !== sock) return;
            const statusCode = lastDisconnect?.error?.output?.statusCode;

            if (statusCode === LOGGED_OUT) {
                job.status = 'error';
                job.error = 'Linking was cancelled or logged out on the phone. Please try again.';
                cleanupJob(job);
                return;
            }

            // 515 right after entering the code is NORMAL (WhatsApp wants a
            // restart to finish linking) and must not count as a failure.
            if (statusCode !== RESTART_REQUIRED) job.reconnectAttempts = (job.reconnectAttempts || 0) + 1;
            if (job.reconnectAttempts > MAX_RECONNECT_ATTEMPTS) {
                job.status = 'error';
                job.error = 'Could not finish connecting after the code was entered. Please try again.';
                cleanupJob(job);
                return;
            }

            // Still not linked? The old code died with the old socket —
            // hide it until the new socket issues a fresh one.
            if (!state.creds.registered) {
                job.code = null;
                job.status = 'connecting';
            }

            const delayMs = statusCode === RESTART_REQUIRED ? 500 : Math.min(1500 * job.reconnectAttempts, 6000);
            job.timer = setTimeout(() => {
                connectSocket(job, phone).catch((error) => {
                    job.status = 'error';
                    job.error = error.message;
                });
            }, delayMs);
        }
    });
}

function createJob(phone) {
    const sessionKey = randomUUID();
    const dir = path.join(TEMP_ROOT, sessionKey);
    fs.mkdirSync(dir, { recursive: true });
    const job = {
        status: 'connecting',
        code: null,
        codeRequested: false,
        sessionId: null,
        error: null,
        sock: null,
        dir,
        reconnectAttempts: 0,
        cancelled: false,
        timer: null,
        createdAt: Date.now()
    };
    jobs.set(sessionKey, job);
    return { sessionKey, job };
}

app.post('/api/request-code', async (req, res) => {
    // Digits only, no leading zeros / 00 — WhatsApp needs country code first.
    const phone = String(req.body?.phone || '').replace(/[^0-9]/g, '').replace(/^0+/, '');
    if (phone.length < 8 || phone.length > 15) return res.status(400).json({ error: 'Enter a valid number with country code first (e.g. 27691234567) — no +, spaces or leading 0.' });

    const { sessionKey, job } = createJob(phone);
    res.json({ sessionKey });

    try {
        await connectSocket(job, phone);
    } catch (error) {
        job.status = 'error';
        job.error = error.message;
    }
});

app.get('/api/status/:sessionKey', (req, res) => {
    const job = jobs.get(req.params.sessionKey);
    if (!job) return res.status(404).json({ error: 'Session not found or expired' });
    res.json({ status: job.status, code: job.code, codeVersion: job.codeVersion || 0, codeAgeMs: job.codeIssuedAt ? Date.now() - job.codeIssuedAt : null, sessionId: job.sessionId, error: job.error, repoUrl: REPO_URL });
});

const PORT = process.env.PORT || process.env.SESSION_GEN_PORT || 4000;
app.listen(PORT, () => {
    console.log(`🔑 Intimidator MD session generator running on port ${PORT}`);
});
