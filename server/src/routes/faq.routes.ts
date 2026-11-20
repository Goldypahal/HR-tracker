import { Router, Request, Response } from 'express';
import { dbService } from '../services/db.service';
import { authMiddleware, staffMiddleware, adminMiddleware, AuthRequest, logAdminAction } from '../middleware/auth.middleware';

const router = Router();

// Public: Anyone can read FAQs
router.get('/', async (_req: Request, res: Response) => {
  try {
    const faqs = await dbService.getFaqs();
    res.json(faqs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch FAQs' });
  }
});

// Staff / Admin: Create FAQ
router.post('/', authMiddleware, staffMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { question, answer } = req.body;
    if (!question || !answer) {
      res.status(400).json({ error: 'Both question and answer are required' });
      return;
    }

    const faq = await dbService.addFaq(req.body);
    await logAdminAction(req, 'CREATE_FAQ', 'faqs', { question });
    res.status(201).json(faq);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create FAQ' });
  }
});

// Staff / Admin: Add official reply to FAQ
router.post('/:id/reply', authMiddleware, staffMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const faqId = parseInt(idParam, 10);
    const reply = {
      ...req.body,
      author: req.user?.phone,
      role: req.user?.role,
      created_at: new Date().toISOString(),
    };

    await dbService.addReply(faqId, reply);
    await logAdminAction(req, 'REPLY_FAQ', 'faqs', { faqId });
    res.json({ success: true, message: 'Reply posted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add reply' });
  }
});

// Admin: Delete FAQ
router.delete('/:id', authMiddleware, adminMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const faqId = parseInt(idParam, 10);
    await dbService.deleteFaq(faqId);
    await logAdminAction(req, 'DELETE_FAQ', 'faqs', { faqId });
    res.json({ success: true, message: 'FAQ deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete FAQ' });
  }
});

export default router;
