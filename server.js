'use strict';
require('dotenv').config();

const express = require('express');
const https   = require('https');
const path    = require('path');

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

// ─── helpers ───────────────────────────────────────────────────────────────

/** Return the most-recent valid 기상청 단기예보 base_date / base_time (KST). */
function getBaseDateTime() {
  const KST_MS = 9 * 3600 * 1000;
  const now    = new Date(Date.now() + KST_MS);   // fake UTC as KST

  const hh = now.getUTCHours();
  const mm = now.getUTCMinutes();
  const yy = now.getUTCFullYear();
  const mo = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');

  // 발표시각 목록 (UTC 기준 아님 – 이미 KST로 변환됨)
  const BASES = [2, 5, 8, 11, 14, 17, 20, 23];

  let baseHour = -1;
  for (let i = BASES.length - 1; i >= 0; i--) {
    // 발표 후 10 분 이상 지나야 데이터 완성
    if (hh > BASES[i] || (hh === BASES[i] && mm >= 10)) {
      baseHour = BASES[i];
      break;
    }
  }

  if (baseHour === -1) {
    // 아직 02:10 이전 → 전날 23:00 사용
    const yd = new Date(Date.now() + KST_MS - 86400000);
    return {
      baseDate: `${yd.getUTCFullYear()}${String(yd.getUTCMonth()+1).padStart(2,'0')}${String(yd.getUTCDate()).padStart(2,'0')}`,
      baseTime: '2300'
    };
  }

  return {
    baseDate: `${yy}${mo}${dd}`,
    baseTime: String(baseHour).padStart(2, '0') + '00'
  };
}

/** 위경도 → 기상청 격자 좌표 (Lambert Conformal Conic) */
function latLonToGrid(lat, lon) {
  const RE = 6371.00877, GRID = 5.0;
  const D  = Math.PI / 180;
  const SLAT1 = 30 * D, SLAT2 = 60 * D;
  const OLON  = 126 * D, OLAT = 38 * D;
  const XO = 43, YO = 136;

  const re = RE / GRID;
  const sn = Math.log(Math.cos(SLAT1) / Math.cos(SLAT2)) /
             Math.log(Math.tan(Math.PI / 4 + SLAT2 / 2) / Math.tan(Math.PI / 4 + SLAT1 / 2));
  const sf = Math.pow(Math.tan(Math.PI / 4 + SLAT1 / 2), sn) * Math.cos(SLAT1) / sn;
  const ro = re * sf / Math.pow(Math.tan(Math.PI / 4 + OLAT / 2), sn);
  const ra = re * sf / Math.pow(Math.tan(Math.PI / 4 + lat * D / 2), sn);

  let theta = lon * D - OLON;
  if (theta >  Math.PI) theta -= 2 * Math.PI;
  if (theta < -Math.PI) theta += 2 * Math.PI;
  theta *= sn;

  return {
    nx: Math.floor(ra * Math.sin(theta) + XO + 0.5),
    ny: Math.floor(ro - ra * Math.cos(theta) + YO + 0.5)
  };
}

/** https.get → Promise<object> */
function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let raw = '';
      res.on('data',  c => (raw += c));
      res.on('end',   () => {
        try { resolve(JSON.parse(raw)); }
        catch (e) { reject(new Error('JSON parse error: ' + raw.slice(0, 200))); }
      });
    }).on('error', reject);
  });
}

