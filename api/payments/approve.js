const { send, verifyUser, apiKey, getPayment, validPayment, piFetch } = require('../_pi');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'METHOD_NOT_ALLOWED' });
  const user = await verifyUser(req);
  if (!user) return send(res, 401, { error: 'PI_AUTH_INVALID' });
  const paymentId = String(req.body?.paymentId || '');
  if (!/^[A-Za-z0-9_-]{8,128}$/.test(paymentId)) return send(res, 400, { error: 'PAYMENT_ID_INVALID' });
  const found = await getPayment(paymentId);
  if (!found.ok) return send(res, found.status === 503 ? 503 : 502, { error: found.data?.error || 'PI_PAYMENT_LOOKUP_FAILED' });
  const payment = found.data;
  if (!validPayment(payment, paymentId) || payment.user_uid !== user.uid) return send(res, 409, { error: 'PAYMENT_MISMATCH' });
  if (payment.status?.developer_approved) return send(res, 200, { ok: true, alreadyApproved: true });
  const approved = await piFetch(`/payments/${encodeURIComponent(paymentId)}/approve`, {
    method: 'POST', headers: { Authorization: `Key ${apiKey()}` }
  });
  if (!approved.ok) return send(res, 502, { error: 'PI_APPROVAL_FAILED' });
  return send(res, 200, { ok: true });
};
