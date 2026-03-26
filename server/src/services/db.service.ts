import { Pool, PoolClient } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://admin:password@localhost:5432/hr_db',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err: Error) => {
  console.error('[DB] Unexpected pool error:', err.message);
});

export const query = async <T = Record<string, any>>(
  text: string,
  params?: any[]
): Promise<T[]> => {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  if (duration > 1000) {
    console.warn(`[DB] Slow query (${duration}ms): ${text.slice(0, 80)}`);
  }
  return res.rows as T[];
};

export const getClient = (): Promise<PoolClient> => pool.connect();

export const syncSchema = async (): Promise<void> => {
  const { initializeDB } = await import('./db-schema');
  await pool.query(initializeDB);
  console.log('[DB] Schema synced');
};

export const healthCheck = async (): Promise<boolean> => {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch {
    return false;
  }
};

// --- FEATURE-SPECIFIC QUERIES (Ported from recovered root db-service) ---

export const dbService = {
    async getBuses(): Promise<any[]> {
        try {
            const res = await pool.query('SELECT * FROM buses');
            return res.rows.map(row => ({
                ...row,
                departureTime: row.departureTime || row.departuretime || row.departure_time,
                gpsId: row.gpsId || row.gpsid || row.gps_id,
                busNo: row.busNo || row.busno || row.bus_no,
                type: row.service_type || row.servicetype || row.service_type || 'Ordinary'
            }));
        } catch (err) {
            console.error('Error fetching buses', err);
            return [];
        }
    },

    async addBus(bus: any): Promise<boolean> {
        const client = await pool.connect();
        try {
            const queryText = `
                INSERT INTO buses (id, busNo, gpsId, source, destination, via, departureTime, depot, status)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            `;
            const params = [
                bus.id || Date.now().toString(),
                bus.busNo,
                bus.gpsId,
                bus.from,
                bus.to,
                bus.via,
                bus.time,
                bus.depot,
                bus.status || 'Active'
            ];
            await client.query(queryText, params);
            return true;
        } catch (err) {
            console.error('Error adding bus', err);
            throw err;
        } finally {
            client.release();
        }
    },

    async deleteBus(id: string): Promise<boolean> {
        await pool.query('DELETE FROM buses WHERE id = $1', [id]);
        return true;
    },

    async getFaqs(): Promise<any[]> {
        const res = await pool.query('SELECT * FROM faqs ORDER BY created_at DESC');
        return res.rows;
    },

    async addFaq(faq: any): Promise<any> {
        const res = await pool.query(
            'INSERT INTO faqs (question, answer, replies) VALUES ($1, $2, $3) RETURNING *',
            [faq.question, faq.answer, JSON.stringify(faq.replies || [])]
        );
        return res.rows[0];
    },

    async addReply(faqId: number, reply: any): Promise<boolean> {
        await pool.query(
            'UPDATE faqs SET replies = replies || $1::jsonb WHERE id = $2',
            [JSON.stringify(reply), faqId]
        );
        return true;
    },

    async deleteFaq(id: number): Promise<boolean> {
        await pool.query('DELETE FROM faqs WHERE id = $1', [id]);
        return true;
    },

    async getComplaints(userId?: string): Promise<any[]> {
        let queryText = 'SELECT * FROM complaints';
        const params = [];
        if (userId) {
            queryText += ' WHERE user_id = $1';
            params.push(userId);
        }
        queryText += ' ORDER BY created_at DESC';
        const res = await pool.query(queryText, params);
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
    },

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
    },

    async updateComplaintStatus(id: number, status: string): Promise<boolean> {
        await pool.query('UPDATE complaints SET status = $1 WHERE id = $2', [status, id]);
        return true;
    },

    async deleteComplaint(id: number): Promise<boolean> {
        await pool.query('DELETE FROM complaints WHERE id = $1', [id]);
        return true;
    }
};

export default pool;
