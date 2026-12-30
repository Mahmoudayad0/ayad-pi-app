const { send, apiKey, getPayment, validPayment, piFetch } = require('../_pi');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'METHOD_NOT_ALLOWED' });
  const paymentId = String(req.body?.paymentId || '');
  const txid = String(req.body?.txid || '');
  if (!/^[A-Za-z0-9_-]{8,128}$/.test(paymentId) || !/^[A-Za-z0-9_-]{8,256}$/.test(txid)) {
    return send(res, 400, { error: 'PAYMENT_OR_TXID_INVALID' });
  }
  const found = await getPayment(paymentId);
  if (!found.ok) return send(res, found.status === 503 ? 503 : 502, { error: found.data?.error || 'PI_PAYMENT_LOOKUP_FAILED' });
  const payment = found.data;
  if (!validPayment(payment, paymentId)) return send(res, 409, { error: 'PAYMENT_MISMATCH' });
  if (payment.transaction?.txid && payment.transaction.txid !== txid) return send(res, 409, { error: 'TXID_MISMATCH' });
  if (payment.status?.developer_completed) return send(res, 200, { ok: true, alreadyCompleted: true });
  const completed = await piFetch(`/payments/${encodeURIComponent(paymentId)}/complete`, {
    method: 'POST',
    headers: { Authorization: `Key ${apiKey()}` },
    body: JSON.stringify({ txid })
  });
  if (!completed.ok) return send(res, 502, { error: 'PI_COMPLETION_FAILED' });
  return send(res, 200, { ok: true });
};
