import { Router, Response } from 'express';
import { dbService } from '../services/db.service';

const router = Router();

router.get('/', async (req, res: Response) => {
    try {
        const faqs = await dbService.getFaqs();
        res.json(faqs);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch FAQs' });
    }
});

router.post('/', async (req, res: Response) => {
    try {
        const faq = await dbService.addFaq(req.body);
        res.json(faq);
    } catch (err) {
        res.status(500).json({ error: 'Failed to add FAQ' });
    }
});

router.post('/:id/reply', async (req, res: Response) => {
    try {
        await dbService.addReply(parseInt(req.params.id), req.body);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Failed to add reply' });
    }
});

router.delete('/:id', async (req, res: Response) => {
    try {
        await dbService.deleteFaq(parseInt(req.params.id));
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete FAQ' });
    }
});

export default router;
