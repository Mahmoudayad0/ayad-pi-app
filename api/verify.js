const { send, verifyUser } = require('./_pi');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'METHOD_NOT_ALLOWED' });
  const user = await verifyUser(req);
  if (!user) return send(res, 401, { error: 'PI_AUTH_INVALID' });
  return send(res, 200, { ok: true, uid: user.uid, username: user.username });
};
