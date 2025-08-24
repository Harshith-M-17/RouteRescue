import { RouteResponse, Hospital } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface RouteInfoProps {
  route: RouteResponse;
  hospital: Hospital;
  onStartNavigation: () => void;
}

export function RouteInfo({ route, hospital, onStartNavigation }: RouteInfoProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-md font-semibold text-gray-900">Route Information</h3>
      
      <Card className="bg-medical-blue bg-opacity-10 border border-medical-blue border-opacity-20">
        <CardContent className="p-4">
          <div className="flex items-center space-x-2 mb-3">
            <span className="text-medical-blue">🧭</span>
            <h4 className="font-semibold text-gray-900" data-testid="text-route-destination">
              To: {hospital.name}
            </h4>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-600 uppercase tracking-wide">Distance</p>
              <p className="text-lg font-bold text-gray-900" data-testid="text-route-distance">
                {route.distance}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-600 uppercase tracking-wide">ETA</p>
              <p className="text-lg font-bold text-emergency-red" data-testid="text-route-eta">
                {route.durationInTraffic || route.duration}
              </p>
            </div>
          </div>
          
          <div className="mt-4 pt-3 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Traffic Condition:</span>
              <span className={`font-medium ${
                route.trafficStatus === 'Light Traffic' ? 'text-success-green' : 'text-warning-amber'
              }`} data-testid="text-traffic-status">
                {route.trafficStatus || 'Unknown'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button
        data-testid="button-start-navigation"
        className="w-full bg-success-green hover:bg-green-700 text-white font-semibold"
        onClick={onStartNavigation}
      >
        <span className="mr-2">🧭</span>
        Start Navigation
      </Button>
    </div>
  );
}
