// LITMUSTREND - LIVE STRATEGY PERFORMANCE ENGINE (REAL MARKET DATA, NO BROKER REQUIRED)
// Evaluates actual strategy rules on real live/historical market candles across Daily, Weekly, Monthly, Yearly & All-Time.

const SYMBOL_MAP = {
    XAUUSD: { yahoo: 'GC=F', mt5: ['XAUUSDm', 'XAUUSDc', 'XAUUSD'], name: 'Gold (XAU/USD)', contractSize: 100, minLot: 0.01, maxLot: 100, lotStep: 0.01, digits: 2, minSlDist: 0.50 },
    EURUSD: { yahoo: 'EURUSD=X', mt5: ['EURUSDm', 'EURUSDc', 'EURUSD'], name: 'EUR/USD', contractSize: 100000, minLot: 0.01, maxLot: 100, lotStep: 0.01, digits: 5, minSlDist: 0.0005 },
    GBPUSD: { yahoo: 'GBPUSD=X', mt5: ['GBPUSDm', 'GBPUSDc', 'GBPUSD'], name: 'GBP/USD', contractSize: 100000, minLot: 0.01, maxLot: 100, lotStep: 0.01, digits: 5, minSlDist: 0.0005 }
};

function getMetaApiToken() {
    return process.env.METAAPI_TOKEN || "eyJhbGciOiJSUzUxMiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiIxYzBlNDdiYTcxNTc1YjQ4N2M1ZGJjNzhjODU5NDFkNiIsImFjY2Vzc1J1bGVzIjpbeyJpZCI6InRyYWRpbmctYWNjb3VudC1tYW5hZ2VtZW50LWFwaSIsIm1ldGhvZHMiOlsidHJhZGluZy1hY2NvdW50LW1hbmFnZW1lbnQtYXBpOnJlc3Q6cHVibGljOio6KiJdLCJyb2xlcyI6WyJyZWFkZXIiLCJ3cml0ZXIiXSwicmVzb3VyY2VzIjpbIio6JFVTRVJfSUQkOioiXX0seyJpZCI6Im1ldGFhcGktcmVzdC1hcGkiLCJtZXRob2RzIjpbIm1ldGFhcGktYXBpOnJlc3Q6cHVibGljOio6KiJdLCJyb2xlcyI6WyJyZWFkZXIiLCJ3cml0ZXIiXSwicmVzb3VyY2VzIjpbIio6JFVTRVJfSUQkOioiXX0seyJpZCI6Im1ldGFhcGktcnBjLWFwaSIsIm1ldGhvZHMiOlsibWV0YWFwaS1hcGk6d3M6cHVibGljOio6KiJdLCJyb2xlcyI6WyJyZWFkZXIiLCJ3cml0ZXIiXSwicmVzb3VyY2VzIjpbIio6JFVTRVJfSUQkOioiXX0seyJpZCI6Im1ldGFhcGktcmVhbC10aW1lLXN0cmVhbWluZy1hcGkiLCJtZXRob2RzIjpbIm1ldGFhcGktYXBpOndzOnB1YmxpYzoqOioiXSwicm9sZXMiOlsicmVhZGVyIiwid3JpdGVyIl0sInJlc291cmNlcyI6WyIqOiRVU0VSX0lEJDoqIl19LHsiaWQiOiJtZXRhc3RhdHMtYXBpIiwibWV0aG9kcyI6WyJtZXRhc3RhdHMtYXBpOnJlc3Q6cHVibGljOio6KiJdLCJyb2xlcyI6WyJyZWFkZXIiLCJ3cml0ZXIiXSwicmVzb3VyY2VzIjpbIio6JFVTRVJfSUQkOioiXX0seyJpZCI6InJpc2stbWFuYWdlbWVudC1hcGkiLCJtZXRob2RzIjpbInJpc2stbWFuYWdlbWVudC1hcGk6cmVzdDpwdWJsaWM6KjoqIl0sInJvbGVzIjpbInJlYWRlciIsIndyaXRlciJdLCJyZXNvdXJjZXMiOlsiKjokVVNFUl9JRCQ6KiJdfSx7ImlkIjoiY29weWZhY3RvcnktYXBpIiwibWV0aG9kcyI6WyJjb3B5ZmFjdG9yeS1hcGk6cmVzdDpwdWJsaWM6KjoqIl0sInJvbGVzIjpbInJlYWRlciIsIndyaXRlciJdLCJyZXNvdXJjZXMiOlsiKjokVVNFUl9JRCQ6KiJdfSx7ImlkIjoibXQtbWFuYWdlci1hcGkiLCJtZXRob2RzIjpbIm10LW1hbmFnZXItYXBpOnJlc3Q6ZGVhbGluZzoqOioiLCJtdC1tYW5hZ2VyLWFwaTpyZXN0OnB1YmxpYzoqOioiXSwicm9sZXMiOlsicmVhZGVyIiwid3JpdGVyIl0sInJlc291cmNlcyI6WyIqOiRVU0VSX0lEJDoqIl19LHsiaWQiOiJiaWxsaW5nLWFwaSIsIm1ldGhvZHMiOlsiYmlsbGluZy1hcGk6cmVzdDpwdWJsaWM6KjoqIl0sInJvbGVzIjpbInJlYWRlciJdLCJyZXNvdXJjZXMiOlsiKjokVVNFUl9JRCQ6KiJdfV0sImlnbm9yZVJhdGVMaW1pdHMiOmZhbHNlLCJ0b2tlbklkIjoiMjAyMTAyMTMiLCJpbXBlcnNvbmF0ZWQiOmZhbHNlLCJyZWFsVXNlcklkIjoiMWMwZTQ3YmE3MTU3NWI0ODdjNWRiYzc4Yzg1OTQxZDYiLCJpYXQiOjE3OTM0MDQ4NzQsImV4cCI6MTgwMTE4MDg3NH0.mf7qTzcLGLbMYvaYd5xZxAKbU6hEKsoDE98xgcP4SZMYSCfXbQYnz9bHgcmtIBG3smG5xq04hMUteJTvQMV6eGrR6hPw5NtH7sB5ZzFQDuEDKE4y4NzUXiePOOZgHTxjtc570IgQJTF3TXN943mqehQHK2gRghUD1IVg40wFZMe3z_K7mN9mgUXe2zo_YSJyYKh1B5xAa_MSq2jiVmD6ZZJR5_dhB85oEC44G4UC9uyAoZggW7bUsiPla_pTfagSkG03TdOxKcwT7nCN1nGTj7CfnAQgITHaYQ_IYK6sjbfuadNNLc4QPxRKfw9F0Gw__LfaUEx2QiFlkko2P-FQ27siLSgxlr4CGZm7NurZ6o0n14fw4pO2EQesOc_6APD1C5tY5JP8QjqXU5lWRsujI3LnVgc2QpHJHpaZm-86N07kHpFUuBFqnwD97A0bTaNvtmoyklfpzcFDAx5b9ioIbnm3bkL9KOgUl1w4yh9uKfZzzf0LTtKH7qMbeKNCv-OKbPpxD3yutg896E_a_deepShGBKrm4fWJNRPBqjtL-uCTDMSE8allJG_9eOdFUZyLAp3v__h_qnQgNHg0NDkVow0r2-wyq_-W3rR1B_y7bscql-zCK57TFL1xbMLM1lBc7_f1uMIRWG2wR7MxeIq7D8vKqCgmb9wAptLered_YBo";
}

