import jwt from 'jsonwebtoken';
export default function (req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({message: "Не авторизован"});
        const accessToken = authHeader.split(' ')[1];
        const userData = jwt.verify(accessToken, process.env.JWT_ACCESS_SECRET);
        req.user = userData;
        next();
    } catch (e) { res.status(401).json({message: "Токен невалиден"}); }
};