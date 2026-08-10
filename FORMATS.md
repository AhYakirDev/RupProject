# Formats and Specifications

## Project Overview
RupProject - Travel & Cultural Exchange Platform

---

## Frontend Structure
**Created:** 2026-08-08

### Technology Stack
- **Server:** Python Flask
- **UI:** HTML5, CSS3, JavaScript (Vanilla)
- **Styling Framework:** Bootstrap (CDN)
- **API Communication:** Fetch API
- **Backend:** ASP.NET Core (separate - not modified)

### Frontend Features (Planned)
1. **Navigation Bar** - Site navigation
2. **Home Page** - Landing page
3. **Authentication** - Login/Register
4. **Countries** - List and browse countries
5. **Country Details** - Single country view
6. **User Profile** - User information and settings
7. **Visited/Want to Visit** - Personal collections
8. **Posts** - User posts and feed
9. **Quiz** - Interactive quiz feature
10. **Admin Panel** - Admin management interface

### File Structure
```
Frontend/
├── app.py          - Flask server
├── index.html      - Main HTML file
├── style.css       - All CSS styling
├── script.js       - All JavaScript logic
└── config.js       - Configuration constants
```

### API Integration
- **Base URL:** `https://localhost:7137/api` (configurable in config.js)
- **Method:** Fetch API calls from script.js
- **Backend:** ASP.NET Core (unchanged)

---

## Status
✅ Initial setup created - Basic skeleton files with minimal content
- [ ] Full feature implementation (pending)
- [ ] Styling refinement (pending)
- [ ] API integration completion (pending)
