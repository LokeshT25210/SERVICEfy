package com.servify.util;

import java.util.Map;

/**
 * Shared city/area coordinates and Haversine distance calculation helper.
 */
public final class GeoHelper {

    private static final Map<String, double[]> CITY_COORDS = Map.of(
        "vijayawada", new double[]{16.5062, 80.6480},
        "hyderabad", new double[]{17.3850, 78.4867},
        "visakhapatnam", new double[]{17.6868, 83.2185},
        "bengaluru", new double[]{12.9716, 77.5946},
        "chennai", new double[]{13.0827, 80.2707},
        "pune", new double[]{18.5204, 73.8567}
    );

    private static final Map<String, double[]> AREA_COORDS = Map.of(
        "benz circle", new double[]{16.4997, 80.6569},
        "patamata", new double[]{16.4958, 80.6625},
        "gurunanak colony", new double[]{16.5062, 80.6580},
        "moghalrajpuram", new double[]{16.5125, 80.6378},
        "auto nagar", new double[]{16.4892, 80.6780},
        "madhapur", new double[]{17.4486, 78.3908},
        "mvp colony", new double[]{17.7418, 83.3324},
        "indiranagar", new double[]{12.9784, 77.6408}
    );

    private GeoHelper() {}

    public static double[] resolveCoordinates(String city, String area) {
        if (area != null) {
            double[] areaMatch = AREA_COORDS.get(area.trim().toLowerCase());
            if (areaMatch != null) return areaMatch;
        }
        if (city != null) {
            double[] cityMatch = CITY_COORDS.get(city.trim().toLowerCase());
            if (cityMatch != null) return cityMatch;
        }
        return new double[]{16.5062, 80.6480};
    }

    public static double distanceKm(double lat1, double lon1, double lat2, double lon2) {
        final double r = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
            + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
            * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}
