/**
 * LITMUSTREND CLOUD TRADING ENGINE
 * Powered by MetaApi.cloud REST & Streaming RPC API
 * Strategy: Option C (15M FVG + 5M Reversal Confirmation + Stepped Trailing Stop Ladder + 1% Dynamic Risk)
 * Multi-Symbol Support: BTCUSD (Bitcoin 24/7), XAUUSD (Gold), NAS100 (Nasdaq)
 */

const MetaApi = require('metaapi.cloud-sdk').default;

const METAAPI_TOKEN = process.env.METAAPI_TOKEN || "eyJhbGciOiJSUzUxMiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiIxYzBlNDdiYTcxNTc1YjQ4N2M1ZGJjNzhjODU5NDFkNiIsImFjY2Vzc1J1bGVzIjpbeyJpZCI6InRyYWRpbmctYWNjb3VudC1tYW5hZ2VtZW50LWFwaSIsIm1ldGhvZHMiOlsidHJhZGluZy1hY2NvdW50LW1hbmFnZW1lbnQtYXBpOnJlc3Q6cHVibGljOio6KiJdLCJyb2xlcyI6WyJyZWFkZXIiLCJ3cml0ZXIiXSwicmVzb3VyY2VzIjpbIio6JFVTRVJfSUQkOioiXX0seyJpZCI6Im1ldGFhcGktcmVzdC1hcGkiLCJtZXRob2RzIjpbIm1ldGFhcGktYXBpOnJlc3Q6cHVibGljOio6KiJdLCJyb2xlcyI6WyJyZWFkZXIiLCJ3cml0ZXIiXSwicmVzb3VyY2VzIjpbIio6JFVTRVJfSUQkOioiXX0seyJpZCI6Im1ldGFhcGktcnBjLWFwaSIsIm1ldGhvZHMiOlsibWV0YWFwaS1hcGk6d3M6cHVibGljOio6KiJdLCJyb2xlcyI6WyJyZWFkZXIiLCJ3cml0ZXIiXSwicmVzb3VyY2VzIjpbIio6JFVTRVJfSUQkOioiXX0seyJpZCI6Im1ldGFhcGktcmVhbC10aW1lLXN0cmVhbWluZy1hcGkiLCJtZXRob2RzIjpbIm1ldGFhcGktYXBpOndzOnB1YmxpYzoqOioiXSwicm9sZXMiOlsicmVhZGVyIiwid3JpdGVyIl0sInJlc291cmNlcyI6WyIqOiRVU0VSX0lEJDoqIl19LHsiaWQiOiJtZXRhc3RhdHMtYXBpIiwibWV0aG9kcyI6WyJtZXRhc3RhdHMtYXBpOnJlc3Q6cHVibGljOio6KiJdLCJyb2xlcyI6WyJyZWFkZXIiLCJ3cml0ZXIiXSwicmVzb3VyY2VzIjpbIio6JFVTRVJfSUQkOioiXX0seyJpZCI6InJpc2stbWFuYWdlbWVudC1hcGkiLCJtZXRob2RzIjpbInJpc2stbWFuYWdlbWVudC1hcGk6cmVzdDpwdWJsaWM6KjoqIl0sInJvbGVzIjpbInJlYWRlciIsIndyaXRlciJdLCJyZXNvdXJjZXMiOlsiKjokVVNFUl9JRCQ6KiJdfSx7ImlkIjoiY29weWZhY3RvcnktYXBpIiwibWV0aG9kcyI6WyJjb3B5ZmFjdG9yeS1hcGk6cmVzdDpwdWJsaWM6KjoqIl0sInJvbGVzIjpbInJlYWRlciIsIndyaXRlciJdLCJyZXNvdXJjZXMiOlsiKjokVVNFUl9JRCQ6KiJdfSx7ImlkIjoibXQtbWFuYWdlci1hcGkiLCJtZXRob2RzIjpbIm10LW1hbmFnZXItYXBpOnJlc3Q6ZGVhbGluZzoqOioiLCJtdC1tYW5hZ2VyLWFwaTpyZXN0OnB1YmxpYzoqOioiXSwicm9sZXMiOlsicmVhZGVyIiwid3JpdGVyIl0sInJlc291cmNlcyI6WyIqOiRVU0VSX0lEJDoqIl19LHsiaWQiOiJiaWxsaW5nLWFwaSIsIm1ldGhvZHMiOlsiYmlsbGluZy1hcGk6cmVzdDpwdWJsaWM6KjoqIl0sInJvbGVzIjpbInJlYWRlciJdLCJyZXNvdXJjZXMiOlsiKjokVVNFUl9JRCQ6KiJdfV0sImlnbm9yZVJhdGVMaW1pdHMiOmZhbHNlLCJ0b2tlbklkIjoiMjAyMTAyMTMiLCJpbXBlcnNvbmF0ZWQiOmZhbHNlLCJyZWFsVXNlcklkIjoiMWMwZTQ3YmE3MTU3NWI0ODdjNWRiYzc4Yzg1OTQxZDYiLCJpYXQiOjE3OTM0MDQ4NzQsImV4cCI6MTgwMTE4MDg3NH0.mf7qTzcLGLbMYvaYd5xZxAKbU6hEKsoDE98xgcP4SZMYSCfXbQYnz9bHgcmtIBG3smG5xq04hMUteJTvQMV6eGrR6hPw5NtH7sB5ZzFQDuEDKE4y4NzUXiePOOZgHTxjtc570IgQJTF3TXN943mqehQHK2gRghUD1IVg40wFZMe3z_K7mN9mgUXe2zo_YSJyYKh1B5xAa_MSq2jiVmD6ZZJR5_dhB85oEC44G4UC9uyAoZggW7bUsiPla_pTfagSkG03TdOxKcwT7nCN1nGTj7CfnAQgITHaYQ_IYK6sjbfuadNNLc4QPxRKfw9F0Gw__LfaUEx2QiFlkko2P-FQ27siLSgxlr4CGZm7NurZ6o0n14fw4pO2EQesOc_6APD1C5tY5JP8QjqXU5lWRsujI3LnVgc2QpHJHpaZm-86N07kHpFUuBFqnwD97A0bTaNvtmoyklfpzcFDAx5b9ioIbnm3bkL9KOgUl1w4yh9uKfZzzf0LTtKH7qMbeKNCv-OKbPpxD3yutg896E_a_deepShGBKrm4fWJNRPBqjtL-uCTDMSE8allJG_9eOdFUZyLAp3v__h_qnQgNHg0NDkVow0r2-wyq_-W3rR1B_y7bscql-zCK57TFL1xbMLM1lBc7_f1uMIRWG2wR7MxeIq7D8vKqCgmb9wAptLered_YBo";
const SYMBOLS = (process.env.TRADING_SYMBOLS || process.env.TRADING_SYMBOL || 'XAUUSDc,XAUUSDm,XAUUSD,BTCUSDc,BTCUSDm,BTCUSD,NAS100c,NAS100m,NAS100,EURUSDc,EURUSDm,EURUSD,GBPUSDc,GBPUSDm,GBPUSD,US30c,US30m,US30')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

function getSymbolDigits(symbol) {
    const u = String(symbol || '').toUpperCase();
    if (u.includes('EUR') || u.includes('GBP') || u.includes('AUD') || u.includes('NZD') || u.includes('CAD') || u.includes('CHF')) {
        return u.includes('JPY') ? 3 : 5;
    }
    if (u.includes('JPY')) return 3;
    return 2;
}

function isForexSymbol(symbol) {
    return getSymbolDigits(symbol) !== 2;
}

function matchesAttachedInstrument(sym, instruments) {
    if (!Array.isArray(instruments) || instruments.length === 0) return true;
    const upperSym = String(sym).toUpperCase();
    return instruments.some(inst => {
        const base = String(inst).toUpperCase().replace(/[^A-Z0-9]/g, '');
        return base && upperSym.startsWith(base);
    });
}
const RISK_PERCENT = parseFloat(process.env.RISK_PERCENT || '2.0');
const PRE_CLOSE_SECONDS = 15;
const MAGIC_NUMBER = 155025;
const MAX_CONCURRENT_POSITIONS = 10;

function getMinSlDist(symbol, currentPrice) {
    const upper = String(symbol || '').toUpperCase();
    const spread = (currentPrice && currentPrice.ask && currentPrice.bid)
        ? Math.max(0, currentPrice.ask - currentPrice.bid)
        : 0;
    if (upper.includes('BTC')) return Math.max(30.0, spread * 4.0);
    if (upper.includes('NAS') || upper.includes('US30')) return Math.max(5.0, spread * 3.0);
    if (isForexSymbol(upper)) return Math.max(upper.includes('JPY') ? 0.05 : 0.0005, spread * 2.0);
    return Math.max(0.50, spread * 2.0);
}

