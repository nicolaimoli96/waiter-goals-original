import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function MoneyRain({ isActive }) {
  const [shouldStop, setShouldStop] = useState(false);
  
  useEffect(() => {
    if (isActive && !shouldStop) {
      const timer = setTimeout(() => {
        setShouldStop(true);
      }, 10000); // 10 seconds
      
      return () => clearTimeout(timer);
    }
  }, [isActive, shouldStop]);
  
  useEffect(() => {
    if (!isActive) {
      setShouldStop(false);
    }
  }, [isActive]);
  
  if (!isActive || shouldStop) return null;
  
  return (
    <div className="money-rain">
      {[...Array(20)].map((_, i) => (
        <div
          key={i}
          className="dollar-bill"
          style={{
            left: `${Math.random() * 100}%`,
            animationDuration: `${2 + Math.random() * 2}s`
          }}
        >
          💵
        </div>
      ))}
    </div>
  );
}

function ProgressCircle({ actual, target, predicted, color, secondaryColor, size = 150, gradId = 'main', gradId2 = 'secondary' }) {
  // Clamp values
  const safeTarget = Math.max(target, 1);
  const actualPct = Math.min(actual / safeTarget, 1);
  // const predictedPct = Math.min(predicted / safeTarget, 1);
  const stroke = 18;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  // If 100%, offset is 0 (fully closed ring)
  const actualOffset = actualPct >= 1 ? 0 : circ * (1 - actualPct);

  return (
    <svg width={size} height={size} className="progress-circle">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={color[0]} />
          <stop offset="100%" stopColor={color[1]} />
        </linearGradient>
      </defs>
      {/* Background ring */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="#d1d5db"
        strokeWidth={stroke}
        fill="none"
      />
      {/* Actual ring (main, on top) */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={`url(#${gradId})`}
        strokeWidth={stroke}
        fill="none"
        strokeDasharray={circ}
        strokeDashoffset={actualOffset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.35s' }}
      />
      {/* Center text or tick */}
      {actualPct >= 1 ? (
        <g>
          <path
            d="M50 75 L70 95 L100 55"
            fill="none"
            stroke="#4cd964"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ) : (
        <>
          <text
            x="50%"
            y="50%"
            textAnchor="middle"
            dy="-0.2em"
            fontSize="1.35rem"
            fill="#fff"
            fontWeight="bold"
            style={{ textShadow: '0 2px 8px rgba(0,0,0,0.18)' }}
          >
            {target}
          </text>
          <text
            x="50%"
            y="50%"
            textAnchor="middle"
            dy="1.3em"
            fontSize="0.85rem"
            fill="#b3b3b3"
            fontWeight="500"
          >
            Target
          </text>
        </>
      )}
    </svg>
  );
}

function CombinedRings({ items, actuals, onActualChange }) {
  // Expect up to 3 items: [outer, middle, inner]
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia('(max-width: 720px)');
    const handler = (e) => setIsMobile(e.matches);
    handler(mql);
    mql.addEventListener ? mql.addEventListener('change', handler) : mql.addListener(handler);
    return () => {
      mql.removeEventListener ? mql.removeEventListener('change', handler) : mql.removeListener(handler);
    };
  }, []);

  const size = isMobile ? 220 : 240;
  const gap = 2; // subtle separation between rings for modern look
  const stroke = 18;
  const center = size / 2;
  const outerRadius = (size - stroke) / 2;
  const middleRadius = outerRadius - (stroke + gap);
  const innerRadius = middleRadius - (stroke + gap);

  const radii = [outerRadius, middleRadius, innerRadius];

  return (
    <div className="combined-rings">
      <div className="combined-layout">
        <div className="rings-wrap">
          <svg width={size} height={size} className="combined-svg">
            <defs>
              {items.map((rec, idx) => (
                <linearGradient key={idx} id={`comboGrad${idx}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={ringColors[idx % ringColors.length].color[0]} />
                  <stop offset="100%" stopColor={ringColors[idx % ringColors.length].color[1]} />
                </linearGradient>
              ))}
              {items.map((rec, idx) => (
                <linearGradient key={`t-${idx}`} id={`trackGrad${idx}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#e5e7eb" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </linearGradient>
              ))}
            </defs>
            {items.map((rec, idx) => {
              const radius = radii[idx];
              if (!radius || radius <= 0) return null;
              const circ = 2 * Math.PI * radius;
              const target = Math.max(rec.target_quantity, 1);
              const predicted = Math.round(rec.predicted_quantity);
              const actual = actuals[idx] !== undefined ? Number(actuals[idx]) : predicted;
              const pct = Math.min(actual / target, 1);
              const dashoffset = pct >= 1 ? 0 : circ * (1 - pct);
              return (
                <g key={idx}>
                  <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={`url(#trackGrad${idx})`}
                    strokeWidth={stroke}
                    fill="none"
                  />
                  <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={`url(#comboGrad${idx})`}
                    strokeWidth={stroke}
                    fill="none"
                    strokeDasharray={circ}
                    strokeDashoffset={dashoffset}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.35s' }}
                    transform={`rotate(-90 ${center} ${center})`}
                  />
                </g>
              );
            })}
          </svg>
        </div>
        <div className="actuals-stack">
          {items.map((rec, idx) => {
            const color = ringColors[idx % ringColors.length].color[1];
            const actualVal = actuals[idx] !== undefined ? Number(actuals[idx]) : Math.round(rec.predicted_quantity);
            return (
              <div className="actual-item" key={idx}>
                <span className="actual-value" style={{ color }}>{actualVal}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="legend">
        {items.map((rec, idx) => {
          const gradient = `linear-gradient(135deg, ${ringColors[idx % ringColors.length].color[0]}, ${ringColors[idx % ringColors.length].color[1]})`;
          return (
            <div className="legend-item" key={idx}>
              <span className="legend-swatch" style={{ background: gradient }}></span>
              <div className="legend-texts">
                <div className="legend-title-inline">
                  <span className="legend-cat">{rec.category}</span>
                  <span className="legend-target-label">Target:</span>
                  <span className="legend-target-number">{rec.target_quantity}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const ringColors = [
  {
    color: ['#06b6d4', '#3b82f6'],
    secondary: ['#22d3ee', '#06b6d4'],
  },
  {
    color: ['#f97316', '#f43f5e'],
    secondary: ['#f59e0b', '#fb7185'],
  },
  {
    color: ['#f7971e', '#ffd200'],
    secondary: ['#f9a825', '#ffeb3b'],
  },
];

function App() {
  const [day, setDay] = useState('Mon');
  const [session, setSession] = useState('Lunch');
  const [weather, setWeather] = useState('Rain');
  const [waiter, setWaiter] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState(null);
  const [actuals, setActuals] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [waiters, setWaiters] = useState([]);
  const [showBottomActuals, setShowBottomActuals] = useState(false);

  const isProduction = process.env.NODE_ENV === 'production';
  const baseUrl = isProduction 
    ? 'https://waiter-backend-futa.onrender.com'
    : 'http://localhost:5000';

  useEffect(() => {
    const fetchWaiters = async () => {
      try {
        const response = await axios.get(`${baseUrl}/api/waiters`);
        setWaiters(response.data.waiters);
        if (response.data.waiters.length > 0) {
          setWaiter(response.data.waiters[0]);
        }
      } catch (err) {
        console.error('Error fetching waiters:', err);
      }
    };
    fetchWaiters();
  }, [baseUrl]);

  const allTargetsReached = recommendations.length > 0 && 
    recommendations.slice(0, 3).every((rec, idx) => {
      const actual = actuals[idx] !== undefined ? Number(actuals[idx]) : Math.round(rec.predicted_quantity);
      return actual >= rec.target_quantity;
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setRecommendations([]);
    setActuals({});
    try {
      const response = await axios.post(`${baseUrl}/api/recommend-categories`, {
        day,
        session,
        weather,
        waiter,
      });
      setRecommendations(response.data.recommendations);
      setSidebarOpen(false);
    } catch (err) {
      setError('Error fetching recommendations: ' + err.message);
      alert(error);
    }
  };

  const handleActualChange = (idx, value) => {
    setActuals((prev) => ({ ...prev, [idx]: value }));
  };

  return (
    <div className="App">
      <MoneyRain isActive={allTargetsReached} />
      <header className="App-header">
        <div className="card">
          {recommendations.length > 0 && (
            <div className="triple-ring-panel">
              <div className="panel-header">
                <div className="panel-title">Micro Goals</div>
                <div className="panel-subtitle">{day} · {session} · {waiter || '—'}</div>
                <div className="panel-icon" aria-label={weather} title={weather}>
                  {weather === 'Sunny' && '☀️'}
                  {weather === 'Cloud' && '☁️'}
                  {weather === 'Rain' && '🌧️'}
                  {weather === 'Wind' && '💨'}
                </div>
              </div>
              <CombinedRings
                items={recommendations.slice(0, 3)}
                actuals={actuals}
                onActualChange={handleActualChange}
              />
              <button className="bottom-actuals-toggle" onClick={() => setShowBottomActuals(v => !v)}>
                {showBottomActuals ? 'Hide Inputs' : 'Show Inputs'}
              </button>
              {showBottomActuals && (
                <div className="bottom-actuals-panel">
                  <div className="bottom-actuals-title">Actuals (Demo)</div>
                  <div className="bottom-actuals-grid">
                    {recommendations.slice(0, 3).map((rec, idx) => {
                      const predictedInt = Math.round(rec.predicted_quantity);
                      const color = ringColors[idx % ringColors.length].color[1];
                      return (
                        <div className="bottom-actuals-item" key={idx}>
                          <div className="bottom-actuals-label" style={{ color }}>{rec.category}</div>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            className="actual-input"
                            value={actuals[idx] ?? predictedInt}
                            onChange={e => {
                              const val = e.target.value;
                              if (val === '' || /^\d+$/.test(val)) {
                                handleActualChange(idx, val === '' ? '' : parseInt(val, 10));
                              }
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        <button 
          className="sidebar-toggle"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          <span className="sidebar-toggle-icon">{sidebarOpen ? '✕' : '⚙️'}</span>
          <span className="sidebar-toggle-text">Your Goals</span>
        </button>

        <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-content">
            <form onSubmit={handleSubmit}>
              <h1>Settings</h1>
              <div className="form-group">
                <label>Day:</label>
                <select value={day} onChange={(e) => setDay(e.target.value)}>
                  <option value="Mon">Mon</option>
                  <option value="Tue">Tue</option>
                  <option value="Wed">Wed</option>
                  <option value="Thu">Thu</option>
                  <option value="Fri">Fri</option>
                  <option value="Sat">Sat</option>
                  <option value="Sun">Sun</option>
                </select>
              </div>
              <div className="form-group">
                <label>Session:</label>
                <select value={session} onChange={(e) => setSession(e.target.value)}>
                  <option value="Lunch">Lunch</option>
                  <option value="Dinner">Dinner</option>
                </select>
              </div>
              <div className="form-group">
                <label>Weather:</label>
                <select value={weather} onChange={(e) => setWeather(e.target.value)}>
                  <option value="Rain">Rain</option>
                  <option value="Wind">Wind</option>
                  <option value="Cloud">Cloud</option>
                  <option value="Sunny">Sunny</option>
                </select>
              </div>
              <div className="form-group">
                <label>Waiter:</label>
                <select value={waiter} onChange={(e) => setWaiter(e.target.value)}>
                  {waiters.map((w, idx) => (
                    <option key={idx} value={w}>{w}</option>
                  ))}
                </select>
              </div>
              <button type="submit">Get Recommendations</button>
              {error && <p className="error">{error}</p>}
            </form>
          </div>
        </div>

        {sidebarOpen && (
          <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>
        )}
      </header>
    </div>
  );
}

export default App;