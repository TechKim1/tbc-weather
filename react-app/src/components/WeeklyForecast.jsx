import React, { useState, useEffect, useCallback } from 'react';
import DayCard from './DayCard';
import { fetchWeeklyForecast } from '../api/weather';
import './WeeklyForecast.css';

export default function WeeklyForecast({ lat, lon, locationName }) {
  const [days,    setDays]    = useState(null);
  const [isDemo,  setIsDemo]  = useState(false);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [meta,    setMeta]    = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchWeeklyForecast(lat, lon);
    setDays(result.days);
    setIsDemo(result.isDemo);
    setMeta(result.meta);
    if (result.isDemo) setError('날씨 서버에 연결하지 못했습니다. 예시 데이터를 표시합니다.');
    setLoading(false);
  }, [lat, lon]);

  useEffect(() => { load(); }, [load]);

  /* ── 로딩 ── */
  if (loading) {
    return (
      <div className="forecast-loading">
        <div className="spinner" aria-label="로딩 중" />
        <p>날씨를 불러오는 중…</p>
      </div>
    );
  }

  /* ── 패널 ── */
  return (
    <div className="forecast-wrapper">
      <div className="weekly-forecast">
        {/* 헤더 */}
        <div className="forecast-header">
          <h1 className="forecast-title">주간 날씨</h1>
          <span className="forecast-subtitle">({locationName} ℃)</span>
        </div>

        {/* 에러 배너 */}
        {error && (
          <div className="forecast-error" role="alert">⚠ {error}</div>
        )}

        {/* 날짜 카드 행 */}
        <div
          className="cards-row"
          style={{ gridTemplateColumns: `repeat(${days.length}, 1fr)` }}
        >
          {days.map((day, i) => (
            <DayCard key={day.date} day={day} isToday={i === 0} />
          ))}
        </div>

        {/* 발표 정보 */}
        {!isDemo && meta?.baseDate && (
          <p className="forecast-meta">
            {meta.baseDate.slice(0,4)}.{meta.baseDate.slice(4,6)}.{meta.baseDate.slice(6,8)}&nbsp;
            {meta.baseTime} 발표
          </p>
        )}
      </div>
    </div>
  );
}
