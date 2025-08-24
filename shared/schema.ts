import { z } from "zod";

// Hospital data model
export const hospitalSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string(),
  lat: z.number(),
  lng: z.number(),
  distance: z.string().optional(),
  duration: z.string().optional(),
  status: z.enum(['OPEN', 'BUSY', 'CLOSED']).default('OPEN'),
  placeId: z.string().optional(),
});

export const hospitalSearchRequestSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  radius: z.number().default(10000), // 10km default
});

// Route data model
export const routeRequestSchema = z.object({
  origin: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  destination: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  trafficModel: z.enum(['best_guess', 'pessimistic', 'optimistic']).default('best_guess'),
});

export const routeResponseSchema = z.object({
  distance: z.string(),
  duration: z.string(),
  durationInTraffic: z.string().optional(),
  polyline: z.string(),
  steps: z.array(z.object({
    instruction: z.string(),
    distance: z.string(),
    duration: z.string(),
  })),
  trafficStatus: z.string().optional(),
});

export type Hospital = z.infer<typeof hospitalSchema>;
export type HospitalSearchRequest = z.infer<typeof hospitalSearchRequestSchema>;
export type RouteRequest = z.infer<typeof routeRequestSchema>;
export type RouteResponse = z.infer<typeof routeResponseSchema>;
