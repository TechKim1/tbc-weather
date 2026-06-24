import React, { Component, Suspense, lazy } from 'react';
import './DayCard.css';

/* ── 3D 아이콘 lazy import ─────────────────────────────────────── */
const SunIcon     = lazy(() => import('./icons/SunIcon'));
const CloudyIcon  = lazy(() => import('./icons/CloudyIcon'));
const OvercastIcon= lazy(() => import('./icons/OvercastIcon'));
const RainIcon    = lazy(() => import('./icons/RainIcon'));
const SnowIcon    = lazy(() => import('./icons/SnowIcon'));

/* ── WebGL 실패 시 이모지 폴백 ─────────────────────────────────── */
const EMOJI = {
  'sunny':         '☀️',
  'partly-cloudy': '⛅',
  'cloudy':        '☁️',
  'rainy':         '🌧️',
  'sleet':         '🌨️',
  'snowy':         '❄️',
};

class IconErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { err: false }; }
  static getDerivedStateFromError() { return { err: true }; }
  render() {
    if (this.state.err) {
      return <div className="icon-emoji">{this.props.fallback}</div>;
    }
    return this.props.children;
  }
}

/* ── 아이콘 선택 ────────────────────────────────────────────────── */
function WeatherIcon({ type }) {
  switch (type) {
    case 'sunny':        return <SunIcon />;
    case 'partly-cloudy':return <CloudyIcon />;
    case 'cloudy':       return <OvercastIcon />;
    case 'rainy':
    case 'sleet':        return <RainIcon />;
    case 'snowy':        return <SnowIcon />;
    default:             return <SunIcon />;
  }
}

/* ── 카드 컴포넌트 ──────────────────────────────────────────────── */
export default function DayCard({ day, isToday }) {
  const emoji = EMOJI[day.icon] ?? '🌤';

  return (
    <article className={`day-card${isToday ? ' today' : ''}`}>
      {/* 요일 + 날짜 */}
      <header className="day-header">
        <span className="day-name">{day.dayName}</span>
        <span className="day-date">({day.dateNum})</span>
      </header>

      {/* 3D 날씨 아이콘 */}
      <div className="icon-wrap" aria-label={day.icon}>
        <IconErrorBoundary fallback={emoji}>
          <Suspense fallback={<div className="icon-emoji">{emoji}</div>}>
            <WeatherIcon type={day.icon} />
          </Suspense>
        </IconErrorBoundary>
      </div>

      {/* 기온 */}
      <div className="temp-row">
        <span className="temp-high">
          {day.tmx != null ? `${day.tmx}°` : '--'}
        </span>
        <span className="temp-div">╱</span>
        <span className="temp-low">
          {day.tmn != null ? `${day.tmn}°` : '--'}
        </span>
      </div>
    </article>
  );
}
