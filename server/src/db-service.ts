import { Pool } from 'pg';
import dotenv from 'dotenv';
import { getGridKey } from './utils';

dotenv.config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgres://admin:password@localhost:5432/hr_db'
});

export class DBService {
    async query(text: string, params?: any[]) {
        return pool.query(text, params);
    }

    // BUS OPERATIONS
    async getBuses(): Promise<any[]> {
        try {
            const res = await pool.query('SELECT * FROM buses');
            return res.rows.map(row => ({
                ...row,
                // Handle potential casing differences from Postgres
                departureTime: row.departureTime || row.departuretime || row.departure_time,
                gpsId: row.gpsId || row.gpsid || row.gps_id,
                busNo: row.busNo || row.busno || row.bus_no
            }));
        } catch (err) {
            console.error('Error fetching buses', err);
            return [];
        }
    }

    async addBus(bus: any): Promise<boolean> {
        const client = await pool.connect();
        try {
            const query = `
                INSERT INTO buses (id, busNo, gpsId, source, destination, via, departureTime, depot, status)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            `;
            const params = [
                bus.id || Date.now().toString(),
                bus.busNo,
                bus.gpsId,
                bus.from, // Mapped from frontend 'from'
                bus.to,   // Mapped from frontend 'to'
                bus.via,
                bus.time,
                bus.depot,
                bus.status || 'Active'
            ];

            await client.query(query, params);
            return true;
        } catch (err) {
            console.error('Error adding bus', err);
            throw err;
        } finally {
            client.release();
        }
    }

    async deleteBus(id: string): Promise<boolean> {
        try {
            await pool.query('DELETE FROM buses WHERE id = $1', [id]);
            return true;
        } catch (err) {
            console.error('Error deleting bus', err);
            throw err;
        }
    }

    // FAQ OPERATIONS
    async getFaqs(): Promise<any[]> {
        const res = await pool.query('SELECT * FROM faqs ORDER BY created_at DESC');
        return res.rows;
    }

    async addFaq(faq: any): Promise<any> {
        const res = await pool.query(
            'INSERT INTO faqs (question, answer, replies) VALUES ($1, $2, $3) RETURNING *',
            [faq.question, faq.answer, JSON.stringify(faq.replies || [])]
        );
        return res.rows[0];
    }

    async addReply(faqId: number, reply: any): Promise<boolean> {
        await pool.query(
            'UPDATE faqs SET replies = replies || $1::jsonb WHERE id = $2',
            [JSON.stringify(reply), faqId]
        );
        return true;
    }

    async deleteFaq(id: number): Promise<boolean> {
        await pool.query('DELETE FROM faqs WHERE id = $1', [id]);
        return true;
    }

    // COMPLAINT OPERATIONS
    async getComplaints(userId?: string): Promise<any[]> {
        let query = 'SELECT * FROM complaints';
        const params = [];
        if (userId) {
            query += ' WHERE user_id = $1';
            params.push(userId);
        }
        query += ' ORDER BY created_at DESC';
        const res = await pool.query(query, params);
        
        // Map database columns back to frontend expected fields
        return res.rows.map(row => ({
            id: row.id,
            user: row.user_id,
            date: new Date(row.created_at).toLocaleDateString(),
            status: row.status || 'Pending',
            busNo: row.bus_no || '',
            subject: row.subject,
            description: row.description,
            ticketNo: row.ticket_no || '',
            media: typeof row.media === 'string' ? JSON.parse(row.media) : (row.media || [])
        }));
    }

    async addComplaint(complaint: any): Promise<any> {
        const res = await pool.query(
            'INSERT INTO complaints (user_id, subject, description, bus_no, ticket_no, media) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [
                complaint.userId || complaint.user_id || 'Anonymous',
                complaint.subject,
                complaint.description,
                complaint.busNo || complaint.bus_no,
                complaint.ticketNo || complaint.ticket_no,
                JSON.stringify(complaint.media || [])
            ]
        );
        return res.rows[0];
    }

    async updateComplaintStatus(id: number, status: string): Promise<boolean> {
        await pool.query('UPDATE complaints SET status = $1 WHERE id = $2', [status, id]);
        return true;
    }

    async deleteComplaint(id: number): Promise<boolean> {
        await pool.query('DELETE FROM complaints WHERE id = $1', [id]);
        return true;
    }
}

export const dbService = new DBService();

