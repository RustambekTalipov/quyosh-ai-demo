import { useState } from 'react';
import { Activity, Sun, Zap, Wind, Loader2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import SolarMap from './components/SolarMap';

interface Point {
  lat: number;
  lng: number;
}

interface CalcResult {
  area_sqm: number;
  insolation_kwh_m2: number;
  temperature_penalty_percent: number;
  soiling_loss_percent: number;
  estimated_annual_yield_kwh: number;
  monthly_chart: { name: string; kwh: number }[];
}

function App() {
  const [showExisting, setShowExisting] = useState(true);
  const [showPotential, setShowPotential] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CalcResult | null>(null);
  const [detectedPolygon, setDetectedPolygon] = useState<Point[] | null>(null);

  const handlePolygonDrawn = async (polygon: Point[]) => {
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiUrl}/api/v1/calculate-potential`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ polygon })
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      console.error("Calculation failed", e);
    } finally {
      setLoading(false);
    }
  };

  const handleAutoDetect = async (data: { imageUrl: string, centerLat: number, centerLng: number, zoom: number }) => {
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiUrl}/api/v1/auto-detect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_url: data.imageUrl,
          center_lat: data.centerLat,
          center_lng: data.centerLng,
          zoom: data.zoom
        })
      });
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const mlData = await res.json();
      
      if (mlData.polygons && mlData.polygons.length > 0) {
        setDetectedPolygon(mlData.polygons[0]);
        // Automatically calculate potential for the first detected polygon
        await handlePolygonDrawn(mlData.polygons[0]);
      } else {
        alert("ИИ не нашел подходящих крыш в центре экрана.");
        setLoading(false);
      }
    } catch (e) {
      console.error("Auto-detect failed", e);
      alert("Ошибка ИИ. Убедитесь, что сервер ML запущен.");
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      {/* Glassmorphism Sidebar */}
      <motion.div 
        className="sidebar"
        initial={{ x: -400 }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', stiffness: 100 }}
      >
        <div className="sidebar-header">
          <div className="logo-container">
            <Sun className="logo-icon" size={32} />
            <div>
              <div className="logo-title">QuyoshAI</div>
              <div className="logo-subtitle">ИИ Анализ Солнечного Потенциала • UZ</div>
            </div>
          </div>
        </div>

        {/* Dynamic Results Area */}
        <AnimatePresence mode="wait">
          {!result && !loading && (
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="empty-state"
            >
              <div className="instructions">
                1. Наведите <strong>центр экрана</strong> на нужный дом.<br/><br/>
                2. Нажмите кнопку <strong>Авто-Поиск Крыши (ИИ)</strong>.<br/><br/>
                3. Система выделит здание и рассчитает его энергопотенциал через NASA API.
              </div>
            </motion.div>
          )}

          {loading && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="loading-state"
            >
              <Loader2 className="spinner" size={32} />
              <p>Анализ геометрии, работа ИИ и загрузка данных NASA...</p>
            </motion.div>
          )}

          {result && !loading && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="result-container"
            >
              <div className="stats-grid">
                <div className="stat-card">
                  <Activity className="stat-icon" size={24} />
                  <div className="stat-value">{result.area_sqm}</div>
                  <div className="stat-label">Площадь (м²)</div>
                </div>
                <div className="stat-card">
                  <Zap className="stat-icon" size={24} />
                  <div className="stat-value">{result.estimated_annual_yield_kwh}</div>
                  <div className="stat-label">Годовая Выработка (кВт·ч)</div>
                </div>
              </div>

              <div className="chart-container">
                <div className="control-heading">Прогноз Месячной Выработки</div>
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={result.monthly_chart} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorKwh" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={10} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)' }}
                      itemStyle={{ color: '#38bdf8' }}
                    />
                    <Area type="monotone" dataKey="kwh" stroke="#38bdf8" fillOpacity={1} fill="url(#colorKwh)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Climate Info */}
              <div className="climate-info">
                <div className="climate-header">
                  <Wind size={14} /> Применены климатические поправки (Узбекистан)
                </div>
                <div className="climate-stats">
                  <div className="c-stat">
                    <span className="c-label">Потеря (Нагрев)</span>
                    <span className="c-val warning">-{result.temperature_penalty_percent}%</span>
                  </div>
                  <div className="c-stat">
                    <span className="c-label">Потеря (Пыль)</span>
                    <span className="c-val warning">-{result.soiling_loss_percent}%</span>
                  </div>
                  <div className="c-stat">
                    <span className="c-label">Инсоляция</span>
                    <span className="c-val">{result.insolation_kwh_m2} кВт·ч/м²</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Map Area */}
      <div className="map-container">
        <SolarMap 
          showExisting={showExisting} 
          showPotential={showPotential} 
          onPolygonDrawn={handlePolygonDrawn}
          onAutoDetectRequested={handleAutoDetect}
          detectedPolygon={detectedPolygon}
        />
      </div>
    </div>
  );
}

export default App;
