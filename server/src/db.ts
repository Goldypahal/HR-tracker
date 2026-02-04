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
}

export const dbService = new DBService();