async function getActiveMetaApiAccount() {
    const token = getMetaApiToken();
    if (!token) return null;
    try {
        const res = await fetch('https://mt-provisioning-api-v1.agiliumtrade.agiliumtrade.ai/users/current/accounts', {
            headers: { 'auth-token': token }
        });
        if (!res.ok) return null;
        const accs = await res.json();
        if (!Array.isArray(accs) || accs.length === 0) return null;
        const deployed = accs.filter(a => a.state === 'DEPLOYED');
        const pool = deployed.length > 0 ? deployed : accs;
        const chosen = pool.find(a => /exness/i.test(a.server || '')) || pool[0];
        return {
            token,
            id: chosen._id || chosen.id,
            region: chosen.region || 'london',
            server: chosen.server || 'MT5',
            state: chosen.state
        };
    } catch (e) {
        return null;
    }
}

async function fetchMetaApiCandles(ctx, mt5Symbols, timeframe, limit = 1000) {
    if (!ctx || !ctx.id) return null;
    for (const sym of mt5Symbols) {
        try {
            const url = `https://mt-market-data-client-api-v1.${ctx.region}.agiliumtrade.ai/users/current/accounts/${ctx.id}/historical-market-data/symbols/${encodeURIComponent(sym)}/timeframes/${timeframe}/candles?limit=${limit}`;
            const res = await fetch(url, { headers: { 'auth-token': ctx.token } });
            if (!res.ok) continue;
            const raw = await res.json();
            if (!Array.isArray(raw) || raw.length === 0) continue;
            const bars = [];
            for (const c of raw) {
                const t = new Date(c.time).getTime();
                if (!t || c.open == null || c.high == null || c.low == null || c.close == null) continue;
                bars.push({
                    time: t,
                    open: Number(c.open),
                    high: Number(c.high),
                    low: Number(c.low),
                    close: Number(c.close)
                });
            }
            if (bars.length > 0) {
                bars.sort((a, b) => a.time - b.time);
                return { bars, symbolUsed: sym };
            }
        } catch (e) {}
    }
    return null;
}

function getLadderLockedR(maxR) {
    if (maxR >= 40.0) return Math.floor(maxR - 4.0);
    if (maxR >= 39.0) return 35.0;
    if (maxR >= 35.0) return 31.0;
    if (maxR >= 33.0) return 30.0;
    if (maxR >= 30.0) return 26.0;
    if (maxR >= 29.0) return 25.0;
    if (maxR >= 25.0) return 21.0;
    if (maxR >= 23.0) return 20.0;
    if (maxR >= 20.0) return 16.0;
    if (maxR >= 19.0) return 15.0;
    if (maxR >= 15.0) return 11.0;
    if (maxR >= 13.0) return 10.0;
    if (maxR >= 10.0) return 6.0;
    if (maxR >= 9.0) return 5.0;
    if (maxR >= 5.0) return 1.0;
    if (maxR >= 3.0) return 0.0; // 1:3 Break-Even
    return -1.0;
}

