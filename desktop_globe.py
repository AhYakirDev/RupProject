#!/usr/bin/env python3
# Made By AhYakir
# Desktop Globe Viewer with PySide6 and globe.gl

import sys
import json
import requests
from PySide6.QtWidgets import QApplication, QMainWindow, QVBoxLayout, QWidget, QLabel
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtCore import Qt, QTimer
from PySide6.QtGui import QFont

# Backend API URL
API_BASE_URL = 'https://localhost:7137/api'

class GlobeViewer(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("🌍 Advanced Globe Viewer - Interactive 3D Earth")
        self.resize(1400, 900)

        # Main widget
        main_widget = QWidget()
        layout = QVBoxLayout(main_widget)
        layout.setContentsMargins(0, 0, 0, 0)

        # Title
        title = QLabel("🌍 Interactive Earth Globe - Click on any country to see details")
        title.setFont(QFont("Arial", 12, QFont.Bold))
        layout.addWidget(title)

        # Web view
        self.web_view = QWebEngineView()
        layout.addWidget(self.web_view)

        self.setCentralWidget(main_widget)

        # Load the globe
        self.load_globe()

        # Connect title change to country click event
        self.web_view.titleChanged.connect(self.on_country_selected)

    def load_globe(self):
        """Load the globe.gl HTML"""
        html_content = """
        <!DOCTYPE html>
        <html lang="he" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>🌍 Globe Viewer</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body {
                    background-color: #000;
                    font-family: Arial, sans-serif;
                    overflow: hidden;
                    direction: rtl;
                }
                #globeViz {
                    width: 100%;
                    height: 100vh;
                }
                #info-panel {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: rgba(0, 0, 0, 0.95);
                    color: #00d9ff;
                    padding: 20px;
                    border-radius: 10px;
                    border: 2px solid #00ff9d;
                    max-width: 350px;
                    z-index: 1000;
                    font-size: 14px;
                    max-height: 70vh;
                    overflow-y: auto;
                }
                #info-panel h2 {
                    color: #00ff9d;
                    margin-bottom: 10px;
                    font-size: 18px;
                }
                #info-panel p {
                    margin: 8px 0;
                    line-height: 1.5;
                }
                .label { font-weight: bold; color: #00d9ff; }
            </style>
            <script src="https://unpkg.com/globe.gl"></script>
        </head>
        <body>
            <div id="globeViz"></div>
            <div id="info-panel" style="display: none;">
                <h2 id="country-name"></h2>
                <p><span class="label">בירה:</span> <span id="country-capital"></span></p>
                <p><span class="label">אזור:</span> <span id="country-region"></span></p>
                <p><span class="label">אוכלוסיה:</span> <span id="country-population"></span></p>
                <p><span class="label">מטבע:</span> <span id="country-currency"></span></p>
                <p><span class="label">שפה:</span> <span id="country-language"></span></p>
                <p><span class="label">שטח:</span> <span id="country-area"></span></p>
            </div>

            <script>
                // Countries from Backend (will be injected)
                const countries = %COUNTRIES_JSON%;

                const globe = Globe()
                    (document.getElementById('globeViz'))
                    .globeImageUrl('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg')
                    .bumpImageUrl('https://unpkg.com/three-globe/example/img/earth-topology.png')
                    .backgroundImageUrl('https://unpkg.com/three-globe/example/img/night-sky.png')

                    // Country borders
                    .polygonAltitude(0.01)
                    .polygonCapColor(() => 'rgba(0, 0, 0, 0)')
                    .polygonSideColor(() => 'rgba(0, 0, 0, 0)')
                    .polygonStrokeColor(() => 'rgba(255, 255, 255, 0.2)')
                    .polygonLabel(({ properties: d }) => {
                        const name = d.ADMIN || d.name || 'Unknown';
                        return `<div style="background: rgba(0,0,0,0.9); color: #00d9ff; padding: 5px; border-radius: 5px; font-family: Arial; font-weight: bold; border: 1px solid #00ff9d;">${name}</div>`;
                    })
                    .onPolygonClick(polygon => {
                        const countryName = polygon.properties.ADMIN || polygon.properties.name;
                        document.title = countryName;
                    });

                // Load country borders
                fetch('https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson')
                    .then(res => res.json())
                    .then(data => {
                        globe.polygonsData(data.features);
                    })
                    .catch(err => console.error('Failed to load borders:', err));

                // Add country points
                const points = countries
                    .filter(c => c.latitude && c.longitude)
                    .map(c => ({
                        lat: c.latitude,
                        lng: c.longitude,
                        size: 0.5,
                        color: getColor(c.region),
                        country: c
                    }));

                globe.pointsData(points)
                    .pointColor(d => d.color)
                    .pointRadius(() => 0.2)
                    .pointLabel(d => d.country.name)
                    .onPointClick(d => {
                        showCountryInfo(d.country);
                    });

                // Auto rotate
                globe.controls().autoRotate = true;
                globe.controls().autoRotateSpeed = 0.5;

                function getColor(region) {
                    const colors = {
                        'Asia': '#ff6b6b',
                        'Europe': '#4ecdc4',
                        'Africa': '#ffe66d',
                        'Americas': '#95e1d3',
                        'Oceania': '#c7ceea'
                    };
                    return colors[region] || '#00d9ff';
                }

                function showCountryInfo(country) {
                    document.getElementById('country-name').textContent = country.name;
                    document.getElementById('country-capital').textContent = country.capital || 'N/A';
                    document.getElementById('country-region').textContent = country.region || 'N/A';
                    document.getElementById('country-population').textContent = (country.population || 0).toLocaleString('he-IL');
                    document.getElementById('country-currency').textContent = country.currency || 'N/A';
                    document.getElementById('country-language').textContent = country.language || 'N/A';
                    document.getElementById('country-area').textContent = (country.area || 0).toLocaleString('he-IL') + ' km²';
                    document.getElementById('info-panel').style.display = 'block';
                    document.title = country.name;
                }
            </script>
        </body>
        </html>
        """

        # Fetch countries from Backend
        try:
            response = requests.get(f'{API_BASE_URL}/Countries', verify=False, timeout=5)
            countries = response.json()
            countries_json = json.dumps(countries)
            html_content = html_content.replace('%COUNTRIES_JSON%', countries_json)
        except Exception as e:
            print(f"❌ Error fetching countries: {e}")
            countries_json = json.dumps([])
            html_content = html_content.replace('%COUNTRIES_JSON%', countries_json)

        self.web_view.setHtml(html_content)

    def on_country_selected(self, title):
        """Handle country selection from globe"""
        if title and title not in ["", "🌍 Globe Viewer", "about:blank"]:
            print(f"✅ Selected: {title}")

if __name__ == '__main__':
    app = QApplication(sys.argv)
    window = GlobeViewer()
    window.show()
    sys.exit(app.exec())