/** 항목 배열 → 날짜별 요약 */
function processItems(items) {
  const DAY = ['일','월','화','수','목','금','토'];
  const map = {};

  for (const item of items) {
    const { fcstDate, fcstTime, category, fcstValue } = item;
    if (!map[fcstDate]) map[fcstDate] = { tmx: null, tmn: null, pty: {}, sky: {}, tmp: {} };

    const v = parseFloat(fcstValue);
    const h = Math.floor(parseInt(fcstTime, 10) / 100);

    if      (category === 'TMX') map[fcstDate].tmx = v;
    else if (category === 'TMN') map[fcstDate].tmn = v;
    else if (category === 'PTY') map[fcstDate].pty[h] = v;
    else if (category === 'SKY') map[fcstDate].sky[h] = v;
    else if (category === 'TMP') map[fcstDate].tmp[h] = v;
  }

  return Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, d]) => {
      const dateObj = new Date(+date.slice(0,4), +date.slice(4,6)-1, +date.slice(6,8));

      // TMX·TMN 이 없으면 시간별 TMP 로 추정 (오전은 최저, 오후는 최고 근사)
      if (d.tmx === null || d.tmn === null) {
        const allTmp = Object.values(d.tmp).filter(v => !isNaN(v));
        if (allTmp.length) {
          if (d.tmx === null) d.tmx = Math.max(...allTmp);
          if (d.tmn === null) d.tmn = Math.min(...allTmp);
        }
      }

      // 데이터가 전혀 없는 날짜는 제외
      if (d.tmx === null && d.tmn === null &&
          !Object.keys(d.sky).length && !Object.keys(d.pty).length) return null;

      // 오후 대표 날씨 (없으면 전체)
      const AF = [12,13,14,15,16,17,18];
      let maxPty = 0, skySum = 0, skyCnt = 0;

      for (const h of AF) {
        if (d.pty[h] !== undefined) maxPty = Math.max(maxPty, d.pty[h]);
        if (d.sky[h] !== undefined) { skySum += d.sky[h]; skyCnt++; }
      }
      if (skyCnt === 0) {
        Object.values(d.pty).forEach(v => { maxPty = Math.max(maxPty, v); });
        Object.values(d.sky).forEach(v => { skySum += v; skyCnt++; });
      }
      const avgSky = skyCnt ? skySum / skyCnt : 1;

      let icon;
      if      (maxPty === 3)                 icon = 'snowy';
      else if (maxPty === 2)                 icon = 'sleet';
      else if (maxPty === 1 || maxPty === 4) icon = 'rainy';
      else if (avgSky <= 1.5)                icon = 'sunny';
      else if (avgSky <= 3.0)                icon = 'partly-cloudy';
      else                                   icon = 'cloudy';

      return {
        date,
        dayName: DAY[dateObj.getDay()],
        dateNum: +date.slice(6, 8),
        icon,
        tmx: d.tmx !== null ? Math.round(d.tmx) : null,
        tmn: d.tmn !== null ? Math.round(d.tmn) : null
      };
    })
    .filter(Boolean);
}

// ─── API helper ────────────────────────────────────────────────────────────

async function fetchItems(key, nx, ny, baseDate, baseTime) {
  const url =
    `https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst` +
    `?serviceKey=${key}` +
    `&pageNo=1&numOfRows=2000&dataType=JSON` +
    `&base_date=${baseDate}&base_time=${baseTime}` +
    `&nx=${nx}&ny=${ny}`;
  try {
    const data = await fetchJson(url);
    const items = data?.response?.body?.items?.item;
    if (!Array.isArray(items)) {
      console.warn(`[weather] ${baseDate}/${baseTime} → code=${data?.response?.header?.resultCode}`);
      return [];
    }
    return items;
  } catch (e) {
    console.warn(`[weather] ${baseDate}/${baseTime} failed: ${e.message}`);
    return [];
  }
}

// ─── API route ─────────────────────────────────────────────────────────────

app.get('/api/weather', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat) || 37.5665;
    const lon = parseFloat(req.query.lon) || 126.9780;

    const { nx, ny }             = latLonToGrid(lat, lon);
    const { baseDate, baseTime } = getBaseDateTime();
    const key                    = process.env.API_KEY;

    if (!key) return res.status(500).json({ error: 'API_KEY 미설정' });

    // TMX·TMN 은 0200·0500 발표분에만 포함됨.
    // 최신 발표분(오후)과 오늘 0200 발표분을 병합해 오늘 포함 최대 4~5일을 확보.
    const fetches = [fetchItems(key, nx, ny, baseDate, baseTime)];

    if (baseTime !== '0200' && baseTime !== '0500') {
      const KST  = new Date(Date.now() + 9 * 3600 * 1000);
      const hh   = KST.getUTCHours();
      const mm   = KST.getUTCMinutes();
      // 오늘 0200 발표분은 02:10 이후부터 사용 가능
      if (hh > 2 || (hh === 2 && mm >= 10)) {
        const today =
          `${KST.getUTCFullYear()}` +
          `${String(KST.getUTCMonth() + 1).padStart(2, '0')}` +
          `${String(KST.getUTCDate()).padStart(2, '0')}`;
        fetches.push(fetchItems(key, nx, ny, today, '0200'));
      }
    }

    const [primary, secondary = []] = await Promise.all(fetches);

    // 병합: secondary(0200) 로 보조, primary(최신) 가 있으면 덮어씀
    // ─ TMX·TMN 은 0200 에서만 나오므로 secondary 먼저, primary 나중 순서로 합침
    const allItems = [...secondary, ...primary];

    if (!allItems.length) {
      return res.status(500).json({ error: '기상청 API 응답 오류 (두 요청 모두 실패)' });
    }

    res.json({
      days: processItems(allItems),
      meta: { baseDate, baseTime, nx, ny, lat, lon }
    });
  } catch (err) {
    console.error('[weather]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ─── start ─────────────────────────────────────────────────────────────────

const PORT = parseInt(process.env.PORT || '3000', 10);
app.listen(PORT, () => {
  console.log(`\n  주간 날씨 서버 실행 중 → http://localhost:${PORT}\n`);
});
