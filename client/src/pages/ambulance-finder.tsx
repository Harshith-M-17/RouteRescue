import { useState } from "react";
import { Card } from "@/components/ui/card";
import { MapContainer } from "@/components/map-container";
import { RouteInputForm } from "@/components/route-input-form";
import { HospitalList } from "@/components/hospital-list";
import { RouteInfo } from "@/components/route-info";
import { Hospital, RouteResponse } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function AmbulanceFinder() {
  const [ambulanceLocation, setAmbulanceLocation] = useState<{lat: number, lng: number} | null>(null);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [currentRoute, setCurrentRoute] = useState<RouteResponse | null>(null);
  const [routeMode, setRouteMode] = useState<'nearest' | 'specific'>('nearest');
  const [trafficModel, setTrafficModel] = useState<'best_guess' | 'pessimistic' | 'optimistic'>('best_guess');

  // Fetch hospitals when ambulance location is set
  const { data: hospitals = [], isLoading: hospitalsLoading } = useQuery({
    queryKey: ['/api/hospitals', ambulanceLocation],
    queryFn: async () => {
      if (!ambulanceLocation) return [];
      const response = await apiRequest('POST', '/api/hospitals', {
        lat: ambulanceLocation.lat,
        lng: ambulanceLocation.lng,
        radius: 10000
      });
      return response.json();
    },
    enabled: !!ambulanceLocation && routeMode === 'nearest',
  });

  const handleLocationUpdate = (location: {lat: number, lng: number}) => {
    setAmbulanceLocation(location);
    setSelectedHospital(null);
    setCurrentRoute(null);
  };

  const handleHospitalSelect = async (hospital: Hospital) => {
    setSelectedHospital(hospital);
    
    if (ambulanceLocation) {
      try {
        const response = await apiRequest('POST', '/api/route', {
          origin: ambulanceLocation,
          destination: { lat: hospital.lat, lng: hospital.lng },
          trafficModel
        });
        const route = await response.json();
        setCurrentRoute(route);
      } catch (error) {
        console.error('Error calculating route:', error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-emergency-red p-2 rounded-lg">
              <span className="material-icons text-white text-xl">🏥</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Smart Ambulance Route Finder</h1>
              <p className="text-sm text-gray-600">Emergency Route Optimization</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-success-green rounded-full animate-pulse"></div>
              <span className="text-xs text-gray-600">Live Traffic</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex h-screen pt-16">
        {/* Sidebar */}
        <div className="w-full md:w-96 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-4 space-y-6">
            <RouteInputForm
              routeMode={routeMode}
              onRouteModeChange={setRouteMode}
              trafficModel={trafficModel}
              onTrafficModelChange={setTrafficModel}
              onLocationUpdate={handleLocationUpdate}
              ambulanceLocation={ambulanceLocation}
            />

            <HospitalList
              hospitals={hospitals}
              loading={hospitalsLoading}
              onHospitalSelect={handleHospitalSelect}
              selectedHospital={selectedHospital}
            />

            {currentRoute && selectedHospital && (
              <RouteInfo
                route={currentRoute}
                hospital={selectedHospital}
                onStartNavigation={() => {
                  // TODO: Integrate with device navigation
                  console.log('Starting navigation to:', selectedHospital.name);
                }}
              />
            )}
          </div>
        </div>

        {/* Map */}
        <div className="flex-1 relative">
          <MapContainer
            ambulanceLocation={ambulanceLocation}
            hospitals={hospitals}
            selectedHospital={selectedHospital}
            route={currentRoute}
            onHospitalSelect={handleHospitalSelect}
          />
        </div>
      </div>
    </div>
  );
}
