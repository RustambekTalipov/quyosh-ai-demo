<div align="center">
  <h1>☀️ QuyoshAI - Solar Energy Potential Platform</h1>
  <p>An intelligent platform for analyzing solar panel installation potential in Uzbekistan using Computer Vision and Satellite Imagery.</p>
</div>

## 🚀 About The Project

**QuyoshAI** is an AI-powered SaaS platform designed to accelerate the adoption of renewable energy in Uzbekistan. By leveraging satellite imagery and computer vision, we help homeowners and businesses instantly calculate the physical and financial potential of installing solar panels on their roofs.

> **Note to Judges/Investors:** Due to Intellectual Property (IP) protection, the core Machine Learning engine (Computer Vision algorithms, Mean Shift Segmentation, Flood Fill, and PostGIS database integrations) is hosted in a separate **Private Repository**. This repository contains the Frontend application to demonstrate our coding standards and UI/UX capabilities.

### 🌟 Key Features

- **Automated Roof Detection:** Users simply click on their building on the map, and the system automatically segments the roof geometry.
- **Solar Insolation Data:** Integration with **NASA POWER API** to fetch real-time solar irradiance data for specific coordinates in Uzbekistan.
- **Financial Analytics:** Calculates estimated annual yield (kWh), area (sq.m.), and factors in temperature penalties and soiling losses.
- **Interactive UI:** A modern, responsive interface built with React and interactive mapping tools.

## 🛠 Built With

### Frontend (Open Source in this Repo)
- React.js & TypeScript
- Vite for lightning-fast builds
- Tailwind CSS / Vanilla CSS for styling
- Google Maps JavaScript API for interactive satellite mapping

### Backend & ML Engine (Private Core)
- Python & FastAPI (High-performance async API)
- OpenCV (Computer Vision for image segmentation)
- NumPy & Shapely (Geospatial math and polygon processing)
- SQLAlchemy & PostGIS (Geospatial database for saving analytical history)

## 📸 Platform Preview

*The user interacts with a satellite map, selects a building, and the ML engine calculates the exact polygon and solar potential.*

## 🤝 The Team

- **CEO & Founder:** Business Strategy & Partnerships
- **CTO / Lead AI Engineer:** Computer Vision & Backend Architecture
- **CPO / Frontend Developer:** UI/UX & Product Design

---
<div align="center">
  <i>Building a greener future for Uzbekistan. 🇺🇿</i>
</div>