// User Stepped Trailing Stop Ladder Function
function getLadderLockedR(maxR) {
    if (maxR >= 40.0) return Math.floor(maxR - 4.0);
    else if (maxR >= 39.0) return 35.0;
    else if (maxR >= 35.0) return 31.0;
    else if (maxR >= 33.0) return 30.0;
    else if (maxR >= 30.0) return 26.0;
    else if (maxR >= 29.0) return 25.0;
    else if (maxR >= 25.0) return 21.0;
    else if (maxR >= 23.0) return 20.0;
    else if (maxR >= 20.0) return 16.0;
    else if (maxR >= 19.0) return 15.0;
    else if (maxR >= 15.0) return 11.0;
    else if (maxR >= 13.0) return 10.0;
    else if (maxR >= 10.0) return 6.0;
    else if (maxR >= 9.0)  return 5.0;
    else if (maxR >= 5.0)  return 1.0;
    else if (maxR >= 3.0)  return 0.0; // 1:3 Break-Even
    return -1.0;
}

// December 1M Stepped Ladder: 1:3->BE, 1:8->+1R, 1:10->+5R, 1:15->+10R, 1:20->+15R...
function getDec1mLockedR(maxR) {
    if (maxR < 3.0) return -1.0;
    if (maxR < 8.0) return 0.0;
    if (maxR < 10.0) return 1.0;
    return (Math.floor(maxR / 5.0) * 5) - 5;
}

const engineLogs = [];
function addEngineLog(msg) {
    const entry = `[${new Date().toISOString()}] ${msg}`;
    console.log(entry);
    engineLogs.push(entry);
    if (engineLogs.length > 50) engineLogs.shift();
}

class LitmusCloudEngine {
    constructor(token, accountId) {
        this.token = token;
        this.accountId = accountId;
        this.metaApi = new MetaApi(token);
        this.activeEngines = new Map();
        this.connections = new Map();
        this.attachedAccounts = [];
        this.zones = {}; // Per-symbol FVG POI zones
        this.dailyClose = {}; // Per-symbol Previous Day Close (PDC for New Strategy)
        this.h4Close = {}; // Per-symbol Previous 4H Close (for The Big Boys)
        this.swingHigh = {};
        this.swingLow = {};
        this.stream5MCandle = {};
        this.stream5MHistory = {};
        this.lastKnownEquity = {};
        this.lastTraded5MTime = {};
        this.last15MTime = {};
        this.lastPrices = {};
        this.dec1mState = {}; // Per-symbol December 1M state (latest zone, consecLosses, stoppedDay)
        this.bbdState = {};   // Per-symbol Big Boys Daily state (D1 PDC -> 1H FVG -> 15M entry)
        this.isScanning = false;
    }

    async start() {
        addEngineLog(`Starting Multi-Account Cloud Engine Coordinator...`);

        const attachAccount = async (accId) => {
            if (this.activeEngines.has(accId)) return;
            this.activeEngines.set(accId, true);
            addEngineLog(`Attempting to attach account: ${accId}...`);

            let retries = 0;
            while (retries < 15) {
                try {
                    const account = await this.metaApi.metatraderAccountApi.getAccount(accId);
                    if (!account) {
                        addEngineLog(`Account ${accId} not found in MetaApi`);
                        break;
                    }

                    // If account state is undeployed, deploy it
                    if (account.state !== 'DEPLOYED') {
                        addEngineLog(`Account ${accId} state: ${account.state}. Requesting deployment...`);
                        try { await account.deploy(); } catch (e) {}
                    }

                    addEngineLog(`Waiting for account ${account.login || accId} to connect to broker...`);
                    await account.waitConnected();
                    const connection = account.getStreamingConnection();
                    await connection.connect();
                    await connection.waitSynchronized();
                    this.connections.set(account.id, connection);
                    addEngineLog(`Account ${account.login || accId} Synchronized with Broker! Scanning active on: ${SYMBOLS.join(', ')}...`);

                    let accStrategy = 'The Big Boys 4H';
                    let accRiskPercent = RISK_PERCENT;
                    let accIsPaused = false;
                    let accInstruments = SYMBOLS;
                    try {
                        const syncRes = await fetch(`https://litmustrend.vercel.app/api/portal/sync?login=${account.login}`);
                        if (syncRes.ok) {
                            const syncJson = await syncRes.json();
                            const syncData = (syncJson && syncJson.data) ? syncJson.data : syncJson;
                            if (syncData && syncData.strategy) accStrategy = syncData.strategy;
                            if (syncData && Number(syncData.riskPercent) > 0) accRiskPercent = Number(syncData.riskPercent);
                            if (syncData && syncData.isPaused !== undefined) accIsPaused = Boolean(syncData.isPaused);
                            if (syncData && Array.isArray(syncData.instruments) && syncData.instruments.length > 0) {
                                accInstruments = syncData.instruments;
                            }
                        }
                    } catch (e) {}

                    this.attachedAccounts.push({
                        id: account.id,
                        login: account.login,
                        server: account.server,
                        strategy: accStrategy,
                        riskPercent: accRiskPercent,
                        isPaused: accIsPaused,
                        instruments: accInstruments,
                        state: 'CONNECTED',
                        symbols: SYMBOLS,
                        connectedAt: Date.now(),
                        localSettingsUpdatedAt: 0
                    });

                    // Initialize symbol zones & subscribe to market data
                    for (const sym of SYMBOLS) {
                        if (!this.zones[sym]) this.zones[sym] = [];
                        let isSubscribed = false;
                        try {
                            await connection.subscribeToMarketData(sym);
                            isSubscribed = true;
                            addEngineLog(`[Market Data] Subscribed to real-time quotes for ${sym}`);
                        } catch (subErr) {
                            addEngineLog(`[Subscription Error] ${sym}: ${subErr.message}`);
                        }

                        if (isSubscribed) {
                            try {
                                await this.updateMacroFilters(account, sym);
                                await this.update15MStructure(account, sym);
                                addEngineLog(`[Init Structure] ${sym} D1 PDC=${this.dailyClose[sym] || 'None'} 4H Close=${this.h4Close[sym] || 'None'} SH=${this.swingHigh[sym] || 'None'} SL=${this.swingLow[sym] || 'None'} ActiveZones=${(this.zones[sym] || []).length}`);
                            } catch (structErr) {
                                addEngineLog(`[Init Structure Error] ${sym}: ${structErr.message}`);
                            }
                        }
                    }

                    // Start Market Structure & Signal Evaluation Loop (Runs every 1000ms)
                    setInterval(() => this.scanMarket(account, connection), 1000);

                    // Start Stepped Ladder Trailing Loop (Runs every 2000ms)
                    setInterval(() => this.manageOpenPositions(connection), 2000);

                    // Start Web Dashboard Sync Telemetry Loop (Runs every 8000ms)
                    setInterval(() => this.syncHeartbeat(connection), 8000);
                    break;

                } catch (err) {
                    retries++;
                    if (err.message && (err.message.includes('not found') || err.message.includes('404'))) {
                        addEngineLog(`Account ${accId} does not exist in MetaApi. Stopping retries.`);
                        break;
                    }
                    addEngineLog(`Account ${accId} waiting (${err.message}). Retrying in 15 seconds (attempt ${retries}/15)...`);
                    await new Promise(r => setTimeout(r, 15000));
                }
            }
        };

        const discoverAccounts = async () => {
            try {
                const res = await fetch("https://mt-provisioning-api-v1.agiliumtrade.agiliumtrade.ai/users/current/accounts", {
                    headers: { "auth-token": this.token }
                });
                if (res.ok) {
                    const accounts = await res.json();
                    addEngineLog(`Discovered ${accounts.length} accounts from MetaApi provisioning API`);
                    for (const acc of accounts) {
                        const accId = acc._id || acc.id;
                        if (!this.activeEngines.has(accId)) {
                            addEngineLog(`Discovered account: ${acc.login} (${accId}, state=${acc.state})! Attaching...`);
                            attachAccount(accId);
                        }
                    }
                }
            } catch (pollErr) {
                addEngineLog(`Discovery error: ${pollErr.message}`);
            }
        };

        // Attach primary account immediately if provided
        if (this.accountId) {
            attachAccount(this.accountId);
        }

        // Run account discovery immediately on startup and poll every 15s
        await discoverAccounts();
        setInterval(discoverAccounts, 60000);
    }

    async syncHeartbeat(connection) {
        try {
            const accInfo = connection.terminalState ? connection.terminalState.accountInformation : null;
            if (!accInfo) return;
            if (accInfo.equity && accInfo.equity > 0) {
                this.lastKnownEquity[String(accInfo.login)] = accInfo.equity;
            }
            const positions = connection.terminalState ? connection.terminalState.positions : [];
            let activeTrade = null;
            if (positions && positions.length > 0) {
                const p = positions[0];
                activeTrade = {
                    symbol: p.symbol,
                    type: p.type === 'POSITION_TYPE_BUY' ? 'BUY' : 'SELL',
                    lots: p.volume,
                    entry: p.openPrice ? p.openPrice.toFixed(2) : '-',
                    target: 'Stepped Ladder',
                    trailing: p.stopLoss ? `SL: ${p.stopLoss.toFixed(2)}` : 'Initial SL',
                    pnl: `${p.unrealizedProfit >= 0 ? '+' : ''}$${(p.unrealizedProfit || 0).toFixed(2)}`
                };
            }
            this.sendSyncPayload({
                login: String(accInfo.login || '161787744'),
                server: accInfo.server || 'Exness-MT5Real21',
                balance: accInfo.balance,
                equity: accInfo.equity,
                event: 'HEARTBEAT',
                activeTrade
            });
        } catch (e) {}
    }

