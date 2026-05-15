import Task from '../models/Task.js';

class TaskController {
    async create(req, res) {
        const {title, description} = req.body;
        const task = await Task.create({user: req.user.id, title, description});
        res.json(task);
    }

    async getTasks(req, res) {
        let { page = 1, limit = 10, completed, search = '' } = req.query;
        const query = { user: req.user.id };
        
        if (completed !== undefined) query.completed = completed === 'true';
        if (search) query.title = { $regex: search, $options: 'i' };

        
        if (req.user.role === 'ADMIN') delete query.user;

        const tasks = await Task.find(query)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });
        res.json(tasks);
    }

    async update(req, res) {
        const { id } = req.params;
        const task = await Task.findOneAndUpdate({_id: id, user: req.user.id}, req.body, {new: true});
        if (!task) return res.status(404).json({message: "Задача не найдена"});
        res.json(task);
    }

    async delete(req, res) {
        await Task.deleteOne({_id: req.params.id, user: req.user.id});
        res.json({message: "Удалено"});
    }
}
export default new TaskController();