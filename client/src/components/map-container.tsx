import { useEffect, useRef, useState } from "react";
import { Hospital, RouteResponse } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { loadGoogleMaps, decodePolyline } from "@/lib/maps-utils";

interface MapContainerProps {
  ambulanceLocation: {lat: number, lng: number} | null;
  hospitals: Hospital[];
  selectedHospital: Hospital | null;
  route: RouteResponse | null;
  onHospitalSelect: (hospital: Hospital) => void;
}

export function MapContainer({ 
  ambulanceLocation, 
  hospitals, 
  selectedHospital, 
  route, 
  onHospitalSelect 
}: MapContainerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [ambulanceMarker, setAmbulanceMarker] = useState<google.maps.Marker | null>(null);
  const [hospitalMarkers, setHospitalMarkers] = useState<google.maps.Marker[]>([]);
  const [routePolyline, setRoutePolyline] = useState<google.maps.Polyline | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [currentSpeed] = useState("45 km/h"); // Mock speed data

  useEffect(() => {
    loadGoogleMaps().then(() => {
      setMapLoaded(true);
    }).catch(console.error);
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || map) return;

    const initialCenter = ambulanceLocation || { lat: 40.7128, lng: -74.0060 }; // Default to NYC
    const mapInstance = new google.maps.Map(mapRef.current, {
      center: initialCenter,
      zoom: 13,
      mapTypeControl: true,
      streetViewControl: true,
      fullscreenControl: true,
      zoomControl: true,
    });

    setMap(mapInstance);
  }, [mapLoaded, mapRef.current, ambulanceLocation]);

  // Update ambulance marker
  useEffect(() => {
    if (!map || !ambulanceLocation) return;

    if (ambulanceMarker) {
      ambulanceMarker.setPosition(ambulanceLocation);
    } else {
      const marker = new google.maps.Marker({
        position: ambulanceLocation,
        map,
        title: "Ambulance Location",
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
              <circle cx="20" cy="20" r="18" fill="#D32F2F" stroke="white" stroke-width="2"/>
              <text x="20" y="26" text-anchor="middle" fill="white" font-size="20">🚑</text>
            </svg>
          `),
          scaledSize: new google.maps.Size(40, 40),
          anchor: new google.maps.Point(20, 20),
        },
        animation: google.maps.Animation.BOUNCE,
      });
      setAmbulanceMarker(marker);
      
      // Center map on ambulance
      map.setCenter(ambulanceLocation);
    }
  }, [map, ambulanceLocation]);

  // Update hospital markers
  useEffect(() => {
    if (!map) return;

    // Clear existing markers
    hospitalMarkers.forEach(marker => marker.setMap(null));

    const newMarkers = hospitals.map(hospital => {
      const marker = new google.maps.Marker({
        position: { lat: hospital.lat, lng: hospital.lng },
        map,
        title: hospital.name,
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="14" fill="${selectedHospital?.id === hospital.id ? '#1976D2' : '#1976D2'}" stroke="white" stroke-width="2"/>
              <text x="16" y="22" text-anchor="middle" fill="white" font-size="16">🏥</text>
            </svg>
          `),
          scaledSize: new google.maps.Size(32, 32),
          anchor: new google.maps.Point(16, 16),
        },
      });

      marker.addListener('click', () => {
        onHospitalSelect(hospital);
      });

      return marker;
    });

    setHospitalMarkers(newMarkers);
  }, [map, hospitals, selectedHospital]);

  // Update route polyline
  useEffect(() => {
    if (!map || !route) return;

    // Clear existing route
    if (routePolyline) {
      routePolyline.setMap(null);
    }

    if (route.polyline) {
      const decodedPath = decodePolyline(route.polyline);
      const polyline = new google.maps.Polyline({
        path: decodedPath,
        geodesic: true,
        strokeColor: '#1976D2',
        strokeOpacity: 1.0,
        strokeWeight: 4,
      });

      polyline.setMap(map);
      setRoutePolyline(polyline);

      // Fit map to show entire route
      const bounds = new google.maps.LatLngBounds();
      decodedPath.forEach(point => bounds.extend(point));
      map.fitBounds(bounds);
    }
  }, [map, route]);

  const centerOnAmbulance = () => {
    if (map && ambulanceLocation) {
      map.setCenter(ambulanceLocation);
      map.setZoom(15);
    }
  };

  const toggleTraffic = () => {
    if (map) {
      const trafficLayer = new google.maps.TrafficLayer();
      trafficLayer.setMap(map);
    }
  };

  if (!mapLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-medical-blue mx-auto mb-4"></div>
            <p className="text-gray-600">Loading Google Maps...</p>
            <p className="text-sm text-gray-500 mt-1">Make sure GOOGLE_MAPS_API_KEY is configured</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      {/* Map Container */}
      <div ref={mapRef} className="w-full h-full" data-testid="map-container" />

      {/* Map Controls */}
      <div className="absolute top-4 right-4 space-y-2">
        <Button
          data-testid="button-center-ambulance"
          variant="outline"
          size="sm"
          className="bg-white shadow-lg hover:shadow-xl"
          onClick={centerOnAmbulance}
          disabled={!ambulanceLocation}
        >
          🎯
        </Button>
        <Button
          data-testid="button-toggle-traffic"
          variant="outline"
          size="sm"
          className="bg-white shadow-lg hover:shadow-xl"
          onClick={toggleTraffic}
        >
          🚦
        </Button>
      </div>

      {/* Speed and Status Indicator */}
      <Card className="absolute bottom-4 left-4 shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <div>
              <p className="text-xs text-gray-600 uppercase tracking-wide">Current Speed</p>
              <p className="text-xl font-bold text-gray-900" data-testid="text-ambulance-speed">
                {currentSpeed}
              </p>
            </div>
            <div className="border-l border-gray-200 pl-4">
              <p className="text-xs text-gray-600 uppercase tracking-wide">Status</p>
              <p className="text-sm font-semibold text-emergency-red" data-testid="text-ambulance-status">
                {selectedHospital ? 'EN ROUTE' : 'STANDBY'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Call Button (Mobile) */}
      <div className="md:hidden fixed bottom-6 right-6">
        <Button
          data-testid="button-emergency-call"
          className="bg-emergency-red hover:bg-red-700 text-white p-4 rounded-full shadow-lg"
        >
          📞
        </Button>
      </div>
    </div>
  );
}
