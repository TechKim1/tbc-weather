import axios from 'axios';

// ── 예시 데이터 (API 실패 시 폴백) ──────────────────────────────
function buildDemoData() {
  const DAY = ['일','월','화','수','목','금','토'];
  const icons = ['partly-cloudy','rainy','sunny','partly-cloudy','sunny','cloudy','rainy'];
  const tmxArr = [30, 28, 29, 30, 28, 26, 25];
  const tmnArr = [19, 19, 18, 20, 18, 17, 16];
  const today  = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return {
      date:    `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`,
      dayName: DAY[d.getDay()],
      dateNum: d.getDate(),
      icon:    icons[i % icons.length],
      tmx:     tmxArr[i],
      tmn:     tmnArr[i],
    };
  });
}

// ── 메인 fetch 함수 ─────────────────────────────────────────────
/**
 * Express 프록시(/api/weather)를 통해 기상청 단기예보를 가져옵니다.
 *
 * 반환: { days, isDemo, meta }
 *   days  – 오늘 포함 최대 7일 배열
 *   isDemo – API 실패 시 true
 *   meta  – 발표일/발표시각 등 디버그 정보
 */
export async function fetchWeeklyForecast(lat = 37.5665, lon = 126.9780) {
  try {
    const { data } = await axios.get('/api/weather', {
      params: { lat, lon },
      timeout: 12_000,
    });

    const days = Array.isArray(data.days) ? data.days : [];
    if (days.length === 0) throw new Error('빈 응답');

    return {
      days:   days.slice(0, 7),
      isDemo: false,
      meta:   data.meta ?? {},
    };
  } catch (err) {
    console.error('[weather] API 오류 → 예시 데이터 사용:', err.message);
    return {
      days:   buildDemoData(),
      isDemo: true,
      meta:   {},
    };
  }
}
