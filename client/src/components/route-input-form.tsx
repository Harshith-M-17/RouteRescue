import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface RouteInputFormProps {
  routeMode: 'nearest' | 'specific';
  onRouteModeChange: (mode: 'nearest' | 'specific') => void;
  trafficModel: 'best_guess' | 'pessimistic' | 'optimistic';
  onTrafficModelChange: (model: 'best_guess' | 'pessimistic' | 'optimistic') => void;
  onLocationUpdate: (location: {lat: number, lng: number}) => void;
  ambulanceLocation: {lat: number, lng: number} | null;
}

export function RouteInputForm({
  routeMode,
  onRouteModeChange,
  trafficModel,
  onTrafficModelChange,
  onLocationUpdate,
  ambulanceLocation
}: RouteInputFormProps) {
  const [locationInput, setLocationInput] = useState("");
  const [destinationInput, setDestinationInput] = useState("");
  const { toast } = useToast();

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Geolocation not supported",
        description: "Your browser doesn't support geolocation",
        variant: "destructive"
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        onLocationUpdate(location);
        setLocationInput(`${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`);
        toast({
          title: "Location updated",
          description: "Successfully got your current location"
        });
      },
      (error) => {
        toast({
          title: "Location error",
          description: "Failed to get your current location",
          variant: "destructive"
        });
      }
    );
  };

  const geocodeAddress = async (address: string) => {
    if (!window.google || !window.google.maps) {
      toast({
        title: "Maps not loaded",
        description: "Google Maps is not available",
        variant: "destructive"
      });
      return null;
    }

    return new Promise<{lat: number, lng: number} | null>((resolve) => {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ address }, (results: google.maps.GeocoderResult[] | null, status: google.maps.GeocoderStatus) => {
        if (status === 'OK' && results && results[0]) {
          const location = results[0].geometry.location;
          resolve({
            lat: location.lat(),
            lng: location.lng()
          });
        } else {
          resolve(null);
        }
      });
    });
  };

  const handleFindRoute = async () => {
    if (!locationInput.trim()) {
      toast({
        title: "Location required",
        description: "Please enter ambulance location",
        variant: "destructive"
      });
      return;
    }

    // Try to geocode the address if it's not coordinates
    let location = ambulanceLocation;
    if (!location) {
      const geocoded = await geocodeAddress(locationInput);
      if (geocoded) {
        location = geocoded;
        onLocationUpdate(location);
      } else {
        toast({
          title: "Invalid location",
          description: "Could not find the specified location",
          variant: "destructive"
        });
        return;
      }
    }

    toast({
      title: "Finding route",
      description: routeMode === 'nearest' ? "Finding nearest hospitals..." : "Calculating route..."
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Route Planning</h2>
        <div className="bg-emergency-red text-white text-xs px-2 py-1 rounded-full font-medium">
          EMERGENCY
        </div>
      </div>
      
      {/* Mode Toggle */}
      <div className="bg-gray-100 rounded-lg p-1 flex">
        <Button
          data-testid="button-mode-nearest"
          variant={routeMode === 'nearest' ? 'default' : 'ghost'}
          size="sm"
          className={`flex-1 ${routeMode === 'nearest' ? 'bg-medical-blue hover:bg-medical-blue/90' : ''}`}
          onClick={() => onRouteModeChange('nearest')}
        >
          Find Nearest
        </Button>
        <Button
          data-testid="button-mode-specific"
          variant={routeMode === 'specific' ? 'default' : 'ghost'}
          size="sm"
          className={`flex-1 ${routeMode === 'specific' ? 'bg-medical-blue hover:bg-medical-blue/90' : ''}`}
          onClick={() => onRouteModeChange('specific')}
        >
          Specific Route
        </Button>
      </div>

      {/* Source Location Input */}
      <div className="space-y-2">
        <Label className="block text-sm font-medium text-gray-700">
          📍 Ambulance Location
        </Label>
        <div className="relative">
          <Input
            data-testid="input-ambulance-location"
            type="text"
            placeholder="Enter current location or use GPS"
            value={locationInput}
            onChange={(e) => setLocationInput(e.target.value)}
            className="pl-10 pr-12"
          />
          <span className="absolute left-3 top-3 text-gray-400">📍</span>
          <Button
            data-testid="button-gps-location"
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-2 top-1 h-8 w-8 p-0 text-medical-blue hover:bg-blue-50"
            onClick={getCurrentLocation}
          >
            🎯
          </Button>
        </div>
      </div>

      {/* Destination Input (Only shown in specific mode) */}
      {routeMode === 'specific' && (
        <div className="space-y-2">
          <Label className="block text-sm font-medium text-gray-700">
            🏥 Destination Hospital
          </Label>
          <div className="relative">
            <Input
              data-testid="input-destination-hospital"
              type="text"
              placeholder="Enter specific hospital name or address"
              value={destinationInput}
              onChange={(e) => setDestinationInput(e.target.value)}
              className="pl-10"
            />
            <span className="absolute left-3 top-3 text-gray-400">🏥</span>
          </div>
        </div>
      )}

      {/* Traffic Model Selection */}
      <div className="space-y-2">
        <Label className="block text-sm font-medium text-gray-700">Traffic Prediction</Label>
        <Select value={trafficModel} onValueChange={onTrafficModelChange}>
          <SelectTrigger data-testid="select-traffic-model">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="best_guess">Best Guess (Default)</SelectItem>
            <SelectItem value="pessimistic">Pessimistic (Worst Case)</SelectItem>
            <SelectItem value="optimistic">Optimistic (Best Case)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Action Button */}
      <Button
        data-testid="button-find-route"
        className="w-full bg-emergency-red hover:bg-red-700 text-white font-semibold"
        onClick={handleFindRoute}
      >
        <span className="mr-2">🧭</span>
        Find Fastest Route
      </Button>
    </div>
  );
}
