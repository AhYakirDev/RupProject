#!/usr/bin/env python3
# Made By AhYakir
# Interactive Realistic Globe with PySide6 + globe.gl

import sys
import json
import requests
from PySide6.QtWidgets import QApplication, QMainWindow, QVBoxLayout, QWidget, QLabel, QTextEdit
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtCore import Qt, QTimer
from PySide6.QtGui import QFont

# Backend API URL
API_BASE_URL = 'https://localhost:7137/api'

html_content = """
<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
    <meta charset="UTF-8">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            overflow: hidden;
            background-color: #000;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            direction: rtl;
        }
        #globeViz { width: 100%; height: 100vh; }
        .hover-label {
            background: rgba(0, 0, 0, 0.95);
            color: #00d9ff;
            padding: 10px 16px;
            border-radius: 8px;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            font-size: 14px;
            font-weight: bold;
            border: 2px solid #00ff9d;
            box-shadow: 0 4px 12px rgba(0,0,0,0.8);
            pointer-events: none;
        }
    </style>
    <script src="https://unpkg.com/globe.gl"></script>
</head>
<body>
    <div id="globeViz"></div>
    <script>
        const globe = Globe()
            (document.getElementById('globeViz'))
            // טקסטורות ריאליסטיות של כדור הארץ
            .globeImageUrl('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg')
            .bumpImageUrl('https://unpkg.com/three-globe/example/img/earth-topology.png')
            .backgroundImageUrl('https://unpkg.com/three-globe/example/img/night-sky.png')

            // גבולות התחלתיים של המדינות (שקוף למחצה כדי לראות את הלוויין)
            .polygonStrokeColor(() => 'rgba(255, 255, 255, 0.5)')

            // תצוגת שם המדינה ב-HOVER
            .polygonLabel(({ properties: d }) => `
                <div class="hover-label">
                    <b>${d.ADMIN || d.name}</b>
                </div>
            `)

            // אירוע לחיצה (Click) - מעביר נתונים לפייתון דרך שינוי כותרת
            .onPolygonClick(({ properties: d }) => {
                const countryName = d.ADMIN || d.name;
                document.title = "CLICKED:" + countryName;
            });

        // משתנה לשמירת המדינה שעליה העכבר נמצא כרגע
        let hoverD;

        // משיכת נתוני הגבולות (GeoJSON) וחיבור לאירוע ה-Hover
        fetch('https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson')
            .then(res => res.json())
            .then(countries => {
                globe
                    .polygonsData(countries.features)
                    // הגדרת הגובה - המדינה "קופצת" למעלה ב-Hover
                    .polygonAltitude(d => d === hoverD ? 0.06 : 0.01)
                    // הגדרת צבע המילוי - כחלחל שקוף ב-Hover, שקוף לחלוטין ברגיל
                    .polygonCapColor(d => d === hoverD ? 'rgba(70, 130, 180, 0.5)' : 'rgba(0, 0, 0, 0)')
                    // הגדרת צבע הדפנות - כחול כהה יותר ב-Hover
                    .polygonSideColor(d => d === hoverD ? 'rgba(70, 130, 180, 0.8)' : 'rgba(0, 0, 0, 0)')

                    // פונקציית ה-Hover של Globe.gl
                    .onPolygonHover(d => {
                        hoverD = d;
                        // רענון העיצוב כדי להחיל את האפקט
                        globe
                            .polygonAltitude(globe.polygonAltitude())
                            .polygonCapColor(globe.polygonCapColor())
                            .polygonSideColor(globe.polygonSideColor());
                    });
            });

        // סיבוב אוטומטי איטי
        globe.controls().autoRotate = true;
        globe.controls().autoRotateSpeed = 0.5;
    </script>
</body>
</html>
"""

class InteractiveGlobeApp(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("🌍 Interactive Globe - Globe.gl Version")
        self.setGeometry(100, 100, 1400, 900)

        # Main widget and layout
        main_widget = QWidget()
        layout = QVBoxLayout(main_widget)
        layout.setContentsMargins(0, 0, 0, 0)

        # Title
        title = QLabel("🌍 Interactive Earth Globe - Hover to see country names, Click to select")
        title.setFont(QFont("Arial", 12, QFont.Bold))
        title.setStyleSheet("background: #1a1a1a; color: #00d9ff; padding: 10px;")
        layout.addWidget(title)

        # Web view
        self.web_view = QWebEngineView()
        self.web_view.setHtml(html_content)
        layout.addWidget(self.web_view)

        # Info panel
        self.info_panel = QTextEdit()
        self.info_panel.setReadOnly(True)
        self.info_panel.setMaximumHeight(150)
        self.info_panel.setStyleSheet("""
            QTextEdit {
                background: #1a1a1a;
                color: #00d9ff;
                border: 1px solid #00ff9d;
                border-radius: 8px;
                padding: 10px;
                font-family: 'Courier New';
                font-size: 11px;
            }
        """)
        layout.addWidget(self.info_panel)

        self.setCentralWidget(main_widget)

        # Listen for JS events (country clicks)
        self.web_view.titleChanged.connect(self.handle_js_event)

        # Fetch countries from Backend
        self.countries = []
        self.fetch_countries()

    def fetch_countries(self):
        """Fetch countries from Backend API"""
        try:
            response = requests.get(f'{API_BASE_URL}/Countries', verify=False, timeout=5)
            self.countries = response.json()
            self.log(f"✅ Loaded {len(self.countries)} countries from Backend")
        except Exception as e:
            self.log(f"⚠️ Could not fetch countries: {e}")
            self.countries = []

    def handle_js_event(self, title):
        """Handle events from JavaScript (country clicks)"""
        if title.startswith("CLICKED:"):
            country_name = title.replace("CLICKED:", "")
            self.on_country_clicked(country_name)

    def on_country_clicked(self, country_name):
        """Handle country selection"""
        # Find country in Backend data
        country = next((c for c in self.countries if c.get('name') == country_name), None)

        if country:
            info = f"""
🌍 <b>{country_name}</b>

📍 Coordinates: {country.get('latitude', 'N/A')}°, {country.get('longitude', 'N/A')}°
🏛️ Capital: {country.get('capital', 'N/A')}
🗺️ Region: {country.get('region', 'N/A')}
👥 Population: {country.get('population', 'N/A'):,}
💱 Currency: {country.get('currency', 'N/A')}
🗣️ Language: {country.get('language', 'N/A')}
📏 Area: {country.get('area', 'N/A'):,} km²
            """.strip()
        else:
            info = f"⚠️ No Backend data found for {country_name}"

        self.log(info)
        self.setWindowTitle(f"Selected: {country_name}")

    def log(self, message):
        """Log message to info panel"""
        self.info_panel.setText(message)

if __name__ == "__main__":
    app = QApplication(sys.argv)
    window = InteractiveGlobeApp()
    window.show()
    sys.exit(app.exec())