    sendSyncPayload(payload) {
        try {
            const https = require('https');
            const data = JSON.stringify(payload);
            const req = https.request('https://litmustrend.vercel.app/api/portal/sync', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(data)
                }
            }, () => {});
            req.on('error', () => {});
            req.write(data);
            req.end();
        } catch (e) {}
    }

    // Dynamic 2.0% Lot Sizing (Guarantees exact 2.0% risk on Cent and Standard accounts)
    calculateLotSize(connection, symbol, entryPrice, slPrice, riskPercent) {
        const riskDist = Math.abs(entryPrice - slPrice);
        if (riskDist <= 0) return 0.01;

        const terminalState = connection.terminalState;
        const accountInfo = terminalState ? terminalState.accountInformation : null;
        const spec = terminalState ? terminalState.specification(symbol) : null;
        const minLot = spec && spec.minVolume > 0 ? spec.minVolume : 0.01;
        const maxLot = spec && spec.maxVolume > 0 ? Math.min(spec.maxVolume, 10.0) : 10.0;
        const lotStep = spec && spec.volumeStep > 0 ? spec.volumeStep : 0.01;

        // Retrieve verified live equity (never fallback to arbitrary large number)
        let equity = accountInfo && accountInfo.equity > 0 ? accountInfo.equity : null;
        if (!equity && accountInfo && accountInfo.balance > 0) {
            equity = accountInfo.balance;
        }
        if (!equity && accountInfo && accountInfo.login) {
            equity = this.lastKnownEquity[String(accountInfo.login)];
        }
        if (!equity) {
            equity = (this.lastKnownEquity && Object.values(this.lastKnownEquity)[0]) || 0;
        }

        // Detect if account or symbol is Cent (USC) denominated
        const currency = (accountInfo && accountInfo.currency) || '';
        const server = (accountInfo && accountInfo.server) || '';
        const isCent = (currency === 'USC' || /cent/i.test(server) || symbol.toLowerCase().endsWith('c'));

        // Calculate exact loss per 1.00 lot:
        // On Exness Cent (XAUUSDc): 1 Cent lot = 1 oz. 1 lot moves exactly 100 USC per $1.00 move (0.01 lot = 1 USC / 1 cent per $1.00).
        // On Exness Standard (XAUUSD): 1 Standard lot = 100 oz. 1 lot moves $100 USD per $1.00 move (0.01 lot = $1.00 per $1.00).
        // Therefore, 1 full lot moves exactly 100 account currency units per $1.00 in BOTH Cent (USC) and Standard (USD) accounts!
        let lossPerLot = 0;
        const upperSym = symbol.toUpperCase();
        if (upperSym.includes('XAU') || upperSym.includes('GOLD')) {
            lossPerLot = 100.0 * riskDist;
        } else if (upperSym.includes('BTC')) {
            lossPerLot = 1.0 * riskDist;
        } else if (spec && spec.tickSize > 0 && spec.tickValue > 0) {
            lossPerLot = (riskDist / spec.tickSize) * spec.tickValue;
        } else if (upperSym.includes('NAS')) {
            lossPerLot = 20.0 * riskDist;
        } else if (upperSym.includes('US30')) {
            lossPerLot = 1.0 * riskDist;
        } else if (isForexSymbol(upperSym)) {
            lossPerLot = 100000.0 * riskDist;
        } else {
            lossPerLot = 100.0 * riskDist;
        }

        if (lossPerLot <= 0) return 0;

        if (!equity || equity <= 0) {
            addEngineLog(`[LOT SIZING SKIP] Equity not yet loaded for account, skipping trade.`);
            return 0;
        }

        const riskAmount = equity * ((riskPercent || 2.0) / 100.0);
        const exactLot = riskAmount / lossPerLot;

        if (exactLot < minLot) {
            const actualRiskOnMinLot = minLot * lossPerLot;
            const actualRiskPct = (actualRiskOnMinLot / equity) * 100.0;
            addEngineLog(`[RISK GUARD SKIP] Exact ${riskPercent || 2.0}% risk requires ${exactLot.toFixed(4)} lots (< ${minLot} minLot). Trading ${minLot} would risk ${actualRiskPct.toFixed(2)}% — skipping trade.`);
            return 0;
        }

        // Always floor to lotStep so actual risk never exceeds the chosen percentage
        const clamped = Math.min(maxLot, exactLot);
        const flooredLot = Math.floor((clamped / lotStep) + 1e-9) * lotStep;
        if (flooredLot < minLot) return 0;

        return parseFloat(flooredLot.toFixed(2));
    }

    // Update Macro Filters (D1 Previous Day Close & 4H Previous Candle Close)
    async updateMacroFilters(account, symbol) {
        try {
            const candlesD1 = await account.getHistoricalCandles(symbol, '1d', undefined, 5);
            if (candlesD1 && candlesD1.length >= 2) {
                this.dailyClose[symbol] = candlesD1[candlesD1.length - 2].close;
            }
        } catch (e) {
            addEngineLog(`[Macro D1 Error] ${symbol}: ${e.message}`);
        }

        try {
            const candles4H = await account.getHistoricalCandles(symbol, '4h', undefined, 5);
            if (candles4H && candles4H.length >= 2) {
                this.h4Close[symbol] = candles4H[candles4H.length - 2].close;
            }
        } catch (e) {
            addEngineLog(`[Macro 4H Error] ${symbol}: ${e.message}`);
        }

        addEngineLog(`[Macro Filters] ${symbol} D1 PDC=${this.dailyClose[symbol] || 'None'} | 4H Close=${this.h4Close[symbol] || 'None'}`);
    }

    // Update 15M Structure & Fair Value Gaps
    async update15MStructure(account, symbol) {
        try {
            const r15 = await account.getHistoricalCandles(symbol, '15m', undefined, 40);
            if (!r15 || r15.length < 25) {
                addEngineLog(`[15M Structure] ${symbol}: received ${r15 ? r15.length : 0} candles`);
                return;
            }

            const n = r15.length;
            const lastClosed = r15[n - 2];
            const prevClosed = r15[n - 3];
            const c1 = lastClosed.close;
            const c2 = prevClosed.close;

            // 1. Fractal Swings (Lookback = 3)
            const lookback = 3;
            let currentSH = null;
            let currentSL = null;
            for (let i = n - 2 - lookback; i >= lookback; i--) {
                let isHigh = true;
                let isLow = true;
                for (let k = 1; k <= lookback; k++) {
                    if (r15[i].high <= r15[i - k].high || r15[i].high < r15[i + k].high) isHigh = false;
                    if (r15[i].low >= r15[i - k].low || r15[i].low > r15[i + k].low) isLow = false;
                }
                if (isHigh && !currentSH) currentSH = r15[i].high;
                if (isLow && !currentSL) currentSL = r15[i].low;
                if (currentSH && currentSL) break;
            }
            if (currentSH) this.swingHigh[symbol] = currentSH;
            if (currentSL) this.swingLow[symbol] = currentSL;

            // 2. Trend & BOS Check (Both 4H for The Big Boys and D1 for New Strategy)
            const pdc = this.dailyClose[symbol] || 0;
            const p4hc = this.h4Close[symbol] || 0;

            const macroBull_4H = (p4hc === 0) || (c1 > p4hc);
            const macroBear_4H = (p4hc === 0) || (c1 < p4hc);

            const macroBull_D1 = (pdc === 0) || (c1 > pdc);
            const macroBear_D1 = (pdc === 0) || (c1 < pdc);

            const macroBull = macroBull_4H || macroBull_D1;
            const macroBear = macroBear_4H || macroBear_D1;

            const bullishBOS = macroBull && (this.swingHigh[symbol] > 0) && (c1 > this.swingHigh[symbol]) && (c2 <= this.swingHigh[symbol]);
            const bearishBOS = macroBear && (this.swingLow[symbol] > 0) && (c1 < this.swingLow[symbol]) && (c2 >= this.swingLow[symbol]);

            if (!this.zones[symbol]) this.zones[symbol] = [];

            // If we have no active zones, check recent historical BOS & FVGs across past 25 bars
            const activeZones = this.zones[symbol].filter(z => z.isActive);
            const needHistoricalScan = (activeZones.length === 0);

            if (bullishBOS || bearishBOS || needHistoricalScan) {
                const dedupTol = isForexSymbol(symbol) ? 0.00005 : 0.2;
                let fvgCount = 0;
                for (let k = n - 2; k >= Math.max(2, n - 25) && fvgCount < 4; k--) {
                    if (r15[k] && r15[k - 1] && r15[k - 2]) {
                        if (macroBull && r15[k].low > r15[k - 2].high) {
                            const zTop = r15[k].low;
                            const zBottom = r15[k - 1].low;
                            const exists = this.zones[symbol].some(z => Math.abs(z.zoneTop - zTop) < dedupTol);
                            if (!exists) {
                                this.zones[symbol].push({
                                    direction: 1, // Bullish
                                    zoneTop: zTop,
                                    zoneBottom: zBottom,
                                    isActive: true,
                                    ageBars: (n - 2 - k) * 3,
                                    lastOppHigh: 0,
                                    cand1Seen: false
                                });
                                fvgCount++;
                            }
                        } else if (macroBear && r15[k].high < r15[k - 2].low) {
                            const zBottom = r15[k].high;
                            const zTop = r15[k - 1].high;
                            const exists = this.zones[symbol].some(z => Math.abs(z.zoneBottom - zBottom) < dedupTol);
                            if (!exists) {
                                this.zones[symbol].push({
                                    direction: -1, // Bearish
                                    zoneBottom: zBottom,
                                    zoneTop: zTop,
                                    isActive: true,
                                    ageBars: (n - 2 - k) * 3,
                                    lastOppLow: 0,
                                    cand1Seen: false
                                });
                                fvgCount++;
                            }
                        }
                    }
                }
            }
        } catch (e) {
            addEngineLog(`[15M Structure Error] ${symbol}: ${e.message}`);
        }
    }

    async scanMarket(account, connection) {
        if (this.isScanning) return;
        this.isScanning = true;

        try {
            const terminalState = connection.terminalState;
            const attached = this.attachedAccounts.find(a => a.id === account.id || String(a.login) === String(account.login));
            if (attached && (!this.lastSettingsSyncTime || Date.now() - this.lastSettingsSyncTime >= 60000)) {
                this.lastSettingsSyncTime = Date.now();
                await this.refreshAccountSettings(attached);
            }

            const isDec1M = attached && attached.strategy && attached.strategy.toLowerCase().includes('december');
            const isBigBoysDaily = attached && attached.strategy && attached.strategy.toLowerCase().includes('big boys daily');

            const allowedInstruments = (attached && Array.isArray(attached.instruments) && attached.instruments.length > 0)
                ? attached.instruments
                : ['XAUUSD'];

            for (const sym of SYMBOLS) {
                if (!matchesAttachedInstrument(sym, allowedInstruments)) continue;
                // 1. Fetch live quote from subscribed streaming state
                const price = terminalState ? terminalState.price(sym) : null;
                if (!price || !price.bid || !price.ask) continue;
                this.lastPrices[sym] = { bid: price.bid, ask: price.ask, time: new Date().toISOString() };

                if (isDec1M) {
                    await this.evaluateDecember1M(account, connection, attached, sym, price);
                    continue;
                }
                if (isBigBoysDaily) {
                    await this.evaluateBigBoysDaily(account, connection, attached, sym, price);
                    continue;
                }

                // Build real-time 5M candle in memory to guarantee zero-latency trigger even if REST times out
                const mid = (price.bid + price.ask) / 2;
                const now = new Date();
                const current5MKey = Math.floor(now.getTime() / 300000) * 300000;
                if (!this.stream5MCandle[sym] || this.stream5MCandle[sym].time !== current5MKey) {
                    if (this.stream5MCandle[sym]) {
                        if (!this.stream5MHistory[sym]) this.stream5MHistory[sym] = [];
                        this.stream5MHistory[sym].push({ ...this.stream5MCandle[sym] });
                        if (this.stream5MHistory[sym].length > 20) this.stream5MHistory[sym].shift();
                    }
                    this.stream5MCandle[sym] = {
                        time: current5MKey,
                        open: mid,
                        high: mid,
                        low: mid,
                        close: mid
                    };
                } else {
                    const bar = this.stream5MCandle[sym];
                    if (mid > bar.high) bar.high = mid;
                    if (mid < bar.low) bar.low = mid;
                    bar.close = mid;
                }

                // 2. Maintain 15M Structure & PDC filter periodically (every 60s)
                const nowMs = Date.now();
                if (!this.last15MTime[sym] || nowMs - this.last15MTime[sym] >= 60000) {
                    this.last15MTime[sym] = nowMs;
                    await this.updateMacroFilters(account, sym);
                    await this.update15MStructure(account, sym);
                }

                const nowTime = new Date();
                const secondsIn5M = (nowTime.getMinutes() % 5) * 60 + nowTime.getSeconds();
                const secondsRemaining = 300 - secondsIn5M;

                // 3. Pre-close trigger: check within final 5 seconds of the 5M candle
                if (secondsRemaining <= PRE_CLOSE_SECONDS) {
                    const currentBarKey = `${sym}-${nowTime.getUTCHours()}:${Math.floor(nowTime.getUTCMinutes() / 5) * 5}`;
                    if (this.lastTraded5MTime[sym] === currentBarKey) continue;
                    this.lastTraded5MTime[sym] = currentBarKey;

                    const activeZonesCount = (this.zones[sym] || []).filter(z => z.isActive).length;
                    addEngineLog(`[5M Pre-Close Evaluation] ${sym} | Bid=${price.bid} Ask=${price.ask} | Active Zones=${activeZonesCount}`);

                    // Evaluate and execute 5M confirmation trade inside active FVG
                    await this.evaluateSetup(account, connection, sym, price);
                }
            }
        } catch (e) {
            console.error('Scan error:', e.message);
        } finally {
            this.isScanning = false;
        }
    }

    async refreshAccountSettings(attached) {
        if (!attached || !attached.login) return;
        try {
            const syncRes = await fetch(`https://litmustrend.vercel.app/api/portal/sync?login=${encodeURIComponent(attached.login)}`);
            if (!syncRes.ok) return;
            const syncJson = await syncRes.json();
            const syncData = (syncJson && syncJson.data) ? syncJson.data : syncJson;
            if (!syncData) return;
            if (attached.localSettingsUpdatedAt && (syncData.lastSync || 0) <= attached.localSettingsUpdatedAt) {
                return;
            }
            if (syncData.strategy) attached.strategy = syncData.strategy;
            if (Number(syncData.riskPercent) > 0) attached.riskPercent = Number(syncData.riskPercent);
            if (syncData.isPaused !== undefined) attached.isPaused = Boolean(syncData.isPaused);
            if (Array.isArray(syncData.instruments) && syncData.instruments.length > 0) {
                attached.instruments = syncData.instruments;
            }
        } catch (e) {}
    }

    async evaluateBigBoysDaily(account, connection, attached, symbol, currentPrice) {
        try {
            if (attached && attached.isPaused) return;
            const accRisk = (attached && Number(attached.riskPercent) > 0) ? Number(attached.riskPercent) : RISK_PERCENT;
            const positions = connection.terminalState ? connection.terminalState.positions : [];
            const openCount = positions ? positions.filter(p => p.symbol === symbol && p.magic === MAGIC_NUMBER).length : 0;
            if (openCount >= MAX_CONCURRENT_POSITIONS) return;

            if (!this.bbdState[symbol]) {
                this.bbdState[symbol] = { zones: [], last1HCheck: 0, sh: null, sl: null, lastTraded15MKey: null };
            }
            const st = this.bbdState[symbol];
            const nowMs = Date.now();

            // Refresh D1 PDC & 1H BOS/FVG structure every 60 seconds
            if (nowMs - st.last1HCheck >= 60000) {
                st.last1HCheck = nowMs;
                await this.updateMacroFilters(account, symbol);
                const pdc = this.dailyClose[symbol] || 0;
                const r1h = await account.getHistoricalCandles(symbol, '1h', undefined, 40).catch(() => null);
                if (r1h && r1h.length >= 25) {
                    const n = r1h.length;
                    const lookback = 3;
                    let sh = null, sl = null;
                    for (let i = n - 2 - lookback; i >= lookback; i--) {
                        let isH = true, isL = true;
                        for (let k = 1; k <= lookback; k++) {
                            if (r1h[i].high <= r1h[i - k].high || r1h[i].high < r1h[i + k].high) isH = false;
                            if (r1h[i].low >= r1h[i - k].low || r1h[i].low > r1h[i + k].low) isL = false;
                        }
                        if (isH && !sh) sh = r1h[i].high;
                        if (isL && !sl) sl = r1h[i].low;
                        if (sh && sl) break;
                    }
                    if (sh) st.sh = sh;
                    if (sl) st.sl = sl;

                    const c1 = r1h[n - 2].close, c0 = r1h[n - 3].close;
                    const bullBias = (pdc === 0) || (c1 >= pdc);
                    const bearBias = (pdc === 0) || (c1 < pdc);
                    const bullBOS = bullBias && st.sh && (c1 > st.sh) && (c0 <= st.sh);
                    const bearBOS = bearBias && st.sl && (c1 < st.sl) && (c0 >= st.sl);

                    if (bullBOS || bearBOS || st.zones.filter(z => z.isActive).length === 0) {
                        let cnt = 0;
                        for (let k = n - 2; k >= Math.max(2, n - 25) && cnt < 4; k--) {
                            if (bullBias && r1h[k].low > r1h[k - 2].high) {
                                const zTop = r1h[k].low, zBot = r1h[k - 1].low;
                                if (!st.zones.some(z => Math.abs(z.zoneTop - zTop) < 0.2)) {
                                    st.zones.push({ direction: 1, zoneTop: zTop, zoneBottom: zBot, isActive: true, lastOppHigh: 0, cand1Seen: false });
                                    cnt++;
                                }
                            } else if (bearBias && r1h[k].high < r1h[k - 2].low) {
                                const zBot = r1h[k].high, zTop = r1h[k - 1].high;
                                if (!st.zones.some(z => Math.abs(z.zoneBottom - zBot) < 0.2)) {
                                    st.zones.push({ direction: -1, zoneBottom: zBot, zoneTop: zTop, isActive: true, lastOppLow: 0, cand1Seen: false });
                                    cnt++;
                                }
                            }
                        }
                    }
                }
            }

            // Pre-close evaluation within final 15 seconds of each 15M candle
            const nowTime = new Date();
            const secIn15M = (nowTime.getMinutes() % 15) * 60 + nowTime.getSeconds();
            if (900 - secIn15M > PRE_CLOSE_SECONDS) return;

            const barKey = `${nowTime.getUTCHours()}:${Math.floor(nowTime.getUTCMinutes() / 15) * 15}`;
            if (st.lastTraded15MKey === barKey) return;
            st.lastTraded15MKey = barKey;

            const r15 = await account.getHistoricalCandles(symbol, '15m', undefined, 4).catch(() => null);
            if (!r15 || r15.length < 2) return;
            const c15 = r15[r15.length - 1];
            const isBull = c15.close > c15.open, isBear = c15.close < c15.open;
            const pdc = this.dailyClose[symbol] || 0;
            const minSlDist = getMinSlDist(symbol, currentPrice);

            for (const zone of st.zones) {
                if (!zone.isActive) continue;
                if (zone.direction === -1) {
                    if (pdc > 0 && c15.close >= pdc) continue;
                    if (c15.high < zone.zoneBottom && (!zone.lastOppLow || zone.lastOppLow === 0)) continue;
                    if (isBull) { zone.lastOppLow = c15.low; zone.cand1Seen = false; continue; }
                    if (isBear && zone.lastOppLow > 0) {
                        const trig = (c15.close < zone.lastOppLow) || zone.cand1Seen;
                        if (!trig) { zone.cand1Seen = true; continue; }
                        const entryPrice = currentPrice.bid;
                        const slPrice = parseFloat(Math.max(zone.zoneTop, entryPrice + minSlDist).toFixed(2));
                        const riskDist = slPrice - entryPrice;
                        const lots = this.calculateLotSize(connection, symbol, entryPrice, slPrice, accRisk);
                        if (!lots || lots <= 0) break;
                        addEngineLog(`[Big Boys Daily SELL] ${symbol} | Risk: ${accRisk}% | Lots: ${lots} | SL: ${slPrice}`);
                        await connection.createMarketSellOrder(symbol, lots, slPrice, 0, { comment: `BBD15M Risk:${riskDist.toFixed(2)}`, magic: MAGIC_NUMBER });
                        zone.isActive = false;
                        break;
                    }
                } else if (zone.direction === 1) {
                    if (pdc > 0 && c15.close <= pdc) continue;
                    if (c15.low > zone.zoneTop && (!zone.lastOppHigh || zone.lastOppHigh === 0)) continue;
                    if (isBear) { zone.lastOppHigh = c15.high; zone.cand1Seen = false; continue; }
                    if (isBull && zone.lastOppHigh > 0) {
                        const trig = (c15.close > zone.lastOppHigh) || zone.cand1Seen;
                        if (!trig) { zone.cand1Seen = true; continue; }
                        const entryPrice = currentPrice.ask;
                        const slPrice = parseFloat(Math.min(zone.zoneBottom, entryPrice - minSlDist).toFixed(2));
                        const riskDist = entryPrice - slPrice;
                        const lots = this.calculateLotSize(connection, symbol, entryPrice, slPrice, accRisk);
                        if (!lots || lots <= 0) break;
                        addEngineLog(`[Big Boys Daily BUY] ${symbol} | Risk: ${accRisk}% | Lots: ${lots} | SL: ${slPrice}`);
                        await connection.createMarketBuyOrder(symbol, lots, slPrice, 0, { comment: `BBD15M Risk:${riskDist.toFixed(2)}`, magic: MAGIC_NUMBER });
                        zone.isActive = false;
                        break;
                    }
                }
            }
        } catch (e) {
            addEngineLog(`[Big Boys Daily Error] ${symbol}: ${e.message}`);
        }
    }

    async evaluateDecember1M(account, connection, attached, symbol, currentPrice) {
        try {
            if (attached && attached.isPaused) return;
            const accRisk = (attached && Number(attached.riskPercent) > 0) ? Number(attached.riskPercent) : RISK_PERCENT;
            const todayStr = new Date().toISOString().slice(0, 10);

            if (!this.dec1mState[symbol]) {
                this.dec1mState[symbol] = { day: todayStr, consecLosses: 0, stopped: false, zone: null, last1MCheck: 0, prevOpenCount: 0, hadProfitInSetup: false };
            }
            const st = this.dec1mState[symbol];
            if (st.day !== todayStr) {
                st.day = todayStr;
                st.consecLosses = 0;
                st.stopped = false;
                st.zone = null;
            }
            if (st.stopped) return;

            const positions = connection.terminalState ? connection.terminalState.positions : [];
            const activePos = positions ? positions.filter(p => p.symbol === symbol && p.magic === MAGIC_NUMBER) : [];

            // Track setup loss streak when active setup closes
            if (activePos.length > 0) {
                const netUnrealized = activePos.reduce((s, p) => s + (p.unrealizedProfit || 0), 0);
                if (netUnrealized > 0) st.hadProfitInSetup = true;
                st.prevOpenCount = activePos.length;
                return; // Do not look for new trades while a trade is currently active
            } else if (st.prevOpenCount > 0) {
                st.prevOpenCount = 0;
                if (!st.hadProfitInSetup) {
                    st.consecLosses += 1;
                    if (st.consecLosses >= 10) {
                        st.stopped = true;
                        addEngineLog(`[December 1M] 10 consecutive setup losses reached on ${symbol}. Trading halted for ${todayStr}.`);
                        return;
                    }
                } else {
                    st.consecLosses = 0;
                }
                st.hadProfitInSetup = false;
                st.zone = null;
            }

            const nowMs = Date.now();
            if (nowMs - st.last1MCheck >= 15000) {
                st.last1MCheck = nowMs;
                await this.updateMacroFilters(account, symbol);
                const pdc = this.dailyClose[symbol] || 0;
                if (!pdc) return;

                const r1 = await account.getHistoricalCandles(symbol, '1m', undefined, 30).catch(() => null);
                if (r1 && r1.length >= 12) {
                    const n = r1.length;
                    const lookback = 3;
                    let sh = null, sl = null;
                    for (let i = n - 2 - lookback; i >= lookback; i--) {
                        let isH = true, isL = true;
                        for (let k = 1; k <= lookback; k++) {
                            if (r1[i].high <= r1[i - k].high || r1[i].high < r1[i + k].high) isH = false;
                            if (r1[i].low >= r1[i - k].low || r1[i].low > r1[i + k].low) isL = false;
                        }
                        if (isH && !sh) sh = r1[i].high;
                        if (isL && !sl) sl = r1[i].low;
                        if (sh && sl) break;
                    }
                    const c1 = r1[n - 2].close, c0 = r1[n - 3].close;
                    const bullBOS = (c1 > pdc) && sh && (c1 > sh) && (c0 <= sh);
                    const bearBOS = (c1 < pdc) && sl && (c1 < sl) && (c0 >= sl);

                    if (bullBOS || bearBOS) {
                        let origin = r1[n - 3];
                        for (let k = n - 3; k >= Math.max(0, n - 15); k--) {
                            if (bullBOS ? (r1[k].close < r1[k].open) : (r1[k].close > r1[k].open)) { origin = r1[k]; break; }
                        }
                        const mid = (origin.high + origin.low) / 2.0;
                        st.zone = bullBOS
                            ? { dir: 1, e1: origin.high, sl1: mid, e2: mid, sl2: origin.low, leg1: false, leg2: false }
                            : { dir: -1, e1: origin.low, sl1: mid, e2: mid, sl2: origin.high, leg1: false, leg2: false };
                        addEngineLog(`[December 1M] New ${bullBOS ? 'BULL' : 'BEAR'} BOS Zone on ${symbol} | E1=${st.zone.e1.toFixed(2)} | Mid=${mid.toFixed(2)}`);
                    }
                }
            }

            // Check live touch into active December 1M split zone
            const z = st.zone;
            if (!z) return;
            const legRisk = accRisk / 2.0;
            const minHalf = (symbol.includes('BTC') || symbol.includes('NAS')) ? 2.5 : 0.25;
            const midPx = (currentPrice.bid + currentPrice.ask) / 2.0;

            const placeLeg = async (legNum, entryTarget, slTarget) => {
                const slPrice = z.dir === 1
                    ? parseFloat(Math.min(slTarget, entryTarget - minHalf).toFixed(2))
                    : parseFloat(Math.max(slTarget, entryTarget + minHalf).toFixed(2));
                const riskDist = Math.abs(currentPrice[z.dir === 1 ? 'ask' : 'bid'] - slPrice);
                const lots = this.calculateLotSize(connection, symbol, currentPrice[z.dir === 1 ? 'ask' : 'bid'], slPrice, legRisk);
                if (!lots || lots <= 0) return;
                const comment = `Dec1M_L${legNum} Risk:${riskDist.toFixed(2)}`;
                if (z.dir === 1) {
                    await connection.createMarketBuyOrder(symbol, lots, slPrice, 0, { comment, magic: MAGIC_NUMBER });
                } else {
                    await connection.createMarketSellOrder(symbol, lots, slPrice, 0, { comment, magic: MAGIC_NUMBER });
                }
                addEngineLog(`[December 1M LEG ${legNum}] ${z.dir === 1 ? 'BUY' : 'SELL'} ${symbol} | Lots=${lots} (${legRisk}% risk) | SL=${slPrice}`);
            };

            if (z.dir === 1) {
                if (!z.leg1 && midPx <= z.e1) { z.leg1 = true; await placeLeg(1, z.e1, z.sl1); }
                if (!z.leg2 && midPx <= z.e2) { z.leg2 = true; await placeLeg(2, z.e2, z.sl2); }
            } else {
                if (!z.leg1 && midPx >= z.e1) { z.leg1 = true; await placeLeg(1, z.e1, z.sl1); }
                if (!z.leg2 && midPx >= z.e2) { z.leg2 = true; await placeLeg(2, z.e2, z.sl2); }
            }
        } catch (e) {
            addEngineLog(`[December 1M Error] ${symbol}: ${e.message}`);
        }
    }

    async evaluateSetup(account, connection, symbol, currentPrice) {
        try {
            const attached = this.attachedAccounts.find(a => a.id === account.id || String(a.login) === String(account.login));
            if (attached && attached.isPaused) {
                return;
            }
            const accRisk = (attached && Number(attached.riskPercent) > 0) ? Number(attached.riskPercent) : RISK_PERCENT;

            const zones = this.zones[symbol] || [];
            if (zones.length === 0) return;

            // Check current open positions count
            const positions = connection.terminalState ? connection.terminalState.positions : [];
            const openCount = positions ? positions.filter(p => p.symbol === symbol && p.magic === MAGIC_NUMBER).length : 0;
            if (openCount >= MAX_CONCURRENT_POSITIONS) return;

            // Fetch last 5M candles from account with instant fallback to real-time stream memory
            let c5 = null;
            try {
                const r5 = await account.getHistoricalCandles(symbol, '5m', undefined, 4);
                if (r5 && r5.length >= 2) {
                    c5 = r5[r5.length - 1];
                }
            } catch (candleErr) {
                // If MetaApi REST historical data endpoint times out (504), seamless fallback to real-time stream
            }

            if (!c5 && this.stream5MCandle[symbol]) {
                c5 = this.stream5MCandle[symbol];
            }
            if (!c5) {
                const mid = (currentPrice.bid + currentPrice.ask) / 2;
                c5 = { open: mid, high: mid, low: mid, close: mid };
            }

            const o1 = c5.open, h1 = c5.high, l1 = c5.low, cl1 = c5.close;
            const isBull5M = cl1 > o1;
            const isBear5M = cl1 < o1;

            // Strategy filter: for New Strategy (D1), require price to align with Previous Day Close
            const isD1 = attached && attached.strategy && (attached.strategy.includes('D1') || attached.strategy.includes('New Strategy'));
            const pdc = this.dailyClose[symbol] || 0;

            for (const zone of zones) {
                if (!zone.isActive) continue;

                // For New Strategy (D1), enforce Daily PDC filter
                if (isD1 && pdc > 0) {
                    if (zone.direction === 1 && currentPrice.ask < pdc) continue;
                    if (zone.direction === -1 && currentPrice.bid > pdc) continue;
                }
                // For The Big Boys (4H), 4H alignment is strictly enforced during 15M structure generation (c1 > 4H Close),
                // so retracements into valid discount/premium FVGs execute freely without being blocked.

                zone.ageBars = (zone.ageBars || 0) + 1;
                if (zone.ageBars > 150) {
                    zone.isActive = false;
                    continue;
                }

                // --- BEARISH SETUP (Waiting for 5M reversal inside Bearish FVG) ---
                if (zone.direction === -1) {
                    const inZone = (h1 >= zone.zoneBottom);
                    if (!inZone && (!zone.lastOppLow || zone.lastOppLow === 0)) continue;

                    if (isBull5M) {
                        zone.lastOppLow = l1;
                        zone.cand1Seen = false;
                        continue;
                    } else if (isBear5M && zone.lastOppLow > 0) {
                        let trigger = false;
                        if (cl1 < zone.lastOppLow) trigger = true;
                        else if (!zone.cand1Seen) {
                            zone.cand1Seen = true;
                            continue;
                        } else if (zone.cand1Seen) {
                            trigger = true;
                        }

                        if (trigger) {
                            const entryPrice = currentPrice.bid;
                            let slPrice = zone.zoneTop;
                            const minSlDist = getMinSlDist(symbol, currentPrice);
                            if (slPrice < entryPrice + minSlDist) slPrice = entryPrice + minSlDist;
                            const digits = getSymbolDigits(symbol);
                            slPrice = parseFloat(slPrice.toFixed(digits));

                            const riskDist = slPrice - entryPrice;
                            const lots = this.calculateLotSize(connection, symbol, entryPrice, slPrice, accRisk);
                            if (!lots || lots <= 0) {
                                addEngineLog(`[ORDER SKIPPED] Lot size calculated as 0 for ${symbol}`);
                                break;
                            }

                            addEngineLog(`[ORDER EXECUTION] Placing SELL on ${symbol} | Risk: ${accRisk}% | Lots: ${lots} | SL: ${slPrice} | Risk Dist: ${riskDist.toFixed(2)}`);
                            const result = await connection.createMarketSellOrder(symbol, lots, slPrice, 0, {
                                comment: `Ladder5M Risk:${riskDist.toFixed(2)}`,
                                magic: MAGIC_NUMBER
                            });

                            addEngineLog(`[SELL ENTERED SUCCESS] Order ID: ${result ? result.orderId : 'Accepted'} on ${symbol}`);
                            zone.isActive = false;
                            const liveAcc = connection.terminalState ? connection.terminalState.accountInformation : null;
                            this.sendSyncPayload({
                                login: liveAcc ? String(liveAcc.login) : '161787744',
                                server: liveAcc ? liveAcc.server : 'Exness-MT5Real21',
                                event: 'OPEN',
                                activeTrade: {
                                    symbol: symbol,
                                    type: 'SELL',
                                    lots: lots,
                                    entry: entryPrice.toFixed(2),
                                    target: 'Stepped Ladder',
                                    trailing: 'Initial SL',
                                    pnl: '+$0.00'
                                }
                            });
                            break;
                        }
                    }
                }
                // --- BULLISH SETUP (Waiting for 5M reversal inside Bullish FVG) ---
                else if (zone.direction === 1) {
                    const inZone = (l1 <= zone.zoneTop);
                    if (!inZone && (!zone.lastOppHigh || zone.lastOppHigh === 0)) continue;

                    if (isBear5M) {
                        zone.lastOppHigh = h1;
                        zone.cand1Seen = false;
                        continue;
                    } else if (isBull5M && zone.lastOppHigh > 0) {
                        let trigger = false;
                        if (cl1 > zone.lastOppHigh) trigger = true;
                        else if (!zone.cand1Seen) {
                            zone.cand1Seen = true;
                            continue;
                        } else if (zone.cand1Seen) {
                            trigger = true;
                        }

                        if (trigger) {
                            const entryPrice = currentPrice.ask;
                            let slPrice = zone.zoneBottom;
                            const minSlDist = getMinSlDist(symbol, currentPrice);
                            if (slPrice > entryPrice - minSlDist) slPrice = entryPrice - minSlDist;
                            const digits = getSymbolDigits(symbol);
                            slPrice = parseFloat(slPrice.toFixed(digits));

                            const riskDist = entryPrice - slPrice;
                            const lots = this.calculateLotSize(connection, symbol, entryPrice, slPrice, accRisk);
                            if (!lots || lots <= 0) {
                                addEngineLog(`[ORDER SKIPPED] Lot size calculated as 0 for ${symbol}`);
                                break;
                            }

                            addEngineLog(`[ORDER EXECUTION] Placing BUY on ${symbol} | Risk: ${accRisk}% | Lots: ${lots} | SL: ${slPrice} | Risk Dist: ${riskDist.toFixed(2)}`);
                            const result = await connection.createMarketBuyOrder(symbol, lots, slPrice, 0, {
                                comment: `Ladder5M Risk:${riskDist.toFixed(2)}`,
                                magic: MAGIC_NUMBER
                            });

                            addEngineLog(`[BUY ENTERED SUCCESS] Order ID: ${result ? result.orderId : 'Accepted'} on ${symbol}`);
                            zone.isActive = false;
                            const liveAcc = connection.terminalState ? connection.terminalState.accountInformation : null;
                            this.sendSyncPayload({
                                login: liveAcc ? String(liveAcc.login) : '161787744',
                                server: liveAcc ? liveAcc.server : 'Exness-MT5Real21',
                                event: 'OPEN',
                                activeTrade: {
                                    symbol: symbol,
                                    type: 'BUY',
                                    lots: lots,
                                    entry: entryPrice.toFixed(2),
                                    target: 'Stepped Ladder',
                                    trailing: 'Initial SL',
                                    pnl: '+$0.00'
                                }
                            });
                            break;
                        }
                    }
                }
            }
        } catch (e) {
            addEngineLog(`[Trade Execution Error] on ${symbol}: ${e.message}`);
        }
    }

    async manageOpenPositions(connection) {
        try {
            const positions = connection.terminalState ? connection.terminalState.positions : [];
            if (!positions || positions.length === 0) return;

            for (const pos of positions) {
                if (pos.magic !== MAGIC_NUMBER) continue;

                const openPrice = pos.openPrice;
                const currentPrice = pos.currentPrice;
                const sl = pos.stopLoss;

                // Extract risk distance from comment: "Ladder5M Risk:1.25"
                let riskDist = 0;
                if (pos.comment && pos.comment.includes('Risk:')) {
                    const match = pos.comment.match(/Risk:([0-9.]+)/);
                    if (match && match[1]) riskDist = parseFloat(match[1]);
                }
                if (riskDist <= 0 && sl > 0) {
                    riskDist = Math.abs(openPrice - sl);
                }
                if (riskDist <= 0) continue;

                let curR = 0;
                if (pos.type === 'POSITION_TYPE_BUY') {
                    curR = (currentPrice - openPrice) / riskDist;
                } else if (pos.type === 'POSITION_TYPE_SELL') {
                    curR = (openPrice - currentPrice) / riskDist;
                }

                const isDec1MLeg = pos.comment && pos.comment.includes('Dec1M_');
                const lockedR = isDec1MLeg ? getDec1mLockedR(curR) : getLadderLockedR(curR);
                if (lockedR >= 0.0) {
                    const digits = getSymbolDigits(pos.symbol);
                    const stepEps = isForexSymbol(pos.symbol) ? 0.00001 : 0.05;
                    let targetSL = 0;
                    if (pos.type === 'POSITION_TYPE_BUY') {
                        targetSL = parseFloat((openPrice + (lockedR * riskDist)).toFixed(digits));
                        if (targetSL > sl + stepEps) {
                            console.log(`[Ladder Trail] Moving BUY SL on ${pos.symbol} to Lock +${lockedR}R (New SL: ${targetSL.toFixed(digits)})`);
                            await connection.modifyPosition(pos.id, targetSL, pos.takeProfit);
                            const liveAcc = connection.terminalState ? connection.terminalState.accountInformation : null;
                            this.sendSyncPayload({
                                login: liveAcc ? String(liveAcc.login) : '161787744',
                                server: liveAcc ? liveAcc.server : 'Exness-MT5Real21',
                                event: 'TRAILING',
                                activeTrade: {
                                    symbol: pos.symbol,
                                    type: 'BUY',
                                    lots: pos.volume,
                                    entry: openPrice.toFixed(digits),
                                    target: 'Stepped Ladder',
                                    trailing: `+${lockedR.toFixed(1)}R Locked`,
                                    pnl: `${pos.unrealizedProfit >= 0 ? '+' : ''}$${(pos.unrealizedProfit || 0).toFixed(2)}`
                                }
                            });
                        }
                    } else if (pos.type === 'POSITION_TYPE_SELL') {
                        targetSL = parseFloat((openPrice - (lockedR * riskDist)).toFixed(digits));
                        if (targetSL < sl - stepEps || sl === 0) {
                            console.log(`[Ladder Trail] Moving SELL SL on ${pos.symbol} to Lock +${lockedR}R (New SL: ${targetSL.toFixed(digits)})`);
                            await connection.modifyPosition(pos.id, targetSL, pos.takeProfit);
                            const liveAcc = connection.terminalState ? connection.terminalState.accountInformation : null;
                            this.sendSyncPayload({
                                login: liveAcc ? String(liveAcc.login) : '161787744',
                                server: liveAcc ? liveAcc.server : 'Exness-MT5Real21',
                                event: 'TRAILING',
                                activeTrade: {
                                    symbol: pos.symbol,
                                    type: 'SELL',
                                    lots: pos.volume,
                                    entry: openPrice.toFixed(digits),
                                    target: 'Stepped Ladder',
                                    trailing: `+${lockedR.toFixed(1)}R Locked`,
                                    pnl: `${pos.unrealizedProfit >= 0 ? '+' : ''}$${(pos.unrealizedProfit || 0).toFixed(2)}`
                                }
                            });
                        }
                    }
                }
            }
        } catch (e) {
            console.error('Manage positions error:', e.message);
        }
    }
}

