import { Hospital } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface HospitalListProps {
  hospitals: Hospital[];
  loading: boolean;
  onHospitalSelect: (hospital: Hospital) => void;
  selectedHospital: Hospital | null;
}

export function HospitalList({ hospitals, loading, onHospitalSelect, selectedHospital }: HospitalListProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-md font-semibold text-gray-900">Nearby Hospitals</h3>
          <span className="text-sm text-gray-500">Loading...</span>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-3 w-full mb-3" />
                <div className="flex space-x-4">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (hospitals.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-md font-semibold text-gray-900">Nearby Hospitals</h3>
          <span className="text-sm text-gray-500">0 found</span>
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-gray-400 text-4xl mb-2">🏥</div>
            <p className="text-gray-600">No hospitals found in this area</p>
            <p className="text-sm text-gray-500 mt-1">Try expanding the search radius or check your location</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-md font-semibold text-gray-900">Nearby Hospitals</h3>
        <span className="text-sm text-gray-500" data-testid="text-hospitals-count">
          {hospitals.length} found
        </span>
      </div>

      <div className="space-y-3">
        {hospitals.map((hospital) => (
          <Card
            key={hospital.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedHospital?.id === hospital.id ? 'ring-2 ring-medical-blue bg-blue-50' : ''
            }`}
            onClick={() => onHospitalSelect(hospital)}
            data-testid={`card-hospital-${hospital.id}`}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900" data-testid={`text-hospital-name-${hospital.id}`}>
                    {hospital.name}
                  </h4>
                  <p className="text-sm text-gray-600 mt-1" data-testid={`text-hospital-address-${hospital.id}`}>
                    {hospital.address}
                  </p>
                  <div className="flex items-center space-x-4 mt-3">
                    {hospital.distance && (
                      <div className="flex items-center space-x-1">
                        <span className="text-medical-blue">🚗</span>
                        <span className="text-sm font-medium text-gray-900" data-testid={`text-hospital-distance-${hospital.id}`}>
                          {hospital.distance}
                        </span>
                      </div>
                    )}
                    {hospital.duration && (
                      <div className="flex items-center space-x-1">
                        <span className="text-warning-amber">⏱️</span>
                        <span className="text-sm font-medium text-gray-900" data-testid={`text-hospital-duration-${hospital.id}`}>
                          {hospital.duration}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center space-x-1">
                      <div className={`w-2 h-2 rounded-full ${
                        hospital.status === 'OPEN' ? 'bg-success-green' : 
                        hospital.status === 'BUSY' ? 'bg-warning-amber' : 'bg-red-500'
                      }`}></div>
                      <span className={`text-xs font-medium ${
                        hospital.status === 'OPEN' ? 'text-success-green' : 
                        hospital.status === 'BUSY' ? 'text-warning-amber' : 'text-red-500'
                      }`} data-testid={`text-hospital-status-${hospital.id}`}>
                        {hospital.status}
                      </span>
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="ml-2 text-medical-blue hover:bg-blue-50">
                  ➤
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
