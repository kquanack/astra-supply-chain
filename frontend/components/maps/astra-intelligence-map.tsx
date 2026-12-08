
/// <reference types="@arcgis/map-components/types/react" />

"use client";

import { useEffect, useRef, useState } from "react";
import type Map from "@arcgis/core/Map.js";
import type Extent from "@arcgis/core/geometry/Extent.js";
import type MapView from "@arcgis/core/views/MapView.js";
import { getMarineForecast, getWeatherForecast } from "@/lib/weather-service";

type OverpassElement = {
  id: number;
  lat?: number;
  lon?: number;
  center?: {
    lat: number;
    lon: number;
  };
  tags?: Record<string, string>;
};

type OverpassResponse = {
  elements: OverpassElement[];
};

type MapLayer = {
  visible: boolean;
};

type MapLayers = {
  air: MapLayer;
  marine: MapLayer;
  airports: MapLayer;
  seaports: MapLayer;
  warehouses: MapLayer;
  roads: MapLayer;
  weatherRain: MapLayer;
  weatherWind: MapLayer;
  weatherTemperature: MapLayer;
  weatherClouds: MapLayer;
  weatherStorm: MapLayer;
  weatherMarine: MapLayer;
};

type SelectedDetails = {
  name: string;
  category: string;
  location: string;
  source: string;
  extra: string[];
};

const AIRPORTS_URL =
  "https://services2.arcgis.com/jUpNdisbWqRpMo35/arcgis/rest/services/Airports28062017/FeatureServer/0";

const PORTS_URL =
  "https://vcps.nga.mil/nauticalpubs-feature/rest/services/WPI/World_Port_Index_Viewer/FeatureServer/0";

const OVERPASS_URL = "https://overpass-api.de/api/interpreter";

const OSRM_URL = "https://router.project-osrm.org/route/v1/driving";

function firstAvailable(
  attributes: Record<string, unknown>,
  keys: string[]
): string {
  for (const key of keys) {
    const value = attributes[key];

    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    ) {
      return String(value);
    }
  }

  return "Not available in source data";
}

function formatWarehouseDetails(
  tags: Record<string, string>
): string[] {
  const fields: Array<[string, string | undefined]> = [
    ["Operator", tags.operator],
    ["Facility type", tags.warehouse || tags.building || tags.industrial],
    ["Capacity", tags.capacity],
    ["City", tags["addr:city"]],
    ["Country", tags["addr:country"]],
    ["Website", tags.website],
    ["Contact", tags.phone],
  ];

  return fields
    .filter((field): field is [string, string] => Boolean(field[1]))
    .map(([label, value]) => `${label}: ${value}`);
}

