import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  hospitalSearchRequestSchema, 
  routeRequestSchema, 
  type Hospital, 
  type RouteResponse 
} from "@shared/schema";
import { Client } from "@googlemaps/google-maps-services-js";

const client = new Client({});
const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || "";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get nearby hospitals
  app.post("/api/hospitals", async (req, res) => {
    try {
      const { lat, lng, radius } = hospitalSearchRequestSchema.parse(req.body);
      
      if (!GOOGLE_MAPS_API_KEY) {
        return res.status(500).json({ 
          message: "Google Maps API key not configured. Please set GOOGLE_MAPS_API_KEY environment variable." 
        });
      }

      // Check cache first
      const cacheKey = `${lat},${lng},${radius}`;
      const cached = await storage.getCachedHospitals(cacheKey);
      if (cached) {
        return res.json(cached);
      }

      // Search for nearby hospitals using Google Places API
      const response = await client.placesNearby({
        params: {
          location: { lat, lng },
          radius,
          type: "hospital",
          key: GOOGLE_MAPS_API_KEY,
        },
      });

      if (response.data.status !== "OK" && response.data.status !== "ZERO_RESULTS") {
        return res.status(500).json({ 
          message: `Google Places API error: ${response.data.status}` 
        });
      }

      const hospitals: Hospital[] = response.data.results.map((place, index) => ({
        id: place.place_id || `hospital-${index}`,
        name: place.name || "Unknown Hospital",
        address: place.vicinity || place.formatted_address || "Address not available",
        lat: place.geometry?.location?.lat || 0,
        lng: place.geometry?.location?.lng || 0,
        status: place.business_status === "OPERATIONAL" ? "OPEN" as const : "BUSY" as const,
        placeId: place.place_id,
      }));

      // Calculate distances using Google Distance Matrix API
      if (hospitals.length > 0) {
        const origins = [{ lat, lng }];
        const destinations = hospitals.map(h => ({ lat: h.lat, lng: h.lng }));

        try {
          const distanceResponse = await client.distancematrix({
            params: {
              origins,
              destinations,
              mode: "driving" as any,
              units: "metric" as any,
              departure_time: "now" as any,
              traffic_model: "best_guess" as any,
              key: GOOGLE_MAPS_API_KEY,
            },
          });

          if (distanceResponse.data.status === "OK" && distanceResponse.data.rows[0]) {
            const elements = distanceResponse.data.rows[0].elements;
            hospitals.forEach((hospital, index) => {
              const element = elements[index];
              if (element && element.status === "OK") {
                hospital.distance = element.distance?.text || "Unknown";
                hospital.duration = element.duration_in_traffic?.text || element.duration?.text || "Unknown";
              }
            });
          }
        } catch (error) {
          console.warn("Distance Matrix API error:", error);
          // Continue without distance/duration data
        }
      }

      // Sort by distance (parse km values)
      hospitals.sort((a, b) => {
        const aKm = parseFloat(a.distance?.replace(/[^\d.]/g, '') || '999');
        const bKm = parseFloat(b.distance?.replace(/[^\d.]/g, '') || '999');
        return aKm - bKm;
      });

      // Cache results
      await storage.setCachedHospitals(cacheKey, hospitals);

      res.json(hospitals);
    } catch (error) {
      console.error("Error finding hospitals:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to find nearby hospitals" 
      });
    }
  });

  // Calculate route between two points
  app.post("/api/route", async (req, res) => {
    try {
      const { origin, destination, trafficModel } = routeRequestSchema.parse(req.body);

      if (!GOOGLE_MAPS_API_KEY) {
        return res.status(500).json({ 
          message: "Google Maps API key not configured. Please set GOOGLE_MAPS_API_KEY environment variable." 
        });
      }

      // Get route using Google Directions API
      const response = await client.directions({
        params: {
          origin,
          destination,
          mode: "driving" as any,
          departure_time: "now" as any,
          traffic_model: trafficModel as any,
          key: GOOGLE_MAPS_API_KEY,
        },
      });

      if (response.data.status !== "OK") {
        return res.status(500).json({ 
          message: `Google Directions API error: ${response.data.status}` 
        });
      }

      const route = response.data.routes[0];
      if (!route) {
        return res.status(404).json({ 
          message: "No route found between the specified locations" 
        });
      }

      const leg = route.legs[0];
      const routeResponse: RouteResponse = {
        distance: leg.distance?.text || "Unknown",
        duration: leg.duration?.text || "Unknown",
        durationInTraffic: leg.duration_in_traffic?.text,
        polyline: route.overview_polyline?.points || "",
        steps: leg.steps?.map(step => ({
          instruction: step.html_instructions?.replace(/<[^>]*>/g, '') || "",
          distance: step.distance?.text || "",
          duration: step.duration?.text || "",
        })) || [],
        trafficStatus: leg.duration_in_traffic && leg.duration ? 
          (leg.duration_in_traffic.value <= leg.duration.value * 1.2 ? "Light Traffic" : "Heavy Traffic") : 
          "Unknown",
      };

      res.json(routeResponse);
    } catch (error) {
      console.error("Error calculating route:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to calculate route" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
