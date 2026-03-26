import { Router, Response } from 'express';
import { dbService } from '../services/db.service';

const router = Router();

router.get('/', async (req, res: Response) => {
    try {
        const { userId } = req.query;
        const complaints = await dbService.getComplaints(userId as string);
        res.json(complaints);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch complaints' });
    }
});

router.post('/', async (req, res: Response) => {
    try {
        const complaint = await dbService.addComplaint(req.body);
        res.json(complaint);
    } catch (err) {
        res.status(500).json({ error: 'Failed to register complaint' });
    }
});

router.patch('/:id/status', async (req, res: Response) => {
    try {
        await dbService.updateComplaintStatus(parseInt(req.params.id), req.body.status);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update status' });
    }
});

export default router;
