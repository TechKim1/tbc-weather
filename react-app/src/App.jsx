import React from 'react';
import WeeklyForecast from './components/WeeklyForecast';

export default function App() {
  return (
    <div className="app">
      <WeeklyForecast lat={37.5665} lon={126.9780} locationName="서울" />
    </div>
  );
}