export default function AstraIntelligenceMap() {
  const mapRef = useRef<HTMLArcgisMapElement | null>(null);
  const layersRef = useRef<MapLayers | null>(null);

  const warehouseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const warehouseAbortRef = useRef<AbortController | null>(null);
  const lastWarehouseQueryRef = useRef("");

  const [airVisible, setAirVisible] = useState(true);
  const [marineVisible, setMarineVisible] = useState(true);
  const [airportsVisible, setAirportsVisible] = useState(false);
  const [seaportsVisible, setSeaportsVisible] = useState(false);
  const [warehousesVisible, setWarehousesVisible] = useState(false);
  const [roadsVisible, setRoadsVisible] = useState(true);
  const [weatherRainVisible, setWeatherRainVisible] = useState(false);
  const [weatherWindVisible, setWeatherWindVisible] = useState(false);
  const [weatherTemperatureVisible, setWeatherTemperatureVisible] = useState(false);
  const [weatherCloudsVisible, setWeatherCloudsVisible] = useState(false);
  const [weatherStormVisible, setWeatherStormVisible] = useState(false);
  const [weatherMarineVisible, setWeatherMarineVisible] = useState(false);
  const [weatherMessage, setWeatherMessage] = useState(
    "Preparing atmospheric and marine forecasts..."
  );

  const visibilityRef = useRef({
  airVisible,
  marineVisible,
  airportsVisible,
  seaportsVisible,
  warehousesVisible,
  roadsVisible,
  weatherRainVisible,
  weatherWindVisible,
  weatherTemperatureVisible,
  weatherCloudsVisible,
  weatherStormVisible,
  weatherMarineVisible,
});

useEffect(() => {
  visibilityRef.current = {
    airVisible,
    marineVisible,
    airportsVisible,
    seaportsVisible,
    warehousesVisible,
    roadsVisible,
    weatherRainVisible,
    weatherWindVisible,
    weatherTemperatureVisible,
    weatherCloudsVisible,
    weatherStormVisible,
    weatherMarineVisible,
  };
}, [
  airVisible,
  marineVisible,
  airportsVisible,
  seaportsVisible,
  warehousesVisible,
  roadsVisible,
  weatherRainVisible,
  weatherWindVisible,
  weatherTemperatureVisible,
  weatherCloudsVisible,
  weatherStormVisible,
  weatherMarineVisible,
]);

  const [loading, setLoading] = useState(true);
  const [warehouseLoading, setWarehouseLoading] = useState(false);
  const [warehouseCount, setWarehouseCount] = useState(0);
  const [warehouseMessage, setWarehouseMessage] = useState(
    "Zoom in to discover mapped warehouses."
  );

  const [error, setError] = useState("");
  const [roadMessage, setRoadMessage] = useState(
    "Calculating road transfer..."
  );
  const [selectedDetails, setSelectedDetails] =
    useState<SelectedDetails | null>(null);

  // The map is initialized once. Changing layer visibility is handled by the
  // independent effects below; visibilityRef keeps initialization callbacks current.
  useEffect(() => {
    let cancelled = false;
    let clickHandle: { remove: () => void } | null = null;
    let extentHandle: { remove: () => void } | null = null;

    async function initializeMap() {
      try {
        const apiKey = process.env.NEXT_PUBLIC_ARCGIS_API_KEY;

        if (!apiKey) {
          throw new Error(
            "ArcGIS API key is missing from frontend/.env.local."
          );
        }

        const [
          ,
          ,
          { default: Graphic },
          { default: GraphicsLayer },
          { default: FeatureLayer },
          { default: Basemap },
          { default: esriConfig },
          webMercatorUtils,
        ] = await Promise.all([
          import("@arcgis/map-components/components/arcgis-map"),
          import("@arcgis/map-components/components/arcgis-zoom"),
          import("@arcgis/core/Graphic.js"),
          import("@arcgis/core/layers/GraphicsLayer.js"),
          import("@arcgis/core/layers/FeatureLayer.js"),
          import("@arcgis/core/Basemap.js"),
          import("@arcgis/core/config.js"),
          import("@arcgis/core/geometry/support/webMercatorUtils.js"),
        ]);

        if (cancelled || !mapRef.current) return;

        esriConfig.apiKey = apiKey;

        const mapElement = mapRef.current as HTMLArcgisMapElement & {
          map: Map;
          view: MapView;
          viewOnReady: () => Promise<void>;
        };

        await mapElement.viewOnReady();

        if (cancelled) return;

        const englishBasemap = new Basemap({
          style: {
            id: "arcgis/streets",
            language: "en",
          },
        });

        mapElement.map.basemap = englishBasemap;
        await englishBasemap.load();

        if (cancelled) return;

        // --------------------------------------------------
        // 1. AIR ROUTE
        // --------------------------------------------------

        const airLayer = new GraphicsLayer({
          title: "Air Routes",
          visible: visibilityRef.current.airVisible,
        });

        // --------------------------------------------------
        // 2. MARINE ROUTE
        // --------------------------------------------------

        const marineLayer = new GraphicsLayer({
          title: "Marine Routes",
          visible: visibilityRef.current.marineVisible,
        });

        // --------------------------------------------------
        // 3. GLOBAL AIRPORT DATABASE
        // --------------------------------------------------

        const airportLayer = new FeatureLayer({
          url: AIRPORTS_URL,
          title: "Global Airports",
          visible: visibilityRef.current.airportsVisible,
          outFields: ["*"],
          minScale: 0,
          maxScale: 0,
          renderer: {
            type: "simple",
            symbol: {
              type: "simple-marker",
              style: "circle",
              color: [37, 99, 235, 0.95],
              size: 9,
              outline: {
                color: [255, 255, 255, 1],
                width: 1.5,
              },
            },
          },
        });

        // --------------------------------------------------
        // 4. GLOBAL SEAPORT DATABASE
        // --------------------------------------------------

        const seaportLayer = new FeatureLayer({
          url: PORTS_URL,
          title: "Global Seaports",
          visible: visibilityRef.current.seaportsVisible,
          outFields: ["*"],
          minScale: 0,
          maxScale: 0,
          renderer: {
            type: "simple",
            symbol: {
              type: "simple-marker",
              style: "diamond",
              color: [13, 148, 136, 0.95],
              size: 11,
              outline: {
                color: [255, 255, 255, 1],
                width: 1.5,
              },
            },
          },
        });

        // --------------------------------------------------
        // 5. DYNAMIC WAREHOUSE DATABASE
        // --------------------------------------------------

        const warehouseLayer = new GraphicsLayer({
          title: "Global Warehouses and Distribution Centres",
          visible: visibilityRef.current.warehousesVisible,
        });

        // --------------------------------------------------
        // 6. ROAD ROUTE LAYER
        // --------------------------------------------------

        const roadLayer = new GraphicsLayer({
          title: "Road Transfer Routes",
          visible: visibilityRef.current.roadsVisible,
        });
        // --------------------------------------------------
// 7. WEATHER PRECIPITATION LAYER
// --------------------------------------------------

const weatherRainLayer = new GraphicsLayer({
          title: "Weather – Rain & Precipitation",
          visible: visibilityRef.current.weatherRainVisible,
        });
        const weatherWindLayer = new GraphicsLayer({
          title: "Weather – Wind",
          visible: visibilityRef.current.weatherWindVisible,
        });
        const weatherTemperatureLayer = new GraphicsLayer({
          title: "Weather – Temperature",
          visible: visibilityRef.current.weatherTemperatureVisible,
        });
        const weatherCloudsLayer = new GraphicsLayer({
          title: "Weather – Cloud Cover & Visibility",
          visible: visibilityRef.current.weatherCloudsVisible,
        });
        const weatherStormLayer = new GraphicsLayer({
          title: "Weather – Storm Risk",
          visible: visibilityRef.current.weatherStormVisible,
        });
        const weatherMarineLayer = new GraphicsLayer({
          title: "Weather – Marine Conditions",
          visible: visibilityRef.current.weatherMarineVisible,
        });

        // --------------------------------------------------
        // MULTIMODAL DEMONSTRATION JOURNEY
        //
        // Mumbai Port -> Jebel Ali Port
        // Jebel Ali Port -> Dubai Airport (road)
        // Dubai Airport -> Heathrow Airport
        // --------------------------------------------------

        const marineRoute = new Graphic({
          geometry: {
            type: "polyline",
            paths: [[
              [72.95, 18.95],
              [68, 20],
              [63, 22],
              [58, 24],
              [55.0273, 24.9857],
            ]],
          },
          symbol: {
            type: "simple-line",
            color: [13, 148, 136, 0.95],
            width: 4,
            style: "solid",
          },
          attributes: {
            name: "Mumbai to Jebel Ali",
            category: "Marine route",
            source: "Illustrative demonstration route",
          },
        });

        const airRoute = new Graphic({
          geometry: {
            type: "polyline",
            paths: [[
              [55.3644, 25.2532],
              [45, 32],
              [35, 40],
              [25, 48],
              [-0.4543, 51.4700],
            ]],
          },
          symbol: {
            type: "simple-line",
            color: [37, 99, 235, 0.95],
            width: 3,
            style: "dash",
          },
          attributes: {
            name: "Dubai to London",
            category: "Air route",
            source: "Illustrative demonstration route",
          },
        });

        const aircraftSvg = `
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="29" fill="#2563eb" stroke="white" stroke-width="3"/>
            <path d="M32 9 L37 28 L55 37 L55 42 L36 37 L36 52 L43 57 L43 60 L32 56 L21 60 L21 57 L28 52 L28 37 L9 42 L9 37 L27 28 Z" fill="white"/>
          </svg>
        `;

        const shipSvg = `
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="29" fill="#0d9488" stroke="white" stroke-width="3"/>
            <path d="M12 36 L52 36 L45 48 L20 48 Z" fill="white"/>
            <path d="M20 22 H43 V34 H20 Z" fill="white"/>
            <path d="M25 16 H31 V22 H25 Z M33 12 H39 V22 H33 Z" fill="white"/>
            <path d="M13 51 Q20 46 27 51 Q34 56 41 51 Q48 46 53 51" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        `;

        const aircraftMarker = new Graphic({
          geometry: {
            type: "point",
            longitude: 35,
            latitude: 40,
          },
          symbol: {
            type: "picture-marker",
            url: `data:image/svg+xml,${encodeURIComponent(aircraftSvg)}`,
            width: "42px",
            height: "42px",
          },
          attributes: {
            name: "Demonstration aircraft",
            category: "Air transport",
            location: "Dubai International Airport to London Heathrow",
            source: "Illustrative demonstration position",
          },
        });

        const vesselMarker = new Graphic({
          geometry: {
            type: "point",
            longitude: 63,
            latitude: 22,
          },
          symbol: {
            type: "picture-marker",
            url: `data:image/svg+xml,${encodeURIComponent(shipSvg)}`,
            width: "42px",
            height: "42px",
          },
          attributes: {
            name: "Demonstration cargo vessel",
            category: "Marine transport",
            location: "Mumbai Port to Jebel Ali Port",
            source: "Illustrative demonstration position",
          },
        });

        airLayer.addMany([airRoute, aircraftMarker]);
        marineLayer.addMany([marineRoute, vesselMarker]);

        // Add all layers to the map.
        mapElement.map.add(marineLayer);
        mapElement.map.add(roadLayer);
        mapElement.map.add(airLayer);
        mapElement.map.add(airportLayer);
        mapElement.map.add(seaportLayer);
        mapElement.map.add(warehouseLayer);
        mapElement.map.addMany([
          weatherRainLayer,
          weatherWindLayer,
          weatherTemperatureLayer,
          weatherCloudsLayer,
          weatherStormLayer,
          weatherMarineLayer,
        ]);

        layersRef.current = {
          air: airLayer,
          marine: marineLayer,
          airports: airportLayer,
          seaports: seaportLayer,
          warehouses: warehouseLayer,
          roads: roadLayer,
          weatherRain: weatherRainLayer,
          weatherWind: weatherWindLayer,
          weatherTemperature: weatherTemperatureLayer,
          weatherClouds: weatherCloudsLayer,
          weatherStorm: weatherStormLayer,
          weatherMarine: weatherMarineLayer,
        };

        // Weather overlays share one atmospheric request per route waypoint.
        const weatherPoints = [
          { name: "Mumbai", location: "Mumbai, India", latitude: 19.076, longitude: 72.8777 },
          { name: "Dubai", location: "Dubai, UAE", latitude: 25.2048, longitude: 55.2708 },
          { name: "London", location: "London, UK", latitude: 51.5072, longitude: -0.1276 },
        ];

        const nearestForecastIndex = (times: string[]) => {
          const now = Date.now();
          let nearestIndex = 0;
          let nearestDifference = Infinity;
          times.forEach((time, index) => {
            const difference = Math.abs(new Date(`${time}:00Z`).getTime() - now);
            if (Number.isFinite(difference) && difference < nearestDifference) {
              nearestDifference = difference;
              nearestIndex = index;
            }
          });
          return nearestIndex;
        };

        void (async () => {
          setWeatherMessage("Loading atmospheric and marine forecasts...");
          let atmosphericSuccess = 0;
          let marineSuccess = 0;

          const atmosphericResults = await Promise.all(
            weatherPoints.map(async (point) => {
              try {
                const forecast = await getWeatherForecast(point.latitude, point.longitude);
                const times = forecast.hourly.time;
                if (!times.length) return null;
                const index = nearestForecastIndex(times);
                const hourly = forecast.hourly as unknown as Record<string, Array<number | null>>;
                const read = (key: string) => hourly[key]?.[index] ?? 0;
                const probability = read("precipitation_probability");
                const precipitation = read("precipitation");
                const temperature = read("temperature_2m");
                const windSpeed = read("wind_speed_10m");
                const windDirection = read("wind_direction_10m");
                const windGusts = read("wind_gusts_10m");
                const cloudCover = read("cloud_cover");
                const visibility = read("visibility");
                // If the provider omits thunderstorm_probability, show a clearly
                // labelled heuristic indicator based on rain chance and gusts.
                const thunderstormProbability = hourly.thunderstorm_probability?.[index] ??
                  Math.min(100, Math.round(probability * 0.6 + windGusts * 0.4));
                const common = {
                  location: point.location,
                  forecastTime: times[index],
                  source: "Open-Meteo atmospheric forecast · Prototype data",
                };
                const marker = (
                  category: string,
                  color: number[],
                  size: number,
                  values: Record<string, string | number>
                ) => new Graphic({
                  geometry: {
                    type: "point",
                    longitude: forecast.longitude,
                    latitude: forecast.latitude,
                  },
                  symbol: {
                    type: "simple-marker",
                    style: "circle",
                    color,
                    size,
                    outline: { color: [255, 255, 255, 1], width: 2 },
                  },
                  attributes: {
                    name: `${point.name} ${category} Forecast`,
                    category,
                    ...common,
                    ...values,
                  },
                });

                return {
                  rain: marker(
                    "Rain & Precipitation",
                    probability >= 70 ? [220, 38, 38, 0.95] : probability >= 40 ? [249, 115, 22, 0.95] : [37, 99, 235, 0.95],
                    16, { probability, precipitation, temperature }
                  ),
                  wind: marker(
                    "Wind",
                    windSpeed >= 50 ? [190, 24, 93, 0.95] : windSpeed >= 25 ? [124, 58, 237, 0.95] : [14, 116, 144, 0.95],
                    15, { windSpeed, windDirection, windGusts }
                  ),
                  temperature: marker(
                    "Temperature",
                    temperature >= 32 ? [220, 38, 38, 0.95] : temperature >= 24 ? [249, 115, 22, 0.95] : [37, 99, 235, 0.95],
                    16, { temperature }
                  ),
                  clouds: marker(
                    "Cloud Cover & Visibility",
                    cloudCover >= 80 ? [71, 85, 105, 0.95] : cloudCover >= 40 ? [100, 116, 139, 0.95] : [14, 165, 233, 0.95],
                    15, { cloudCover, visibility }
                  ),
                  storm: marker(
                    "Storm Risk",
                    thunderstormProbability >= 70 ? [185, 28, 28, 0.98] : thunderstormProbability >= 40 ? [234, 88, 12, 0.98] : [22, 163, 74, 0.95],
                    18, { thunderstormProbability, probability, windGusts, precipitation }
                  ),
                };
              } catch (pointError) {
                console.error(`Weather forecast failed for ${point.name}:`, pointError);
                return null;
              }
            })
          );

          if (cancelled) return;
          atmosphericResults.forEach((result) => {
            if (!result) return;
            weatherRainLayer.add(result.rain);
            weatherWindLayer.add(result.wind);
            weatherTemperatureLayer.add(result.temperature);
            weatherCloudsLayer.add(result.clouds);
            weatherStormLayer.add(result.storm);
            atmosphericSuccess++;
          });

          // Sea-cell coordinates along the illustrative Arabian Sea route.
          const marinePoints = [
            { name: "Arabian Sea", location: "Arabian Sea, near Mumbai", latitude: 18.95, longitude: 72.95 },
            { name: "Arabian Sea Route", location: "Arabian Sea, west of India", latitude: 22, longitude: 63 },
            { name: "Gulf of Oman", location: "Gulf of Oman, near UAE", latitude: 24.2, longitude: 57.5 },
          ];

          const marineResults = await Promise.all(
            marinePoints.map(async (point) => {
              try {
                const forecast = await getMarineForecast(point.latitude, point.longitude);
                const times = forecast.hourly.time;
                if (!times.length) return null;
                const index = nearestForecastIndex(times);
                const hourly = forecast.hourly as unknown as Record<string, Array<number | null>>;
                const read = (key: string) => hourly[key]?.[index] ?? 0;
                const waveHeight = read("wave_height");
                return new Graphic({
                  geometry: {
                    type: "point",
                    longitude: forecast.longitude,
                    latitude: forecast.latitude,
                  },
                  symbol: {
                    type: "simple-marker",
                    style: "diamond",
                    color: waveHeight >= 2.5 ? [220, 38, 38, 0.98] : waveHeight >= 1.2 ? [249, 115, 22, 0.98] : [13, 148, 136, 0.98],
                    size: 18,
                    outline: { color: [255, 255, 255, 1], width: 2 },
                  },
                  attributes: {
                    name: `${point.name} Marine Forecast`,
                    category: "Marine Conditions",
                    location: point.location,
                    source: "Open-Meteo marine forecast · Prototype data",
                    waveHeight,
                    waveDirection: read("wave_direction"),
                    wavePeriod: read("wave_period"),
                    swellHeight: read("swell_wave_height"),
                    currentVelocity: read("ocean_current_velocity"),
                    currentDirection: read("ocean_current_direction"),
                    forecastTime: times[index],
                  },
                });
              } catch (marineError) {
                console.error(`Marine forecast failed for ${point.name}:`, marineError);
                return null;
              }
            })
          );

          if (cancelled) return;
          marineResults.forEach((graphic) => {
            if (graphic) {
              weatherMarineLayer.add(graphic);
              marineSuccess++;
            }
          });

          setWeatherMessage(
            `${atmosphericSuccess} atmospheric locations and ${marineSuccess} marine locations loaded.`
          );
        })().catch((weatherError) => {
          console.error("ASTRA weather overlay error:", weatherError);
          if (!cancelled) setWeatherMessage("Some weather forecasts are temporarily unavailable.");
        });


        const view = mapElement.view;
        view.popupEnabled = false;

        // --------------------------------------------------
        // ROAD ROUTING: JEBEL ALI TO DUBAI AIRPORT
        // --------------------------------------------------

        async function loadDubaiRoadRoute() {
          try {
            const coordinates =
              "55.0273,24.9857;55.3644,25.2532";

            const response = await fetch(
              `${OSRM_URL}/${coordinates}?overview=full&geometries=geojson&steps=true`
            );

            if (!response.ok) {
              throw new Error("Road routing service is unavailable.");
            }

            const data = await response.json();

            if (data.code !== "Ok" || !data.routes?.length) {
              throw new Error("No road route was returned.");
            }

            if (cancelled) return;

            const route = data.routes[0];
            const routeCoordinates =
              route.geometry.coordinates as number[][];

            const roadGraphic = new Graphic({
              geometry: {
                type: "polyline",
                paths: [routeCoordinates],
              },
              symbol: {
                type: "simple-line",
                color: [217, 119, 6, 0.95],
                width: 4,
                style: "dash",
              },
              attributes: {
                name: "Jebel Ali Port to Dubai International Airport",
                category: "Road transfer",
                distance: `${(route.distance / 1000).toFixed(1)} km`,
                duration: `${Math.round(route.duration / 60)} minutes`,
                source: "OSRM road routing",
              },
            });

            roadLayer.add(roadGraphic);

            setRoadMessage(
              `${(route.distance / 1000).toFixed(1)} km · approximately ${Math.round(route.duration / 60)} minutes`
            );
          } catch (routeError) {
            console.error("ASTRA road routing error:", routeError);
            setRoadMessage(
              "Road route unavailable. Try again later."
            );
          }
        }

        // --------------------------------------------------
        // WAREHOUSE DISCOVERY FROM OPENSTREETMAP
        // --------------------------------------------------

        async function loadWarehouses() {
          if (cancelled || !visibilityRef.current.warehousesVisible) return;

          if (!view.extent) return;

          const geographicExtent = webMercatorUtils.webMercatorToGeographic(
            view.extent
          ) as Extent;

          const south = geographicExtent.ymin;
          const west = geographicExtent.xmin;
          const north = geographicExtent.ymax;
          const east = geographicExtent.xmax;

          // Avoid sending huge worldwide queries to Overpass.
          if (
            view.zoom < 7 ||
            Math.abs(east - west) > 25 ||
            Math.abs(north - south) > 20
          ) {
            warehouseLayer.removeAll();
            setWarehouseCount(0);
            setWarehouseMessage(
              "Zoom in closer to discover mapped warehouses and distribution centres."
            );
            return;
          }

          const bbox =
            `${south},${west},${north},${east}`;

          const queryKey = bbox
            .split(",")
            .map((value) => Number(value).toFixed(2))
            .join(",");

          if (lastWarehouseQueryRef.current === queryKey) return;

          lastWarehouseQueryRef.current = queryKey;

          warehouseAbortRef.current?.abort();

          const controller = new AbortController();
          warehouseAbortRef.current = controller;

          setWarehouseLoading(true);
          setWarehouseMessage("Searching OpenStreetMap facilities...");

          const query = `
            [out:json][timeout:25];
            (
              nwr["building"="warehouse"](${bbox});
              nwr["warehouse"](${bbox});
              nwr["industrial"="warehouse"](${bbox});
              nwr["logistics"="warehouse"](${bbox});
              nwr["office"="logistics"](${bbox});
            );
            out center tags;
          `;

          try {
            const response = await fetch(OVERPASS_URL, {
              method: "POST",
              headers: {
                "Content-Type":
                  "application/x-www-form-urlencoded;charset=UTF-8",
              },
              body: new URLSearchParams({ data: query }),
              signal: controller.signal,
            });

            if (!response.ok) {
              throw new Error(
                `OpenStreetMap returned HTTP ${response.status}`
              );
            }

            const data = (await response.json()) as OverpassResponse;

            if (cancelled || controller.signal.aborted) return;

            const graphics = data.elements.flatMap((element) => {
              const longitude = element.lon ?? element.center?.lon;
              const latitude = element.lat ?? element.center?.lat;

              if (
                typeof longitude !== "number" ||
                typeof latitude !== "number"
              ) {
                return [];
              }

              const tags = element.tags ?? {};

              return [new Graphic({
                  geometry: {
                    type: "point",
                    longitude,
                    latitude,
                  },
                  symbol: {
                    type: "simple-marker",
                    style: "square",
                    color: [217, 119, 6, 0.95],
                    size: 10,
                    outline: {
                      color: [255, 255, 255, 1],
                      width: 1.5,
                    },
                  },
                  attributes: {
                    name:
                      tags.name ||
                      tags.operator ||
                      "Unnamed mapped warehouse",
                    category: "Warehouse",
                    location:
                      [
                        tags["addr:city"],
                        tags["addr:country"],
                      ]
                        .filter(Boolean)
                        .join(", ") || "Location not specified",
                    source: "OpenStreetMap",
                    osm_id: element.id,
                    ...tags,
                  },
                })];
            });

            if (cancelled || controller.signal.aborted) return;

            warehouseLayer.removeAll();
            warehouseLayer.addMany(graphics);

            setWarehouseCount(graphics.length);
            setWarehouseMessage(
              graphics.length
                ? `${graphics.length} mapped facilities found in this map area.`
                : "No matching mapped warehouses found in this area."
            );
          } catch (warehouseError) {
            if (
              warehouseError instanceof Error &&
              warehouseError.name === "AbortError"
            ) {
              return;
            }

            console.error(
              "ASTRA warehouse discovery error:",
              warehouseError
            );

            if (!cancelled) {
              setWarehouseMessage(
                "Warehouse search temporarily unavailable. Try another area."
              );
            }
          } finally {
            if (!cancelled && !controller.signal.aborted) {
              setWarehouseLoading(false);
            }
          }
        }

        function scheduleWarehouseSearch() {
          if (warehouseTimerRef.current) {
            clearTimeout(warehouseTimerRef.current);
          }

          warehouseTimerRef.current = setTimeout(() => {
            loadWarehouses();
          }, 1200);
        }

        // Run the initial road routing request.
        loadDubaiRoadRoute();

        // Search warehouses as the user zooms and pans.
        extentHandle = view.watch(
          "extent",
          scheduleWarehouseSearch
        );

        // Initial warehouse search.
        scheduleWarehouseSearch();

        // --------------------------------------------------
        // CLICKABLE INFRASTRUCTURE DETAILS
        // --------------------------------------------------

        clickHandle = view.on("click", async (event) => {
          try {
            const hit = await view.hitTest(event);

            const result = hit.results.find((item) => {
              if (!("graphic" in item)) return false;
              const title = item.graphic?.layer?.title;

              return (
                typeof title === "string" &&
                [
                  "Global Airports",
                  "Global Seaports",
                  "Global Warehouses and Distribution Centres",
                  "Air Routes",
                  "Marine Routes",
                  "Road Transfer Routes",
                  "Weather – Rain & Precipitation",
                  "Weather – Wind",
                  "Weather – Temperature",
                  "Weather – Cloud Cover & Visibility",
                  "Weather – Storm Risk",
                  "Weather – Marine Conditions",
                ].includes(title)
              );
            });

            if (!result) {
              setSelectedDetails(null);
              return;
            }

            if (!("graphic" in result) || !result.graphic) {
              setSelectedDetails(null);
              return;
            }

            const graphic = result.graphic;
            const attributes =
              graphic.attributes as Record<string, unknown>;

            const layerTitle = graphic.layer?.title || "Map feature";

            let category = layerTitle;
            let name = "Unnamed map feature";
            let location = "Location not available";
            let source = "External infrastructure data";
            let extra: string[] = [];
            
            if (layerTitle.startsWith("Weather – ")) {
              category = firstAvailable(attributes, ["category"]);
              name = firstAvailable(attributes, ["name"]);
              location = firstAvailable(attributes, ["location"]);
              source = firstAvailable(attributes, ["source"]);

              const weatherFields: Record<string, Array<[string, string, string]>> = {
                "Weather – Rain & Precipitation": [
                  ["Precipitation probability", "probability", "%"],
                  ["Forecast precipitation", "precipitation", " mm"],
                  ["Temperature", "temperature", " °C"],
                ],
                "Weather – Wind": [
                  ["Wind speed", "windSpeed", " km/h"],
                  ["Wind direction", "windDirection", "°"],
                  ["Wind gusts", "windGusts", " km/h"],
                ],
                "Weather – Temperature": [["Temperature", "temperature", " °C"]],
                "Weather – Cloud Cover & Visibility": [
                  ["Cloud cover", "cloudCover", "%"],
                  ["Visibility", "visibility", " m"],
                ],
                "Weather – Storm Risk": [
                  ["Thunderstorm risk estimate", "thunderstormProbability", "%"],
                  ["Precipitation probability", "probability", "%"],
                  ["Wind gusts", "windGusts", " km/h"],
                ],
                "Weather – Marine Conditions": [
                  ["Wave height", "waveHeight", " m"],
                  ["Wave direction", "waveDirection", "°"],
                  ["Wave period", "wavePeriod", " s"],
                  ["Swell height", "swellHeight", " m"],
                  ["Ocean current velocity", "currentVelocity", " km/h"],
                  ["Ocean current direction", "currentDirection", "°"],
                ],
              };

              extra = [
                ...(weatherFields[layerTitle] ?? []).map(
                  ([label, key, unit]) => `${label}: ${firstAvailable(attributes, [key])}${unit}`
                ),
                `Forecast time (UTC): ${firstAvailable(attributes, ["forecastTime"])}`,
              ];
            } else if (layerTitle === "Global Airports") {
              name = firstAvailable(attributes, [
                "name",
                "NAME",
                "airport_name",
                "facility_name",
              ]);

              location = [
                firstAvailable(attributes, [
                  "municipality",
                  "city",
                  "CITY",
                ]),
                firstAvailable(attributes, [
                  "iso_country",
                  "country",
                  "COUNTRY",
                ]),
              ]
                .filter(
                  (value) =>
                    value !== "Not available in source data"
                )
                .join(", ") || "Location not available";

              extra = [
                `IATA: ${firstAvailable(attributes, ["iata_code", "IATA"])}`,
                `ICAO: ${firstAvailable(attributes, ["icao_code", "ICAO"])}`,
                `Airport type: ${firstAvailable(attributes, ["type", "TYPE"])}`,
                `Elevation: ${firstAvailable(attributes, ["elevation_ft", "ELEVATION"])} ft`,
              ];

              source = "OurAirports-derived ArcGIS service";
            } else if (layerTitle === "Global Seaports") {
              name = firstAvailable(attributes, [
                "main_port_name",
                "PORT_NAME",
                "port_name",
                "NAME",
              ]);

              location = firstAvailable(attributes, [
                "country",
                "COUNTRY",
                "wpi_cc",
              ]);

              extra = [
                `UN/LOCODE: ${firstAvailable(attributes, ["unlocode", "UNLOCODE"])}`,
                `Harbour size: ${firstAvailable(attributes, ["harborsize", "HARBORSIZE"])}`,
                `Harbour type: ${firstAvailable(attributes, ["harbortype", "HARBORTYPE"])}`,
                `Channel depth: ${firstAvailable(attributes, ["chan_depth", "CHAN_DEPTH"])}`,
                `Anchorage depth: ${firstAvailable(attributes, ["anch_depth", "ANCH_DEPTH"])}`,
              ];

              source = "NGA World Port Index";
            } else if (
              layerTitle ===
              "Global Warehouses and Distribution Centres"
            ) {
              category = "Warehouse / Distribution Centre";

              name = firstAvailable(attributes, ["name"]);

              location = firstAvailable(attributes, [
                "location",
                "addr:city",
                "addr:country",
              ]);

              extra = formatWarehouseDetails(
                attributes as Record<string, string>
              );

              source = "OpenStreetMap";
            } else {
              name = firstAvailable(attributes, ["name"]);
              category = firstAvailable(attributes, ["category"]);
              location = firstAvailable(attributes, ["location"]);
              source = firstAvailable(attributes, ["source"]);

              extra = [
                `Distance: ${firstAvailable(attributes, ["distance"])}`,
                `Estimated road duration: ${firstAvailable(attributes, ["duration"])}`,
              ].filter(
                (value) => !value.includes("Not available")
              );
            }

            setSelectedDetails({
              name,
              category,
              location,
              source,
              extra,
            });
          } catch (hitError) {
            console.error(
              "ASTRA map selection error:",
              hitError
            );
          }
        });

        if (!cancelled) {
          setLoading(false);
          setError("");
        }
      } catch (initializationError) {
        console.error(
          "ASTRA ArcGIS initialization error:",
          initializationError
        );

        if (!cancelled) {
          setError(
            initializationError instanceof Error
              ? initializationError.message
              : "Unable to initialize the ASTRA map."
          );
          setLoading(false);
        }
      }
    }

    initializeMap();

    return () => {
      cancelled = true;

      clickHandle?.remove();
      extentHandle?.remove();

      warehouseAbortRef.current?.abort();

      if (warehouseTimerRef.current) {
        clearTimeout(warehouseTimerRef.current);
      }

      layersRef.current = null;
    };
  }, []);

  // Independent layer controls.
  useEffect(() => {
    if (layersRef.current) {
      layersRef.current.air.visible = airVisible;
    }
  }, [airVisible]);

  useEffect(() => {
    if (layersRef.current) {
      layersRef.current.marine.visible = marineVisible;
    }
  }, [marineVisible]);

  useEffect(() => {
    if (layersRef.current) {
      layersRef.current.airports.visible = airportsVisible;
    }
  }, [airportsVisible]);

  useEffect(() => {
    if (layersRef.current) {
      layersRef.current.seaports.visible = seaportsVisible;
    }
  }, [seaportsVisible]);

  useEffect(() => {
    if (layersRef.current) {
      layersRef.current.warehouses.visible = warehousesVisible;
    }
  }, [warehousesVisible]);

  useEffect(() => {
    if (layersRef.current) {
      layersRef.current.roads.visible = roadsVisible;
    }
  }, [roadsVisible]);

  useEffect(() => {
    if (layersRef.current) layersRef.current.weatherRain.visible = weatherRainVisible;
  }, [weatherRainVisible]);

  useEffect(() => {
    if (layersRef.current) layersRef.current.weatherWind.visible = weatherWindVisible;
  }, [weatherWindVisible]);

  useEffect(() => {
    if (layersRef.current) layersRef.current.weatherTemperature.visible = weatherTemperatureVisible;
  }, [weatherTemperatureVisible]);

  useEffect(() => {
    if (layersRef.current) layersRef.current.weatherClouds.visible = weatherCloudsVisible;
  }, [weatherCloudsVisible]);

  useEffect(() => {
    if (layersRef.current) layersRef.current.weatherStorm.visible = weatherStormVisible;
  }, [weatherStormVisible]);

  useEffect(() => {
    if (layersRef.current) layersRef.current.weatherMarine.visible = weatherMarineVisible;
  }, [weatherMarineVisible]);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
            ASTRA Intelligence System
          </p>

          <h2 className="mt-1 text-xl font-bold text-[#18384b]">
            Global Infrastructure Map
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Airports, seaports, warehouses and multimodal transport routes
          </p>
        </div>

        <span className="rounded-full bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
          LIVE EXTERNAL DATA · DEMO SHIPMENT
        </span>
      </div>

      
{/* LAYER CONTROLS */}
<div className="space-y-4 border-b border-slate-100 bg-slate-50 p-4">
  <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
    Infrastructure and transport layers
  </p>

  {/* DEFAULT TRANSPORT ROUTES */}
  <div className="flex flex-wrap gap-3">

    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-800">
      <input
        type="checkbox"
        checked={airVisible}
        onChange={(event) => setAirVisible(event.target.checked)}
        className="accent-blue-600"
      />
      ✈ Air routes
    </label>

    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">
      <input
        type="checkbox"
        checked={marineVisible}
        onChange={(event) => setMarineVisible(event.target.checked)}
        className="accent-teal-600"
      />
      🚢 Sea routes
    </label>

    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-800">
      <input
        type="checkbox"
        checked={roadsVisible}
        onChange={(event) => setRoadsVisible(event.target.checked)}
        className="accent-orange-600"
      />
      🚚 Road routes
    </label>

  </div>

  {/* PORTS AND WAREHOUSES DROPDOWN */}
  <details className="group rounded-xl border border-slate-200 bg-white">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
      <div>
        <p className="text-sm font-bold text-slate-800">
          Ports and Warehouses
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          Airports, seaports and distribution facilities
        </p>
      </div>

      <span className="text-slate-500 transition-transform group-open:rotate-180">
        ▼
      </span>
    </summary>

    <div className="space-y-3 border-t border-slate-100 px-4 py-3">

      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-blue-800">
        <input
          type="checkbox"
          checked={airportsVisible}
          onChange={(event) => setAirportsVisible(event.target.checked)}
          className="accent-blue-600"
        />
        Airports
      </label>

      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-teal-800">
        <input
          type="checkbox"
          checked={seaportsVisible}
          onChange={(event) => setSeaportsVisible(event.target.checked)}
          className="accent-teal-600"
        />
        Seaports
      </label>

      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-amber-800">
        <input
          type="checkbox"
          checked={warehousesVisible}
          onChange={(event) => setWarehousesVisible(event.target.checked)}
          className="accent-amber-600"
        />
        Warehouses
      </label>

    </div>
  </details>

  {/* WEATHER DROPDOWN */}
  <details className="group rounded-xl border border-sky-200 bg-white">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
      <div>
        <p className="text-sm font-bold text-sky-800">
          Weather
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          Weather forecast overlays
        </p>
      </div>

      <span className="text-slate-500 transition-transform group-open:rotate-180">
        ▼
      </span>
    </summary>

    <div className="grid gap-3 border-t border-slate-100 px-4 py-3 sm:grid-cols-2">
      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-sky-800">
        <input type="checkbox" checked={weatherRainVisible}
          onChange={(event) => setWeatherRainVisible(event.target.checked)}
          className="accent-sky-600" />
        🌧 Rain & Precipitation
      </label>

      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-violet-800">
        <input type="checkbox" checked={weatherWindVisible}
          onChange={(event) => setWeatherWindVisible(event.target.checked)}
          className="accent-violet-600" />
        💨 Wind
      </label>

      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-orange-800">
        <input type="checkbox" checked={weatherTemperatureVisible}
          onChange={(event) => setWeatherTemperatureVisible(event.target.checked)}
          className="accent-orange-600" />
        🌡 Temperature
      </label>

      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
        <input type="checkbox" checked={weatherCloudsVisible}
          onChange={(event) => setWeatherCloudsVisible(event.target.checked)}
          className="accent-slate-600" />
        ☁ Cloud Cover & Visibility
      </label>

      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-red-800">
        <input type="checkbox" checked={weatherStormVisible}
          onChange={(event) => setWeatherStormVisible(event.target.checked)}
          className="accent-red-600" />
        ⛈ Storm Risk
      </label>

      <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-teal-800">
        <input type="checkbox" checked={weatherMarineVisible}
          onChange={(event) => setWeatherMarineVisible(event.target.checked)}
          className="accent-teal-600" />
        🌊 Marine Conditions
      </label>

      <p className="text-xs text-slate-500 sm:col-span-2">
        Forecast overlays · Open-Meteo prototype data. Select a map marker for details.
      </p>
    </div>
  </details>

  {/* DATA STATUS */}
  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
    <span>
      {warehouseLoading
        ? "Searching warehouses..."
        : warehouseMessage}
    </span>

    <span>
      {warehouseCount} mapped warehouse facilities
    </span>

    <span className="text-sky-700">
      {weatherMessage}
    </span>
  </div>

</div>


      {/* MAP */}
      <div className="relative bg-slate-100">

        <arcgis-map
          ref={mapRef}
          basemap="osm"
          center="45, 28"
          zoom={3}
          style={{
            display: "block",
            width: "100%",
            height: "560px",
          }}
        >
          <arcgis-zoom slot="top-left"></arcgis-zoom>
        </arcgis-map>

        {loading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-100/90">
            <div className="rounded-xl bg-white px-6 py-4 text-center shadow">
              <p className="font-semibold text-[#18384b]">
                Initializing ASTRA infrastructure map...
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Connecting to global airport and seaport databases
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-x-4 top-4 z-30 rounded-xl border border-red-200 bg-white p-4 text-sm text-red-800 shadow-lg">
            <p className="font-bold">Map initialization failed</p>
            <p className="mt-1">{error}</p>
          </div>
        )}

        {/* DETAILS PANEL */}
        {selectedDetails && (
          <div className="absolute bottom-5 right-5 z-30 max-h-[75%] w-[min(360px,calc(100%-40px))] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-black shadow-2xl">

            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                  ASTRA · Infrastructure details
                </p>

                <h3 className="mt-2 text-lg font-bold text-black">
                  {selectedDetails.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDetails(null)}
                aria-label="Close details"
                className="rounded-lg px-2 py-1 text-xl font-bold text-black hover:bg-slate-100"
              >
                ×
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Infrastructure type
                </p>
                <p className="mt-1 font-semibold text-black">
                  {selectedDetails.category}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Location
                </p>
                <p className="mt-1 font-semibold text-black">
                  {selectedDetails.location}
                </p>
              </div>

              {selectedDetails.extra.map((item) => (
                <p
                  key={item}
                  className="break-words text-slate-800"
                >
                  {item}
                </p>
              ))}

              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Data source
                </p>
                <p className="mt-1 text-slate-800">
                  {selectedDetails.source}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* DATA STATUS AND LEGEND */}
      <div className="space-y-3 border-t border-slate-100 p-4">

        <div className="flex flex-wrap gap-4 text-xs text-slate-600">
          <span>🔵 Blue: Airports and air routes</span>
          <span>🟢 Teal: Seaports and marine routes</span>
          <span>🟧 Amber: Warehouses</span>
          <span>🟠 Orange: Road transfer route</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            Airports: OurAirports-derived ArcGIS service
          </span>

          <span>
            Ports: NGA World Port Index
          </span>

          <span>
            Warehouses: OpenStreetMap
          </span>
        </div>

        <p className="text-xs text-slate-400">
          Infrastructure records are externally sourced and may be incomplete.
          The illustrated shipment and vehicle positions are not live tracking.
          Road route estimates do not include live traffic.
        </p>

        <p className="text-xs font-medium text-slate-500">
          Road transfer status: {roadMessage}
        </p>
      </div>

    </section>
  );
}
