const PI_API_BASE = 'https://api.minepi.com/v2';
const EXPECTED_AMOUNT = 0.01;
const EXPECTED_MEMO = 'Ayad Shop Pro Pro trial';
const EXPECTED_PLAN = 'ayad-shop-pro-trial';

function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(status).json(body);
}
function bearer(req) {
  const value = req.headers.authorization || '';
  return value.startsWith('Bearer ') ? value.slice(7).trim() : '';
}
async function piFetch(path, options = {}) {
  const response = await fetch(`${PI_API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  return { ok: response.ok, status: response.status, data };
}
async function verifyUser(req) {
  const token = bearer(req);
  if (!token || token.length > 4096) return null;
  const result = await piFetch('/me', { headers: { Authorization: `Bearer ${token}` } });
  if (!result.ok || !result.data?.uid || !result.data?.username) return null;
  return { uid: String(result.data.uid), username: String(result.data.username) };
}
function apiKey() {
  return process.env.PI_NETWORK_API_KEY || '';
}
async function getPayment(paymentId) {
  if (!apiKey()) return { ok: false, status: 503, data: { error: 'PI_API_KEY_NOT_CONFIGURED' } };
  return piFetch(`/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `Key ${apiKey()}` }
  });
}
function validPayment(payment, paymentId) {
  return payment
    && payment.identifier === paymentId
    && Number(payment.amount) === EXPECTED_AMOUNT
    && payment.memo === EXPECTED_MEMO
    && payment.metadata?.plan === EXPECTED_PLAN
    && payment.direction === 'user_to_app'
    && !payment.status?.cancelled;
}
module.exports = { EXPECTED_AMOUNT, EXPECTED_MEMO, EXPECTED_PLAN, send, piFetch, verifyUser, apiKey, getPayment, validPayment };
