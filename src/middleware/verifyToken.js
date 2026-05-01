const jwt = require('jsonwebtoken');

const getTokenFromCookie = (req) => {
    const cookieHeader = req.headers.cookie;

    if (!cookieHeader) {
        return null;
    }

    const cookies = cookieHeader.split(';').map((cookie) => cookie.trim());
    const tokenCookie = cookies.find((cookie) => cookie.startsWith('token='));

    if (!tokenCookie) {
        return null;
    }

    return tokenCookie.split('=')[1];
};

const verifyToken = (req, res, next) => {
    const token = getTokenFromCookie(req);

    if (!token) {
        return res.status(401).json({ message: 'Please login first' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Invalid or expired token' });
    }
};

module.exports = verifyToken;
