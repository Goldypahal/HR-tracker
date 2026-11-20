import { Router, Response } from 'express';
import { dbService } from '../services/db.service';
import { authMiddleware, staffMiddleware, adminMiddleware, AuthRequest, logAdminAction } from '../middleware/auth.middleware';

const router = Router();

// GET Complaints
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const isStaff = req.user?.role !== 'passenger';
    // If passenger, strictly show only their own complaints
    const userId = isStaff ? (req.query.userId as string) : req.user?.phone;
    const complaints = await dbService.getComplaints(userId);
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch complaints' });
  }
});

// POST Complaint (Passengers or Staff)
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { subject, description, busNo, ticketNo, media } = req.body;
    if (!subject || !description) {
      res.status(400).json({ error: 'Subject and description are required' });
      return;
    }

    const complaintData = {
      user_id: req.user?.phone || req.user?.id,
      subject,
      description,
      bus_no: busNo,
      ticket_no: ticketNo,
      media: media || [],
    };

    const complaint = await dbService.addComplaint(complaintData);
    res.status(201).json(complaint);
  } catch (err) {
    res.status(500).json({ error: 'Failed to register complaint' });
  }
});

// PATCH Complaint Status (Staff / Admin only)
router.patch('/:id/status', authMiddleware, staffMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { status, resolutionNotes } = req.body;
    if (!status) {
      res.status(400).json({ error: 'Status is required' });
      return;
    }

    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const complaintId = parseInt(idParam, 10);
    await dbService.updateComplaintStatus(complaintId, status);
    await logAdminAction(req, 'UPDATE_COMPLAINT_STATUS', 'complaints', { complaintId, status, resolutionNotes });

    res.json({ success: true, message: `Complaint status updated to ${status}` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update complaint status' });
  }
});

// DELETE Complaint (Admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const complaintId = parseInt(idParam, 10);
    await dbService.deleteComplaint(complaintId);
    await logAdminAction(req, 'DELETE_COMPLAINT', 'complaints', { complaintId });
    res.json({ success: true, message: 'Complaint deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete complaint' });
  }
});

export default router;