module.exports = LitmusCloudEngine;

if (require.main === module) {
    let engine = null;

    // Lightweight HTTP health check & control listener for Render / Cloud deployment
    const http = require('http');
    const port = process.env.PORT || 3000;
    http.createServer(async (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'OPTIONS') {
            res.writeHead(200);
            return res.end();
        }

        if (req.url === '/connect' && req.method === 'POST') {
            let bodyStr = '';
            req.on('data', chunk => { bodyStr += chunk; });
            req.on('end', async () => {
                try {
                    const body = bodyStr ? JSON.parse(bodyStr) : {};
                    const { account_name, strategy, server, account, password, instrument, broker_symbol } = body;
                    if (!server || !account || !password) {
                        res.writeHead(400, { 'Content-Type': 'application/json' });
                        return res.end(JSON.stringify({ success: false, error: 'Broker server, account number, and password are required' }));
                    }

                    const cleanLogin = String(account).trim();
                    const cleanServer = String(server).trim();
                    const cleanPassword = String(password).trim();
                    const selectedStrategy = strategy || 'The Big Boys 4H';
                    const selectedInst = instrument || 'XAUUSD';
                    const headers = { 'auth-token': METAAPI_TOKEN, 'Content-Type': 'application/json' };

                    // 1. Check existing provisioned accounts first
                    const listRes = await fetch('https://mt-provisioning-api-v1.agiliumtrade.agiliumtrade.ai/users/current/accounts', { headers: { 'auth-token': METAAPI_TOKEN } });
                    if (listRes.ok) {
                        const existingList = await listRes.json();
                        const match = Array.isArray(existingList) ? existingList.find(a => String(a.login) === cleanLogin) : null;
                        if (match) {
                            const existingId = match._id || match.id;
                            try {
                                await fetch(`https://mt-provisioning-api-v1.agiliumtrade.agiliumtrade.ai/users/current/accounts/${existingId}/deploy`, { method: 'POST', headers, body: '{}' });
                            } catch (e) {}
                            res.writeHead(200, { 'Content-Type': 'application/json' });
                            return res.end(JSON.stringify({
                                success: true,
                                verified: true,
                                accountId: existingId,
                                account: cleanLogin,
                                server: cleanServer,
                                strategy: selectedStrategy,
                                instrument: selectedInst,
                                broker_symbol: broker_symbol || selectedInst,
                                message: `MT5 account verified, deployed in cloud, and attached to ${selectedStrategy}`
                            }));
                        }
                    }

                    // 2. Provision new MT5 account in MetaApi (handle 202 retry cleanly without timeout)
                    const provisionPayload = JSON.stringify({
                        name: account_name || `Account ${cleanLogin}`,
                        type: 'cloud',
                        login: cleanLogin,
                        platform: 'mt5',
                        password: cleanPassword,
                        server: cleanServer,
                        magic: MAGIC_NUMBER
                    });

                    let metaRes = await fetch('https://mt-provisioning-api-v1.agiliumtrade.agiliumtrade.ai/users/current/accounts', {
                        method: 'POST',
                        headers,
                        body: provisionPayload
                    });
                    let metaData = await metaRes.json().catch(() => ({}));

                    if (metaRes.status === 202) {
                        addEngineLog(`[CONNECT] MetaApi validation started (202) for ${cleanLogin}; returning 202 to client for auto-retry in 63s`);
                        res.writeHead(202, { 'Content-Type': 'application/json' });
                        return res.end(JSON.stringify({
                            success: false,
                            pending: true,
                            retryAfterSeconds: 63,
                            message: 'Validating MT5 credentials with broker (takes ~60s)...'
                        }));
                    }

                    if (metaRes.status === 200 || metaRes.status === 201) {
                        const newAccountId = metaData.id || metaData._id;
                        if (newAccountId) {
                            try {
                                await fetch(`https://mt-provisioning-api-v1.agiliumtrade.agiliumtrade.ai/users/current/accounts/${newAccountId}/deploy`, { method: 'POST', headers, body: '{}' });
                            } catch (e) {}
                        }
                        addEngineLog(`[CONNECT SUCCESS] Provisioned & deployed ${cleanLogin} (${newAccountId}) on ${cleanServer}`);
                        res.writeHead(200, { 'Content-Type': 'application/json' });
                        return res.end(JSON.stringify({
                            success: true,
                            verified: true,
                            accountId: newAccountId || cleanLogin,
                            account: cleanLogin,
                            server: cleanServer,
                            strategy: selectedStrategy,
                            instrument: selectedInst,
                            broker_symbol: broker_symbol || selectedInst,
                            message: `MT5 account verified, deployed in cloud, and attached to ${selectedStrategy}`
                        }));
                    }

                    const errMsg = metaData.message || `MetaApi returned ${metaRes.status}`;
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({ success: false, verified: false, error: `Broker Connection Failed: ${errMsg}` }));
                } catch (err) {
                    res.writeHead(500, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({ success: false, error: err.message }));
                }
            });
            return;
        }

        if (req.url === '/settings' && req.method === 'POST') {
            let bodyStr = '';
            req.on('data', chunk => { bodyStr += chunk; });
            req.on('end', () => {
                try {
                    const body = bodyStr ? JSON.parse(bodyStr) : {};
                    const { login, strategy, riskPercent, instruments, isPaused } = body;
                    if (!engine || !engine.attachedAccounts || engine.attachedAccounts.length === 0) {
                        res.writeHead(404, { 'Content-Type': 'application/json' });
                        return res.end(JSON.stringify({ success: false, error: 'No attached broker accounts found' }));
                    }
                    const attached = login
                        ? engine.attachedAccounts.find(a => String(a.login) === String(login))
                        : engine.attachedAccounts[0];
                    if (!attached) {
                        res.writeHead(404, { 'Content-Type': 'application/json' });
                        return res.end(JSON.stringify({ success: false, error: `Account ${login} not attached` }));
                    }
                    if (strategy) attached.strategy = strategy;
                    if (riskPercent !== undefined && Number(riskPercent) > 0) {
                        attached.riskPercent = Number(riskPercent);
                    }
                    if (Array.isArray(instruments) && instruments.length > 0) {
                        attached.instruments = instruments;
                    }
                    if (isPaused !== undefined) {
                        attached.isPaused = Boolean(isPaused);
                    }
                    attached.localSettingsUpdatedAt = Date.now();
                    addEngineLog(`[SETTINGS UPDATED] Account ${attached.login} | Strategy: ${attached.strategy} | Risk: ${attached.riskPercent}% | Paused: ${attached.isPaused}`);
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({
                        success: true,
                        login: attached.login,
                        strategy: attached.strategy,
                        riskPercent: attached.riskPercent,
                        isPaused: attached.isPaused
                    }));
                } catch (err) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({ success: false, error: err.message }));
                }
            });
            return;
        }

        if (req.url === '/test-trade' && req.method === 'POST') {
            let bodyStr = '';
            req.on('data', chunk => bodyStr += chunk);
            req.on('end', async () => {
                try {
                    if (!engine || !engine.attachedAccounts || engine.attachedAccounts.length === 0) {
                        res.writeHead(400, { 'Content-Type': 'application/json' });
                        return res.end(JSON.stringify({ success: false, error: 'No attached broker accounts found in engine' }));
                    }

                    let reqBody = {};
                    try { reqBody = bodyStr ? JSON.parse(bodyStr) : {}; } catch (e) {}
                    const targetLogin = reqBody.login ? String(reqBody.login) : null;
                    const attached = (targetLogin && engine.attachedAccounts.find(a => String(a.login) === targetLogin))
                        || engine.attachedAccounts[0];

                    const acc = await engine.metaApi.metatraderAccountApi.getAccount(attached.id);
                    let connection = (engine.connections && engine.connections.get(attached.id)) || acc.getStreamingConnection();
                    if (!connection.synchronized) {
                        try {
                            await connection.connect();
                            await connection.waitSynchronized();
                        } catch (e) {}
                    }

                    if (Array.isArray(reqBody.instruments) && reqBody.instruments.length > 0) {
                        attached.instruments = reqBody.instruments;
                    }
                    if (Number(reqBody.riskPercent) > 0) {
                        attached.riskPercent = Number(reqBody.riskPercent);
                    }

                    const terminalState = connection.terminalState;
                    const allowedInstruments = (attached && Array.isArray(attached.instruments) && attached.instruments.length > 0)
                        ? attached.instruments
                        : ['BTCUSD', 'XAUUSD'];

                    let sym = null;
                    let price = null;
                    for (const candidate of SYMBOLS) {
                        if (!matchesAttachedInstrument(candidate, allowedInstruments)) continue;
                        const p = terminalState ? terminalState.price(candidate) : null;
                        if (p && p.ask) {
                            sym = candidate;
                            price = p;
                            break;
                        }
                    }
                    if (!sym) {
                        for (const candidate of SYMBOLS) {
                            const p = terminalState ? terminalState.price(candidate) : null;
                            if (p && p.ask) {
                                sym = candidate;
                                price = p;
                                break;
                            }
                        }
                    }
                    if (!sym || !price || !price.ask) {
                        res.writeHead(400, { 'Content-Type': 'application/json' });
                        return res.end(JSON.stringify({ success: false, error: `No live market quote available for ${allowedInstruments.join(', ')} (market may be closed).` }));
                    }

                    const entryPrice = price.ask;
                    const upperSym = sym.toUpperCase();
                    const slDist = upperSym.includes('BTC') ? 100.0 : (upperSym.includes('NAS') ? 20.0 : 1.50);
                    const slPrice = Number((entryPrice - slDist).toFixed(2));
                    const testRisk = (attached && Number(attached.riskPercent) > 0) ? Number(attached.riskPercent) : RISK_PERCENT;

                    const lots = engine.calculateLotSize(connection, sym, entryPrice, slPrice, testRisk);
                    if (!lots || lots <= 0) {
                        res.writeHead(400, { 'Content-Type': 'application/json' });
                        return res.end(JSON.stringify({ success: false, error: `Skipped: ${testRisk}% risk requires less than 0.01 min lot on ${sym} (would exceed ${testRisk}% risk).` }));
                    }
                    addEngineLog(`[TEST TRADE TRIGGERED] ${attached.login} | Placing ${testRisk}% BUY on ${sym} | Lots: ${lots} | Entry: ${entryPrice} | SL: ${slPrice}`);

                    const result = await connection.createMarketBuyOrder(sym, lots, slPrice, 0, {
                        comment: `TestBot ${testRisk}%`,
                        magic: MAGIC_NUMBER
                    });

                    addEngineLog(`[TEST TRADE SUCCESS] Order ID: ${result ? result.orderId : 'Accepted'} on ${sym}`);

                    engine.sendSyncPayload({
                        login: String(attached.login),
                        server: attached.server,
                        event: 'OPEN',
                        activeTrade: {
                            symbol: sym,
                            type: 'BUY',
                            lots: lots,
                            entry: entryPrice.toFixed(2),
                            target: 'Stepped Ladder',
                            trailing: 'Initial SL',
                            pnl: '+$0.00'
                        }
                    });

                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({
                        success: true,
                        login: attached.login,
                        orderId: result ? result.orderId : 'Accepted',
                        symbol: sym,
                        lots: lots,
                        entry: entryPrice.toFixed(2),
                        sl: slPrice.toFixed(2),
                        riskPercent: testRisk,
                        message: `${testRisk}% Test BUY placed on ${sym} (${lots} lots)`
                    }));
                } catch (tradeErr) {
                    addEngineLog(`[TEST TRADE ERROR] ${tradeErr.message}`);
                    res.writeHead(500, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify({ success: false, error: tradeErr.message }));
                }
            });
            return;
        }

        if (req.url === '/candles') {
            try {
                if (engine && engine.metaApi) {
                    const accId = (engine.attachedAccounts[0] && engine.attachedAccounts[0].id) || '577b0f29-4dc8-45d9-8b47-3472811e1fc7';
                    const acc = await engine.metaApi.metatraderAccountApi.getAccount(accId);
                    const c5 = await acc.getHistoricalCandles('XAUUSDc', '5m', undefined, 120);
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    return res.end(JSON.stringify(c5));
                }
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: err.message }));
            }
        }

        if (req.url.startsWith('/lot-size')) {
            try {
                const sym = 'XAUUSDc';
                const entry = 3946.275;
                const sl = 3945.623;
                const attached = engine && engine.attachedAccounts && engine.attachedAccounts[0];
                const conn = (engine && engine.connections && attached) ? engine.connections.get(attached.id) : null;
                const ts = conn ? conn.terminalState : null;
                const accInfo = ts ? ts.accountInformation : null;
                const specFn = ts && typeof ts.specification === 'function';
                const spec = specFn ? ts.specification(sym) : null;
                const lot = conn ? engine.calculateLotSize(conn, sym, entry, sl, 1.0) : 0;
                res.writeHead(200, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({
                    sym, entry, sl, calculatedLot: lot,
                    accInfo,
                    lastKnownEquity: engine ? engine.lastKnownEquity : null,
                    specFnExists: specFn,
                    spec
                }, null, 2));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: err.message, stack: err.stack }));
            }
        }

        if (req.url === '/restart') {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'restarting' }));
            setTimeout(() => process.exit(0), 1000);
            return;
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            status: 'online',
            service: 'LitmusTrend Cloud Engine',
            strategy: 'Tri-Engine: The Big Boys (4H/15M/5M), New Strategy (D1/15M/5M) & Princess Strategy (4H/15M/5M)',
            symbols: SYMBOLS,
            magicNumber: MAGIC_NUMBER,
            riskPercent: RISK_PERCENT,
            attachedAccounts: engine ? engine.attachedAccounts : [],
            activeEnginesCount: engine ? engine.attachedAccounts.length : 0,
            uptime: process.uptime(),
            zones: engine ? engine.zones : {},
            dailyClose: engine ? engine.dailyClose : {},
            h4Close: engine ? engine.h4Close : {},
            swingHigh: engine ? engine.swingHigh : {},
            swingLow: engine ? engine.swingLow : {},
            liveQuotes: engine ? engine.lastPrices : {},
            logs: engineLogs
        }, null, 2));
    }).listen(port, () => {
        addEngineLog(`Health server listening on port ${port}`);
    });

    const activeAccountId = process.env.METAAPI_ACCOUNT_ID || null;
    if (!METAAPI_TOKEN) {
        addEngineLog('[Notice] Set METAAPI_TOKEN in environment to start live cloud trading.');
    } else {
        engine = new LitmusCloudEngine(METAAPI_TOKEN, activeAccountId);
        engine.start();
    }
}
