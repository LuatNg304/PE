const jwt = require("jsonwebtoken");
const db = require("../models");

const checkUser = async (req, res, next) => {
    const token = req.cookies.token;
    res.locals.user = null;
    req.user = null;

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await db.User.findById(decoded.userId);
            if (user) {
                req.user = user;
                res.locals.user = user;
            } else {
                res.clearCookie("token");
            }
        } catch (error) {
            res.clearCookie("token");
        }
    }
    next();
};

const requireAuth = (req, res, next) => {
    if (!req.user) {
        if (req.originalUrl.startsWith("/api/")) {
            return res.status(401).json({ message: "No token provided or unauthorized", status: 401 });
        }
        return res.redirect("/login");
    }
    next();
};

module.exports = { checkUser, requireAuth };
