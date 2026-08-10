const API_BASE_URL = 'https://localhost:7137/api';
const FLASK_URL = 'https://localhost:7137';

const GROQ_API_KEY = 'addKEy';

const FEATURES = {
    ENABLE_QUIZ: true,
    ENABLE_COMMUNITY: true,
    ENABLE_JOURNEY: true,
    ENABLE_PROFILE: true,
    ENABLE_AI_ADVISOR: true
};

const API_TIMEOUT = 5000;

const GLOBE_SETTINGS = {
    ROTATION_SPEED_X: 0.0001,
    ROTATION_SPEED_Y: 0.0002,
    POINT_SCALE: 0.08
};

const GLOBE_COUNTRIES = {
    'Israel': { lat: 31.0461, lng: 34.8516, color: '#ff0000' },
    'United States': { lat: 37.0902, lng: -95.7129, color: '#ff3300' },
    'Canada': { lat: 56.1304, lng: -106.3468, color: '#ff6600' },
    'Mexico': { lat: 23.6345, lng: -102.5528, color: '#ff9900' },
    'Brazil': { lat: -14.2350, lng: -51.9253, color: '#ffcc00' },
    'Argentina': { lat: -38.4161, lng: -63.6167, color: '#ffff00' },
    'United Kingdom': { lat: 55.3781, lng: -3.4360, color: '#ccff00' },
    'France': { lat: 46.2276, lng: 2.2137, color: '#99ff00' },
    'Germany': { lat: 51.1657, lng: 10.4515, color: '#66ff00' },
    'Italy': { lat: 41.8719, lng: 12.5674, color: '#33ff00' },
    'Spain': { lat: 40.4637, lng: -3.7492, color: '#00ff00' },
    'Russia': { lat: 61.5240, lng: 105.3188, color: '#00ff33' },
    'China': { lat: 35.8617, lng: 104.1954, color: '#00ff66' },
    'India': { lat: 20.5937, lng: 78.9629, color: '#00ff99' },
    'Japan': { lat: 36.2048, lng: 138.2529, color: '#00ffcc' },
    'Australia': { lat: -25.2744, lng: 133.7751, color: '#00ffff' },
    'South Africa': { lat: -30.5595, lng: 22.9375, color: '#00ccff' },
    'Egypt': { lat: 26.8206, lng: 30.8025, color: '#0099ff' },
    'Thailand': { lat: 15.8700, lng: 100.9925, color: '#0066ff' },
    'Vietnam': { lat: 14.0583, lng: 108.2772, color: '#0033ff' },
    'Indonesia': { lat: -0.7893, lng: 113.9213, color: '#0000ff' },
    'Netherlands': { lat: 52.1326, lng: 5.2913, color: '#3300ff' },
    'Switzerland': { lat: 46.8182, lng: 8.2275, color: '#6600ff' },
    'Austria': { lat: 47.5162, lng: 14.5501, color: '#9900ff' },
    'Greece': { lat: 39.0742, lng: 21.8243, color: '#cc00ff' },
    'Portugal': { lat: 39.3999, lng: -8.2245, color: '#ff00ff' },
    'Ireland': { lat: 53.4129, lng: -8.2439, color: '#ff00cc' },
    'Poland': { lat: 51.9194, lng: 19.1451, color: '#ff0099' },
    'Turkey': { lat: 38.9637, lng: 35.2433, color: '#ff0066' },
    'Saudi Arabia': { lat: 23.8859, lng: 45.0792, color: '#ff0033' },
    'United Arab Emirates': { lat: 23.4241, lng: 53.8478, color: '#ff6633' },
    'South Korea': { lat: 35.9078, lng: 127.7669, color: '#ffff33' },
    'Singapore': { lat: 1.3521, lng: 103.8198, color: '#33ff99' },
    'Malaysia': { lat: 4.2105, lng: 101.6964, color: '#00ffff' },
    'Philippines': { lat: 12.8797, lng: 121.7740, color: '#33ccff' },
    'Pakistan': { lat: 30.3753, lng: 69.3451, color: '#3366ff' },
    'Bangladesh': { lat: 23.6850, lng: 90.3563, color: '#6633ff' },
    'Sri Lanka': { lat: 7.8731, lng: 80.7718, color: '#9933ff' },
    'Kenya': { lat: -0.0236, lng: 37.9062, color: '#ff33ff' },
    'Nigeria': { lat: 9.0820, lng: 8.6753, color: '#ff3366' },
    'Ethiopia': { lat: 9.1450, lng: 40.4897, color: '#ffff99' },
    'Morocco': { lat: 31.7917, lng: -7.0926, color: '#99ff99' },
    'Chile': { lat: -35.6751, lng: -71.5430, color: '#99ffff' },
    'Colombia': { lat: 4.5709, lng: -74.2973, color: '#99ccff' },
    'Peru': { lat: -9.1900, lng: -75.0152, color: '#9999ff' },
    'Venezuela': { lat: 6.4238, lng: -66.5897, color: '#cc99ff' },
    'New Zealand': { lat: -40.9006, lng: 174.8860, color: '#ff99ff' },
    'Norway': { lat: 60.4720, lng: 8.4689, color: '#ff99cc' },
    'Sweden': { lat: 60.1282, lng: 18.6435, color: '#ffcc99' },
    'Finland': { lat: 61.9241, lng: 25.7482, color: '#ccffcc' },
};

