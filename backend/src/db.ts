import sqlite3 from 'sqlite3';
import { Database } from 'sqlite3';
import { initializeDB } from './schema';

const dbPath = './hr_database.sqlite';

export class DBService {
    private db: Database;

    constructor() {
        this.db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error('Error opening database', err);
            } else {
                console.log('Connected to SQLite database');
                this.init();
            }
        });
    }

    private init() {
        this.db.exec(initializeDB, (err) => {
            if (err) console.error('Error initializing tables', err);
        });
    }

    // BUS OPERATIONS
    async getBuses(): Promise<any[]> {
        return new Promise((resolve, reject) => {
            this.db.all('SELECT * FROM buses', (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    async addBus(bus: any): Promise<boolean> {
        return new Promise((resolve, reject) => {
            const query = `
                INSERT INTO buses (id, busNo, gpsId, source, destination, via, departureTime, depot, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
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

            this.db.run(query, params, function (err) {
                if (err) reject(err);
                else resolve(true);
            });
        });
    }

    async deleteBus(id: string): Promise<boolean> {
        return new Promise((resolve, reject) => {
            this.db.run('DELETE FROM buses WHERE id = ?', [id], function (err) {
                if (err) reject(err);
                else resolve(true);
            });
        });
    }
}

export const dbService = new DBService();
