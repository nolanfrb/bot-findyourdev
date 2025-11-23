const { allowedDomains } = require('../../config.json');

const isAllowedDomain = async (req, res, next) => {
    const ip = req.headers['x-forwarded-for']?.split(',').shift() || req.socket?.remoteAddress || null;

    if (ip && ip.startsWith('::ffff:')) {
        ip = substr[7];
    }

    if (ip && allowedDomains.includes(ip)) {
        return next();
    }

    res.status(403).json({ error: 'Forbidden: IP not allowed' });
};

module.exports = isAllowedDomain;