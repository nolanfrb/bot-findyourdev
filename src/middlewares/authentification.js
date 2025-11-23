const jwt = require('jsonwebtoken');

const authentification = async (req, res, next) => {
    try {
        const authHeader = req.header('Authorization');
        if (!authHeader) {
            return res.status(401).send('Invalid Authorisation header');
        }
        const token = req.header('Authorization').replace('Bearer ', '');
        if (!token) {
            return res.status(401).send('Invalid token playload');
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!decoded) {
            return res.status(401).send('Invalid token');
        }
        if (decoded.exp * 1000 < Date.now()) {
            return res.status(401).send('Token expired');
        }
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).send('Token expired');
        } else if (error.name === 'JsonWebTokenError') {
            return res.status(401).send('Invalid token');
        }
        console.error(`[AUTH ERROR] ${error.message}`);
        res.status(401).send('Unauthorized');
    }
}

module.exports = authentification;