import { Router, Response } from 'express';
import multer from 'multer';
import pool from '../services/db.service';
import { parseRoadwaysPDF } from '../services/pdf.service';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/upload-pdf', upload.single('file'), async (req: any, res: Response) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    try {
        const entries = await parseRoadwaysPDF(req.file.buffer);
        for (const entry of entries) {
            await pool.query(
                `INSERT INTO bus_schedule (source, destination, via, departure_time, operator, service_type, sr_no) 
                 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [entry.source, entry.destination, entry.via, entry.departure_time, entry.operator, entry.service_type, entry.sr_no]
            );
        }
        res.json({ success: true, message: `Imported ${entries.length} schedules.`, count: entries.length });
    } catch (err) {
        console.error('PDF Processing Error:', err);
        res.status(500).json({ error: 'Failed' });
    }
});

router.delete('/schedule/bulk/clear', async (_req, res: Response) => {
    try {
        await pool.query('DELETE FROM bus_schedule');
        res.json({ success: true, message: 'All schedules cleared' });
    } catch (err) {
        res.status(500).json({ error: 'Failed' });
    }
});

export default router;