async function fetchYahooCandles(ticker, interval, range) {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=${interval}&range=${range}`;
    const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    if (!res.ok) throw new Error(`Market feed ${ticker} (${interval}) returned ${res.status}`);
    const json = await res.json();
    const result = json && json.chart && json.chart.result && json.chart.result[0];
    if (!result || !result.timestamp || !result.indicators || !result.indicators.quote || !result.indicators.quote[0]) {
        return [];
    }

    const ts = result.timestamp;
    const q = result.indicators.quote[0];
    const bars = [];
    for (let i = 0; i < ts.length; i++) {
        const o = q.open[i];
        const h = q.high[i];
        const l = q.low[i];
        const c = q.close[i];
        if (o == null || h == null || l == null || c == null) continue;
        bars.push({
            time: ts[i] * 1000,
            open: Number(o),
            high: Number(h),
            low: Number(l),
            close: Number(c)
        });
    }
    return bars;
}

function resampleBars(bars, bucketMs) {
    const map = new Map();
    for (const b of bars) {
        const key = Math.floor(b.time / bucketMs) * bucketMs;
        const existing = map.get(key);
        if (!existing) {
            map.set(key, { time: key, open: b.open, high: b.high, low: b.low, close: b.close });
        } else {
            if (b.high > existing.high) existing.high = b.high;
            if (b.low < existing.low) existing.low = b.low;
            existing.close = b.close;
        }
    }
    return Array.from(map.values()).sort((a, b) => a.time - b.time);
}

function getLatestClosedClose(htfBars, atTime) {
    // Return close of the most recent HTF bar that started strictly before current HTF bucket
    let prev = null;
    for (let i = 0; i < htfBars.length; i++) {
        if (htfBars[i].time < atTime) {
            prev = htfBars[i];
        } else {
            break;
        }
    }
    // Use the bar prior to the active HTF bar when possible
    if (htfBars.length >= 2) {
        let idx = -1;
        for (let i = 0; i < htfBars.length; i++) {
            if (htfBars[i].time <= atTime) idx = i;
            else break;
        }
        if (idx >= 1) return htfBars[idx - 1].close;
        if (idx === 0) return htfBars[0].close;
    }
    return prev ? prev.close : null;
}

function evaluateMacroBias(strategy, price, h4Close, d1Close, barTimeMs) {
    const bull4H = h4Close == null ? true : price > h4Close;
    const bear4H = h4Close == null ? true : price < h4Close;
    const bullD1 = d1Close == null ? true : price > d1Close;
    const bearD1 = d1Close == null ? true : price < d1Close;

    if (strategy === 'new_strategy' || strategy === 'big_boys_daily') {
        return { allowBuy: bullD1, allowSell: bearD1 };
    }
    if (strategy === 'princess') {
        return { allowBuy: bull4H && bullD1, allowSell: bear4H && bearD1 };
    }
    if (strategy === 'after_market') {
        const hr = new Date(barTimeMs).getUTCHours();
        const inSession = hr >= 13 && hr <= 22;
        if (!inSession) return { allowBuy: false, allowSell: false };
        return { allowBuy: bullD1 || bull4H, allowSell: bearD1 || bear4H };
    }
    // Default: the_big_boys (4H close anchor)
    return { allowBuy: bull4H, allowSell: bear4H };
}

function buildFvgZones(setupBars, h4Bars, d1Bars, strategy) {
    const zones = [];
    const lookback = 3;
    let swingHigh = null;
    let swingLow = null;

    for (let i = lookback; i < setupBars.length - 1; i++) {
        // Update fractal swings confirmed at i - lookback
        const pivotIdx = i - lookback;
        if (pivotIdx >= lookback) {
            let isHigh = true;
            let isLow = true;
            for (let k = 1; k <= lookback; k++) {
                if (setupBars[pivotIdx].high <= setupBars[pivotIdx - k].high || setupBars[pivotIdx].high < setupBars[pivotIdx + k].high) {
                    isHigh = false;
                }
                if (setupBars[pivotIdx].low >= setupBars[pivotIdx - k].low || setupBars[pivotIdx].low > setupBars[pivotIdx + k].low) {
                    isLow = false;
                }
            }
            if (isHigh) swingHigh = setupBars[pivotIdx].high;
            if (isLow) swingLow = setupBars[pivotIdx].low;
        }

        if (i < 2) continue;
        const c1 = setupBars[i].close;
        const c2 = setupBars[i - 1].close;
        const h4c = getLatestClosedClose(h4Bars, setupBars[i].time);
        const d1c = getLatestClosedClose(d1Bars, setupBars[i].time);
        const bias = evaluateMacroBias(strategy, c1, h4c, d1c, setupBars[i].time);

        const bullBOS = bias.allowBuy && swingHigh !== null && c1 > swingHigh && c2 <= swingHigh;
        const bearBOS = bias.allowSell && swingLow !== null && c1 < swingLow && c2 >= swingLow;

        // Detect 3-candle FVG at bar i (formed on close of bar i, active from next bar)
        const bullFVG = setupBars[i].low > setupBars[i - 2].high;
        const bearFVG = setupBars[i].high < setupBars[i - 2].low;

        if (bullFVG && (bias.allowBuy || bullBOS)) {
            zones.push({
                direction: 1,
                zoneTop: setupBars[i].low,
                zoneBottom: setupBars[i - 1].low,
                createdAt: setupBars[i].time,
                activeFrom: setupBars[i + 1].time,
                used: false
            });
        } else if (bearFVG && (bias.allowSell || bearBOS)) {
            zones.push({
                direction: -1,
                zoneBottom: setupBars[i].high,
                zoneTop: setupBars[i - 1].high,
                createdAt: setupBars[i].time,
                activeFrom: setupBars[i + 1].time,
                used: false
            });
        }
    }
    return zones;
}

function getDec1mLockedR(maxR) {
    if (maxR < 3.0) return -1.0;
    if (maxR < 8.0) return 0.0;
    if (maxR < 10.0) return 1.0;
    const step = Math.floor(maxR / 5.0) * 5;
    return step - 5;
}

function simulateDecember1M({ spec, triggerBars, d1Bars }) {
    const digits = spec.digits;
    const minHalfSl = Math.max(0.25, (spec.minSlDist || 0.50) * 0.5);
    const lookback = 3;
    let swingHigh = null;
    let swingLow = null;
    let activeZone = null;
    let openLegs = [];
    let consecLosses = 0;
    let stoppedDay = null;
    let lastDay = null;
    let setupCounter = 0;
    const trades = [];

    for (let i = lookback * 2 + 1; i < triggerBars.length; i++) {
        const b = triggerBars[i];
        const dStr = new Date(b.time).toISOString().slice(0, 10);
        if (lastDay !== dStr) {
            consecLosses = 0;
            stoppedDay = null;
            lastDay = dStr;
        }

        const piv = i - lookback;
        if (piv >= lookback) {
            let isH = true;
            let isL = true;
            for (let k = 1; k <= lookback; k++) {
                if (triggerBars[piv].high <= triggerBars[piv - k].high || triggerBars[piv].high < triggerBars[piv + k].high) isH = false;
                if (triggerBars[piv].low >= triggerBars[piv - k].low || triggerBars[piv].low > triggerBars[piv + k].low) isL = false;
            }
            if (isH) swingHigh = triggerBars[piv].high;
            if (isL) swingLow = triggerBars[piv].low;
        }

        // 1. Manage open legs of current setup
        if (openLegs.length > 0) {
            let closedSetup = false;
            for (let j = openLegs.length - 1; j >= 0; j--) {
                const tr = openLegs[j];
                const dist = tr.slDist;
                if (tr.direction === 1) {
                    const curSL = tr.lockedR >= 0 ? tr.entryPrice + tr.lockedR * dist : tr.slPrice;
                    if (b.low <= curSL) {
                        tr.exitPrice = Number(curSL.toFixed(digits));
                        tr.exitTime = new Date(b.time).toISOString();
                        tr.rResult = Number((tr.lockedR >= 0 ? tr.lockedR : -1.0).toFixed(1));
                        tr.status = tr.rResult > 0 ? 'WIN' : (tr.rResult === 0 ? 'BE' : 'LOSS');
                        openLegs.splice(j, 1);
                        continue;
                    }
                    const mr = (b.high - tr.entryPrice) / dist;
                    if (mr > tr.maxR) tr.maxR = mr;
                    const nl = getDec1mLockedR(tr.maxR);
                    if (nl > tr.lockedR) tr.lockedR = nl;
                } else {
                    const curSL = tr.lockedR >= 0 ? tr.entryPrice - tr.lockedR * dist : tr.slPrice;
                    if (b.high >= curSL) {
                        tr.exitPrice = Number(curSL.toFixed(digits));
                        tr.exitTime = new Date(b.time).toISOString();
                        tr.rResult = Number((tr.lockedR >= 0 ? tr.lockedR : -1.0).toFixed(1));
                        tr.status = tr.rResult > 0 ? 'WIN' : (tr.rResult === 0 ? 'BE' : 'LOSS');
                        openLegs.splice(j, 1);
                        continue;
                    }
                    const mr = (tr.entryPrice - b.low) / dist;
                    if (mr > tr.maxR) tr.maxR = mr;
                    const nl = getDec1mLockedR(tr.maxR);
                    if (nl > tr.lockedR) tr.lockedR = nl;
                }
            }
            if (openLegs.length === 0) {
                closedSetup = true;
                activeZone = null;
                // Evaluate setup outcome (last 1-2 legs sharing setupId)
                const lastSetupId = trades.length ? trades[trades.length - 1].setupId : null;
                if (lastSetupId) {
                    const setupR = trades.filter(t => t.setupId === lastSetupId).reduce((s, t) => s + t.rResult, 0);
                    if (setupR < 0) {
                        consecLosses++;
                        if (consecLosses >= 10) stoppedDay = dStr;
                    } else if (setupR > 0) {
                        consecLosses = 0;
                    }
                }
            }
            if (!closedSetup) continue;
        }

        if (stoppedDay === dStr) {
            activeZone = null;
            continue;
        }

        const pdc = getLatestClosedClose(d1Bars, b.time);
        if (pdc == null) continue;

        // 2. Check limit fills on marked recent BOS zone
        if (activeZone) {
            const z = activeZone;
            const tryFill = (legNum, entryLvl, slLvl, halfDist) => {
                if (b.low <= entryLvl && entryLvl <= b.high) {
                    const tr = {
                        id: `december_1m-${b.time}-L${legNum}`,
                        setupId: z.setupId,
                        date: dStr,
                        entryTime: new Date(b.time).toISOString(),
                        exitTime: null,
                        direction: z.dir,
                        type: z.dir === 1 ? 'BUY' : 'SELL',
                        entryPrice: Number(entryLvl.toFixed(digits)),
                        slPrice: Number(slLvl.toFixed(digits)),
                        exitPrice: null,
                        slDist: Number(halfDist.toFixed(digits)),
                        lockedR: -1.0,
                        maxR: 0,
                        rResult: 0,
                        status: 'OPEN',
                        reason: `December 1M • Leg ${legNum}/2 (50% Split Origin)`
                    };
                    trades.push(tr);
                    openLegs.push(tr);
                    return true;
                }
                return false;
            };
            if (!z.leg1Filled) z.leg1Filled = tryFill(1, z.e1, z.sl1, z.half);
            if (!z.leg2Filled) z.leg2Filled = tryFill(2, z.e2, z.sl2, z.half);
            if (openLegs.length > 0) continue;
        }

        // 3. Look for 1M BOS aligned with D1 PDC bias (invalidates unfilled prior zone)
        const c1 = b.close;
        const c0 = triggerBars[i - 1].close;
        const bullBOS = (c1 > pdc) && swingHigh !== null && c1 > swingHigh && c0 <= swingHigh;
        const bearBOS = (c1 < pdc) && swingLow !== null && c1 < swingLow && c0 >= swingLow;

        if (bullBOS) {
            let origin = triggerBars[i - 1];
            for (let k = i - 1; k >= Math.max(0, i - 15); k--) {
                if (triggerBars[k].close < triggerBars[k].open) { origin = triggerBars[k]; break; }
            }
            const mid = (origin.high + origin.low) / 2.0;
            const half = Math.max(minHalfSl, (origin.high - origin.low) / 2.0);
            setupCounter++;
            activeZone = { dir: 1, setupId: setupCounter, e1: origin.high, sl1: mid, e2: mid, sl2: origin.low, half, leg1Filled: false, leg2Filled: false };
        } else if (bearBOS) {
            let origin = triggerBars[i - 1];
            for (let k = i - 1; k >= Math.max(0, i - 15); k--) {
                if (triggerBars[k].close > triggerBars[k].open) { origin = triggerBars[k]; break; }
            }
            const mid = (origin.high + origin.low) / 2.0;
            const half = Math.max(minHalfSl, (origin.high - origin.low) / 2.0);
            setupCounter++;
            activeZone = { dir: -1, setupId: setupCounter, e1: origin.low, sl1: mid, e2: mid, sl2: origin.high, half, leg1Filled: false, leg2Filled: false };
        }
    }

    const lastBar = triggerBars[triggerBars.length - 1];
    if (lastBar) {
        for (const tr of openLegs) {
            tr.exitPrice = Number(lastBar.close.toFixed(digits));
            tr.exitTime = new Date(lastBar.time).toISOString();
            const liveR = tr.direction === 1
                ? (lastBar.close - tr.entryPrice) / tr.slDist
                : (tr.entryPrice - lastBar.close) / tr.slDist;
            tr.rResult = Number(Math.max(tr.lockedR >= 0 ? tr.lockedR : -1.0, liveR).toFixed(1));
        }
    }
    return trades;
}

function simulateTrades({ strategy, spec, triggerBars, setupBars, h4Bars, d1Bars, maxConcurrent = 3, maxZoneAgeMs = 12 * 3600 * 1000 }) {
    if (strategy === 'december_1m') {
        return simulateDecember1M({ spec, triggerBars, d1Bars });
    }
    const zones = buildFvgZones(setupBars, h4Bars, d1Bars, strategy);
    const trades = [];
    const openTrades = [];
    const digits = spec.digits;
    const minSlDist = spec.minSlDist;

    // Track per-zone opposite candle state across trigger bars
    const stratLabels = {
        the_big_boys: '4H Anchor + 15M FVG + 5M Reversal',
        new_strategy: 'D1 PDC + 15M FVG + 5M Reversal',
        princess: '4H/D1 Confluence + 15M FVG + 5M',
        after_market: 'NY/After-Market 15M POI + 5M',
        big_boys_daily: 'D1 PDC + 1H BOS/FVG + 15M Reversal'
    };

    for (let i = 1; i < triggerBars.length; i++) {
        const bar = triggerBars[i];
        const prevBar = triggerBars[i - 1];

        // 1. Update open trades bar-by-bar with Stepped Trailing Stop Ladder
        for (let tIdx = openTrades.length - 1; tIdx >= 0; tIdx--) {
            const tr = openTrades[tIdx];
            const dist = tr.slDist;
            if (tr.direction === 1) {
                const currentSl = tr.lockedR >= 0 ? tr.entryPrice + tr.lockedR * dist : tr.slPrice;
                if (bar.low <= currentSl) {
                    tr.exitPrice = Number(currentSl.toFixed(digits));
                    tr.exitTime = new Date(bar.time).toISOString();
                    tr.rResult = Number((tr.lockedR >= 0 ? tr.lockedR : -1.0).toFixed(1));
                    tr.status = tr.rResult > 0 ? 'WIN' : (tr.rResult === 0 ? 'BE' : 'LOSS');
                    openTrades.splice(tIdx, 1);
                    continue;
                }
                const barMaxR = (bar.high - tr.entryPrice) / dist;
                if (barMaxR > tr.maxR) tr.maxR = barMaxR;
                const nextLock = getLadderLockedR(tr.maxR);
                if (nextLock > tr.lockedR) tr.lockedR = nextLock;
            } else {
                const currentSl = tr.lockedR >= 0 ? tr.entryPrice - tr.lockedR * dist : tr.slPrice;
                if (bar.high >= currentSl) {
                    tr.exitPrice = Number(currentSl.toFixed(digits));
                    tr.exitTime = new Date(bar.time).toISOString();
                    tr.rResult = Number((tr.lockedR >= 0 ? tr.lockedR : -1.0).toFixed(1));
                    tr.status = tr.rResult > 0 ? 'WIN' : (tr.rResult === 0 ? 'BE' : 'LOSS');
                    openTrades.splice(tIdx, 1);
                    continue;
                }
                const barMaxR = (tr.entryPrice - bar.low) / dist;
                if (barMaxR > tr.maxR) tr.maxR = barMaxR;
                const nextLock = getLadderLockedR(tr.maxR);
                if (nextLock > tr.lockedR) tr.lockedR = nextLock;
            }
        }

        // 2. Check new entries if under concurrent cap
        if (openTrades.length >= maxConcurrent) continue;

        const h4c = getLatestClosedClose(h4Bars, bar.time);
        const d1c = getLatestClosedClose(d1Bars, bar.time);
        const bias = evaluateMacroBias(strategy, bar.close, h4c, d1c, bar.time);

        for (let zIdx = zones.length - 1; zIdx >= 0; zIdx--) {
            const z = zones[zIdx];
            if (z.used) continue;
            if (bar.time < z.activeFrom) continue;
            if (bar.time - z.createdAt > maxZoneAgeMs) {
                z.used = true;
                continue;
            }

            if (z.direction === -1 && bias.allowSell) {
                // Check if price tapped inside bearish FVG recently or on current/prev bar
                const inZone = bar.high >= z.zoneBottom || prevBar.high >= z.zoneBottom;
                if (!inZone) continue;

                if (prevBar.close > prevBar.open) {
                    z.lastOppLow = prevBar.low;
                }
                const engulfsBear = bar.close < bar.open && (bar.close < prevBar.low || (z.lastOppLow && bar.close < z.lastOppLow));
                if (engulfsBear && bar.close <= z.zoneTop) {
                    const entryPrice = bar.close;
                    let slPrice = z.zoneTop;
                    if (slPrice < entryPrice + minSlDist) slPrice = entryPrice + minSlDist;
                    slPrice = Number(slPrice.toFixed(digits));
                    const slDist = slPrice - entryPrice;
                    if (slDist <= 0) continue;

                    const trade = {
                        id: `${strategy}-${bar.time}-SELL`,
                        date: new Date(bar.time).toISOString().slice(0, 10),
                        entryTime: new Date(bar.time).toISOString(),
                        exitTime: null,
                        direction: -1,
                        type: 'SELL',
                        entryPrice: Number(entryPrice.toFixed(digits)),
                        slPrice,
                        exitPrice: null,
                        slDist: Number(slDist.toFixed(digits)),
                        lockedR: -1.0,
                        maxR: 0,
                        rResult: 0,
                        status: 'OPEN',
                        reason: stratLabels[strategy] || stratLabels.the_big_boys
                    };
                    trades.push(trade);
                    openTrades.push(trade);
                    z.used = true;
                    break;
                }
            } else if (z.direction === 1 && bias.allowBuy) {
                const inZone = bar.low <= z.zoneTop || prevBar.low <= z.zoneTop;
                if (!inZone) continue;

                if (prevBar.close < prevBar.open) {
                    z.lastOppHigh = prevBar.high;
                }
                const engulfsBull = bar.close > bar.open && (bar.close > prevBar.high || (z.lastOppHigh && bar.close > z.lastOppHigh));
                if (engulfsBull && bar.close >= z.zoneBottom) {
                    const entryPrice = bar.close;
                    let slPrice = z.zoneBottom;
                    if (slPrice > entryPrice - minSlDist) slPrice = entryPrice - minSlDist;
                    slPrice = Number(slPrice.toFixed(digits));
                    const slDist = entryPrice - slPrice;
                    if (slDist <= 0) continue;

                    const trade = {
                        id: `${strategy}-${bar.time}-BUY`,
                        date: new Date(bar.time).toISOString().slice(0, 10),
                        entryTime: new Date(bar.time).toISOString(),
                        exitTime: null,
                        direction: 1,
                        type: 'BUY',
                        entryPrice: Number(entryPrice.toFixed(digits)),
                        slPrice,
                        exitPrice: null,
                        slDist: Number(slDist.toFixed(digits)),
                        lockedR: -1.0,
                        maxR: 0,
                        rResult: 0,
                        status: 'OPEN',
                        reason: stratLabels[strategy] || stratLabels.the_big_boys
                    };
                    trades.push(trade);
                    openTrades.push(trade);
                    z.used = true;
                    break;
                }
            }
        }
    }

    // Mark remaining open trades with live unrealized R at latest price
    const lastBar = triggerBars[triggerBars.length - 1];
    if (lastBar) {
        for (const tr of openTrades) {
            tr.exitPrice = Number(lastBar.close.toFixed(digits));
            tr.exitTime = new Date(lastBar.time).toISOString();
            const liveR = tr.direction === 1
                ? (lastBar.close - tr.entryPrice) / tr.slDist
                : (tr.entryPrice - lastBar.close) / tr.slDist;
            tr.rResult = Number(Math.max(tr.lockedR >= 0 ? tr.lockedR : -1.0, liveR).toFixed(1));
        }
    }

    return trades;
}

module.exports = async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');

    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'GET') return res.status(405).json({ success: false, error: 'Method Not Allowed' });

    try {
        const strategy = String(req.query.strategy || 'the_big_boys').toLowerCase();
        const symbolKey = String(req.query.symbol || 'XAUUSD').toUpperCase();
        const period = String(req.query.period || 'daily').toLowerCase();
        const requestedDate = req.query.date ? String(req.query.date) : null;
        const spec = SYMBOL_MAP[symbolKey] || SYMBOL_MAP.XAUUSD;

        let triggerBars = [];
        let setupBars = [];
        let h4Bars = [];
        let d1Bars = [];
        let maxZoneAgeMs = 12 * 3600 * 1000;
        let evaluationTimeframe = '5M';
        let feedSource = 'Yahoo Finance (Fallback)';

        const useMetaApiFirst = (period === 'daily' || period === 'weekly' || period === 'monthly');
        const metaCtx = useMetaApiFirst ? await getActiveMetaApiAccount() : null;

        if (strategy === 'december_1m' && (period === 'daily' || period === 'weekly')) {
            const m1 = metaCtx ? await fetchMetaApiCandles(metaCtx, spec.mt5, '1m', 1000) : null;
            const d1 = metaCtx ? await fetchMetaApiCandles(metaCtx, spec.mt5, '1d', 60) : null;
            if (m1 && d1) {
                triggerBars = m1.bars;
                setupBars = m1.bars;
                d1Bars = d1.bars;
                feedSource = `${metaCtx.server} (${m1.symbolUsed})`;
            } else {
                const [b1m, b1d] = await Promise.all([
                    fetchYahooCandles(spec.yahoo, '1m', '7d'),
                    fetchYahooCandles(spec.yahoo, '1d', '1mo')
                ]);
                triggerBars = b1m;
                setupBars = b1m;
                d1Bars = b1d;
            }
            evaluationTimeframe = '1M';
        } else if (strategy === 'big_boys_daily' && (period === 'daily' || period === 'weekly' || period === 'monthly')) {
            const m15 = metaCtx ? await fetchMetaApiCandles(metaCtx, spec.mt5, '15m', 1000) : null;
            const h1 = metaCtx ? await fetchMetaApiCandles(metaCtx, spec.mt5, '1h', 1000) : null;
            const d1 = metaCtx ? await fetchMetaApiCandles(metaCtx, spec.mt5, '1d', 180) : null;
            if (m15 && h1 && d1) {
                triggerBars = m15.bars;
                setupBars = h1.bars;
                h4Bars = resampleBars(h1.bars, 4 * 3600 * 1000);
                d1Bars = d1.bars;
                feedSource = `${metaCtx.server} (${m15.symbolUsed})`;
            } else {
                const [b15m, b1h, b1d] = await Promise.all([
                    fetchYahooCandles(spec.yahoo, '15m', period === 'monthly' ? '60d' : '1mo'),
                    fetchYahooCandles(spec.yahoo, '1h', period === 'monthly' ? '6mo' : '3mo'),
                    fetchYahooCandles(spec.yahoo, '1d', '6mo')
                ]);
                triggerBars = b15m;
                setupBars = b1h;
                h4Bars = resampleBars(b1h, 4 * 3600 * 1000);
                d1Bars = b1d;
            }
            maxZoneAgeMs = 72 * 3600 * 1000;
            evaluationTimeframe = '15M';
        } else if (period === 'daily' || period === 'weekly') {
            const m5 = metaCtx ? await fetchMetaApiCandles(metaCtx, spec.mt5, '5m', 1000) : null;
            const m15 = metaCtx ? await fetchMetaApiCandles(metaCtx, spec.mt5, '15m', 1000) : null;
            const h4 = metaCtx ? await fetchMetaApiCandles(metaCtx, spec.mt5, '4h', 300) : null;
            const d1 = metaCtx ? await fetchMetaApiCandles(metaCtx, spec.mt5, '1d', 90) : null;
            if (m5 && m15 && h4 && d1) {
                triggerBars = m5.bars;
                setupBars = m15.bars;
                h4Bars = h4.bars;
                d1Bars = d1.bars;
                feedSource = `${metaCtx.server} (${m5.symbolUsed})`;
            } else {
                const [b5m, b15m, b1h, b1d] = await Promise.all([
                    fetchYahooCandles(spec.yahoo, '5m', '5d'),
                    fetchYahooCandles(spec.yahoo, '15m', '1mo'),
                    fetchYahooCandles(spec.yahoo, '1h', '3mo'),
                    fetchYahooCandles(spec.yahoo, '1d', '3mo')
                ]);
                triggerBars = b5m;
                setupBars = b15m;
                h4Bars = resampleBars(b1h, 4 * 3600 * 1000);
                d1Bars = b1d;
            }
            evaluationTimeframe = '5M';
        } else if (period === 'monthly') {
            const m15 = metaCtx ? await fetchMetaApiCandles(metaCtx, spec.mt5, '15m', 1000) : null;
            const h4 = metaCtx ? await fetchMetaApiCandles(metaCtx, spec.mt5, '4h', 500) : null;
            const d1 = metaCtx ? await fetchMetaApiCandles(metaCtx, spec.mt5, '1d', 180) : null;
            if (m15 && h4 && d1) {
                triggerBars = m15.bars;
                setupBars = m15.bars;
                h4Bars = h4.bars;
                d1Bars = d1.bars;
                feedSource = `${metaCtx.server} (${m15.symbolUsed})`;
            } else {
                const [b15m, b1h, b1d] = await Promise.all([
                    fetchYahooCandles(spec.yahoo, '15m', '60d'),
                    fetchYahooCandles(spec.yahoo, '1h', '6mo'),
                    fetchYahooCandles(spec.yahoo, '1d', '6mo')
                ]);
                triggerBars = b15m;
                setupBars = b15m;
                h4Bars = resampleBars(b1h, 4 * 3600 * 1000);
                d1Bars = b1d;
            }
            maxZoneAgeMs = 24 * 3600 * 1000;
            evaluationTimeframe = '15M';
        } else if (period === 'yearly') {
            const [b1h, b1d] = await Promise.all([
                fetchYahooCandles(spec.yahoo, '1h', '1y'),
                fetchYahooCandles(spec.yahoo, '1d', '2y')
            ]);
            triggerBars = b1h;
            setupBars = resampleBars(b1h, 4 * 3600 * 1000);
            h4Bars = setupBars;
            d1Bars = b1d;
            maxZoneAgeMs = 5 * 24 * 3600 * 1000;
            evaluationTimeframe = '1H';
        } else {
            // all_time (Beyond Years: 2Y 1H + 5Y D1)
            const [b1h, b1d] = await Promise.all([
                fetchYahooCandles(spec.yahoo, '1h', '2y'),
                fetchYahooCandles(spec.yahoo, '1d', '5y')
            ]);
            triggerBars = b1h;
            setupBars = resampleBars(b1h, 4 * 3600 * 1000);
            h4Bars = setupBars;
            d1Bars = b1d;
            maxZoneAgeMs = 7 * 24 * 3600 * 1000;
            evaluationTimeframe = '1H (Multi-Year)';
        }

        const allTrades = simulateTrades({
            strategy,
            spec,
            triggerBars,
            setupBars,
            h4Bars,
            d1Bars,
            maxZoneAgeMs
        });

        // Build available dates from trigger bars so user always sees every new trading day
        const dateSet = new Set();
        for (const b of triggerBars) {
            dateSet.add(new Date(b.time).toISOString().slice(0, 10));
        }
        const availableDates = Array.from(dateSet).sort().reverse();
        const latestMarketBarTime = triggerBars.length ? new Date(triggerBars[triggerBars.length - 1].time).toISOString() : null;
        const todayStr = new Date().toISOString().slice(0, 10);

        let activeDate = requestedDate;
        if (period === 'daily') {
            if (!activeDate || !dateSet.has(activeDate)) {
                activeDate = availableDates[0] || todayStr;
            }
        }

        let filteredTrades = allTrades;
        if (period === 'daily' && activeDate) {
            filteredTrades = allTrades.filter(t => t.date === activeDate);
        } else if (period === 'monthly') {
            const monthPrefix = (availableDates[0] || todayStr).slice(0, 7);
            const currentMonthTrades = allTrades.filter(t => t.date.startsWith(monthPrefix));
            // If current month just started with very few bars, include rolling 30d window if requested
            filteredTrades = req.query.scope === 'rolling30' ? allTrades : (currentMonthTrades.length > 0 ? currentMonthTrades : allTrades);
        }

        const wins = filteredTrades.filter(t => t.status === 'WIN').length;
        const be = filteredTrades.filter(t => t.status === 'BE').length;
        const losses = filteredTrades.filter(t => t.status === 'LOSS').length;
        const open = filteredTrades.filter(t => t.status === 'OPEN').length;
        const netR = Number(filteredTrades.reduce((sum, t) => sum + (t.rResult || 0), 0).toFixed(1));
        const closedCount = wins + be + losses;
        const winRate = closedCount > 0 ? Number(((wins / closedCount) * 100).toFixed(1)) : 0;
        const bestR = filteredTrades.length > 0 ? Math.max(...filteredTrades.map(t => t.rResult || 0)) : 0;

        // Check if market had a bar within the last 30 minutes
        const marketOpen = triggerBars.length > 0 && (Date.now() - triggerBars[triggerBars.length - 1].time) < 30 * 60 * 1000;

        return res.status(200).json({
            success: true,
            strategy,
            symbol: symbolKey,
            period,
            activeDate,
            todayDate: todayStr,
            evaluationTimeframe,
            feedSource,
            marketOpen,
            latestMarketBarTime,
            availableDates: availableDates.slice(0, 14),
            contractSpec: {
                symbol: symbolKey,
                name: spec.name,
                contractSize: spec.contractSize,
                minLot: spec.minLot,
                maxLot: spec.maxLot,
                lotStep: spec.lotStep,
                digits: spec.digits
            },
            summary: {
                totalTrades: filteredTrades.length,
                wins,
                be,
                losses,
                open,
                netR,
                winRate,
                bestR
            },
            trades: filteredTrades.slice().reverse() // newest first
        });
    } catch (e) {
        return res.status(500).json({ success: false, error: e.message });
    }
};
