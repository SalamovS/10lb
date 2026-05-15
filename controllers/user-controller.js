import User from '../models/User.js';
import Token from '../models/Token.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import UserDto from '../dtos/user-dto.js';

const generateTokens = (payload) => {
    const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {expiresIn: '30m'});
    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {expiresIn: '30d'});
    return { accessToken, refreshToken };
}

class UserController {
    async registration(req, res) {
        const {email, password, role} = req.body;
        const hashPassword = await bcrypt.hash(password, 3);
        const user = await User.create({email, password: hashPassword, role});
        const userDto = new UserDto(user);
        const tokens = generateTokens({...userDto});
        await Token.create({user: userDto.id, refreshToken: tokens.refreshToken});
        res.cookie('refreshToken', tokens.refreshToken, {maxAge: 30 * 24 * 60 * 60 * 1000, httpOnly: true});
        res.json({...tokens, user: userDto});
    }

    async login(req, res) {
        try {
            const {email, password} = req.body;
            const user = await User.findOne({email});
    
            if (!user) {
                return res.status(404).json({message: "Пользователь с таким email не найден"});
            }
    
            const isPassEquals = await bcrypt.compare(password, user.password);
            if (!isPassEquals) {
                return res.status(400).json({message: "Неверный пароль"});
            }
    
            const userDto = new UserDto(user);
            const tokens = generateTokens({...userDto});
            await Token.findOneAndUpdate({user: userDto.id}, {refreshToken: tokens.refreshToken});
    
            res.cookie('refreshToken', tokens.refreshToken, {maxAge: 30 * 24 * 60 * 60 * 1000, httpOnly: true});
            return res.json({...tokens, user: userDto});
        } catch (e) {
            res.status(500).json({message: "Ошибка при входе"});
        }
    }

    async logout(req, res) {
        const {refreshToken} = req.cookies;
        await Token.deleteOne({refreshToken});
        res.clearCookie('refreshToken');
        res.status(200).json({message: "Вышли"});
    }

    async refresh(req, res) {
        const {refreshToken} = req.cookies;
        const userData = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const tokens = generateTokens({id: userData.id, email: userData.email, role: userData.role});
        res.cookie('refreshToken', tokens.refreshToken, {maxAge: 30 * 24 * 60 * 60 * 1000, httpOnly: true});
        res.json({...tokens, user: userData});
    }

    async getUsers(req, res) {
        if (req.user.role !== 'ADMIN') return res.status(403).json({message: "Нет доступа"});
        const users = await User.find();
        res.json(users);
    }
}
export default new UserController();