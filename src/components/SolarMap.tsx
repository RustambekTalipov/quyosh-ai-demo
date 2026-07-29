import { useEffect, useRef, useState } from 'react';
import { importLibrary, setOptions } from '@googlemaps/js-api-loader';

interface Point {
  lat: number;
  lng: number;
}

interface SolarMapProps {
  showExisting: boolean;
  showPotential: boolean;
  onPolygonDrawn: (polygon: Point[]) => void;
  onAutoDetectRequested?: (data: { imageUrl: string, centerLat: number, centerLng: number, zoom: number }) => void;
  detectedPolygon?: Point[] | null;
}

const center = { lat: 41.311081, lng: 69.240562 };

const mapStyles = [
  { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#d59563" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#17263c" }],
  },
];

export default function SolarMap({ showExisting, showPotential, onPolygonDrawn, onAutoDetectRequested, detectedPolygon }: SolarMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const detectedPolygonRef = useRef<any>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const isLoaded = useRef(false);

  const handleAutoDetectClick = () => {
    if (mapRef.current && onAutoDetectRequested) {
      const center = mapRef.current.getCenter();
      const zoom = mapRef.current.getZoom();
      if (center && zoom) {
        const lat = center.lat();
        const lng = center.lng();
        const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
        const imageUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=${zoom}&size=600x600&maptype=satellite&key=${apiKey}`;
        onAutoDetectRequested({ imageUrl, centerLat: lat, centerLng: lng, zoom });
      }
    }
  };

  useEffect(() => {
    if (isLoaded.current) return;

    const initMap = async () => {
      try {
        setOptions({
          apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
          v: "3.64"
        });

        const { Map } = await importLibrary("maps") as any;
        const { DrawingManager, OverlayType } = await importLibrary("drawing") as any;
        const { ControlPosition } = await importLibrary("core") as any;

        if (mapContainer.current) {
          const map = new Map(mapContainer.current, {
            center: center,
            zoom: 16,
            styles: mapStyles,
            mapTypeId: 'satellite',
            disableDefaultUI: true,
            zoomControl: true,
            tilt: 45
          });
          mapRef.current = map;

          const drawingManager = new DrawingManager({
            drawingMode: null,
            drawingControl: true,
            drawingControlOptions: {
              position: ControlPosition ? ControlPosition.TOP_CENTER : 2, // Fallback to 2 (TOP_CENTER)
              drawingModes: [OverlayType ? OverlayType.POLYGON : 'polygon']
            },
            polygonOptions: {
              fillColor: '#10b981',
              fillOpacity: 0.5,
              strokeWeight: 2,
              strokeColor: '#10b981',
              clickable: false,
              editable: true,
              zIndex: 1,
            }
          });
          
          drawingManager.setMap(map);
          
          window.google.maps.event.addListener(drawingManager, 'polygoncomplete', (polygon: any) => {
            const path = polygon.getPath();
            const points: Point[] = [];
            for (let i = 0; i < path.getLength(); i++) {
              const p = path.getAt(i);
              points.push({ lat: p.lat(), lng: p.lng() });
            }
            onPolygonDrawn(points);
          });
          
          isLoaded.current = true;
        }
      } catch (e: any) {
        setMapError(e.message || "Failed to load Google Maps");
        console.error("Google Maps Load Error:", e);
      }
    };

    initMap();
  }, [onPolygonDrawn]);

  useEffect(() => {
    if (!mapRef.current || !isLoaded.current) return;
    
    // Clear previous detected polygon
    if (detectedPolygonRef.current) {
      detectedPolygonRef.current.setMap(null);
    }

    if (detectedPolygon && detectedPolygon.length > 0) {
      const polygon = new window.google.maps.Polygon({
        paths: detectedPolygon,
        fillColor: '#3b82f6', // distinct blue for AI
        fillOpacity: 0.5,
        strokeWeight: 2,
        strokeColor: '#2563eb',
        editable: false,
        zIndex: 2,
      });
      polygon.setMap(mapRef.current);
      detectedPolygonRef.current = polygon;
      
      // Auto-pan to the detected polygon
      const bounds = new window.google.maps.LatLngBounds();
      detectedPolygon.forEach(p => bounds.extend(new window.google.maps.LatLng(p.lat, p.lng)));
      mapRef.current.fitBounds(bounds);
    }
  }, [detectedPolygon]);

  if (mapError) return <div style={{ color: '#ef4444', padding: 20, fontSize: '14px', fontFamily: 'monospace' }}>{mapError}</div>;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {!isLoaded.current && (
        <div style={{ position: 'absolute', top: 20, left: 20, color: 'white', zIndex: 10 }}>
          Loading Map Engine...
        </div>
      )}
      
      {onAutoDetectRequested && (
        <button 
          onClick={handleAutoDetectClick}
          style={{
            position: 'absolute',
            bottom: 30,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10,
            padding: '12px 24px',
            backgroundColor: '#3b82f6',
            color: 'white',
            fontWeight: 'bold',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
          }}
        >
          ✨ Auto-Detect Roofs (AI)
        </button>
      )}

      <div ref={mapContainer} style={{ width: '100%', height: '100%' }} />

      {/* Target Crosshair */}
      <div 
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
          zIndex: 10,
          width: '24px',
          height: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <div style={{ position: 'absolute', width: '24px', height: '2px', backgroundColor: 'rgba(255, 255, 255, 0.8)', boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}></div>
        <div style={{ position: 'absolute', width: '2px', height: '24px', backgroundColor: 'rgba(255, 255, 255, 0.8)', boxShadow: '0 0 2px rgba(0,0,0,0.5)' }}></div>
        <div style={{ position: 'absolute', width: '4px', height: '4px', backgroundColor: '#ef4444', borderRadius: '50%' }}></div>
      </div>
    </div>
  );
}
