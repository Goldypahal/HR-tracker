import { z } from 'zod';

export const GpsUpdateSchema = z.object({
    id: z.string().optional(),
    busId: z.string().optional(),
    busNo: z.string().optional(),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    speed: z.number().optional().default(0),
    heading: z.number().optional().default(0),
    time: z.string().datetime(),
    gridKey: z.string().optional()
});

export type GpsUpdate = z.infer<typeof GpsUpdateSchema>;
