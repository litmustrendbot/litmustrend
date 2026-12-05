// ====================================================================
// LITMUSTREND - APPLE-STYLE STRATEGY PERFORMANCE ENGINE
// Evaluates real market candles across all 4 strategies without a broker
// ====================================================================

const spState = {
    strategy: 'the_big_boys',
    symbol: 'XAUUSD',
    period: 'daily',       // 'daily' | 'weekly' | 'monthly' | 'yearly' | 'all_time'
    monthlyScope: 'rolling30', // 'calendar' | 'rolling30'
    date: null,
    accountAmount: 1000,
    riskPercent: 2.0,
    isCent: false,
    compounding: true,
    expandedTradeId: null,
    loading: false,
    error: null,
    data: null,
    cache: {}
};

const SP_STRATEGIES = [
    { id: 'the_big_boys', name: 'The Big Boys', tf: '4H / 15M / 5M', desc: '4H Close Anchor • 15M BOS & FVG • 5M Trigger' },
    { id: 'new_strategy', name: 'New Strategy', tf: 'D1 / 15M / 5M', desc: 'Previous Day Close • 15M FVG • 5M Trigger' },
    { id: 'princess', name: 'Princess Strategy', tf: '4H / 15M / 5M', desc: 'Dual 4H + D1 Confluence • 15M FVG • 5M Trigger' },
    { id: 'after_market', name: 'After Market', tf: '15M POI / 5M', desc: 'NY & After-Market Expansion • 15M POI • 5M' }
];

const SP_PERIODS = [
    { id: 'daily', label: 'Daily' },
    { id: 'weekly', label: 'Weekly' },
    { id: 'monthly', label: 'Monthly' },
    { id: 'yearly', label: 'Yearly' },
    { id: 'all_time', label: 'Beyond Years' }
];

function getSpApiBase() {
    if (typeof API_BASE_URL !== 'undefined' && API_BASE_URL) return API_BASE_URL;
    return (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')
        ? 'https://litmustrend.vercel.app'
        : '';
}

function setStrategyPerfStrategy(strategyId) {
    spState.strategy = strategyId;
    spState.expandedTradeId = null;
    fetchAndRenderStrategyPerformance();
}

function setStrategyPerfSymbol(symbol) {
    spState.symbol = symbol;
    spState.expandedTradeId = null;
    document.querySelectorAll('#spSymbolTabs .todays-pair-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.symbol === symbol);
    });
    fetchAndRenderStrategyPerformance();
}

function setStrategyPerfPeriod(period) {
    spState.period = period;
    spState.expandedTradeId = null;
    if (period !== 'daily') spState.date = null;
    fetchAndRenderStrategyPerformance();
}

function setStrategyPerfDate(dateStr) {
    spState.date = dateStr;
    spState.expandedTradeId = null;
    fetchAndRenderStrategyPerformance();
}

function setStrategyPerfMonthlyScope(scope) {
    spState.monthlyScope = scope;
    fetchAndRenderStrategyPerformance();
}

function setStrategyPerfAmount(val) {
    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
        spState.accountAmount = Math.min(10000000, num);
        renderStrategyPerformanceUI();
    }
}

function setStrategyPerfRisk(val) {
    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
        spState.riskPercent = Math.min(25, Math.max(0.1, Number(num.toFixed(2))));
        renderStrategyPerformanceUI();
    }
}

function toggleStrategyPerfCent(isCent) {
    spState.isCent = Boolean(isCent);
    renderStrategyPerformanceUI();
}

function toggleStrategyPerfCompounding(isComp) {
    spState.compounding = Boolean(isComp);
    renderStrategyPerformanceUI();
}

function toggleStrategyPerfTradeRow(tradeId) {
    spState.expandedTradeId = (spState.expandedTradeId === tradeId) ? null : tradeId;
    renderStrategyPerformanceUI();
}

async function renderStrategyPerformance() {
    if (!spState.data && !spState.loading) {
        await fetchAndRenderStrategyPerformance();
    } else {
        renderStrategyPerformanceUI();
    }
}

async function fetchAndRenderStrategyPerformance(forceRefresh = false) {
    const params = new URLSearchParams({
        strategy: spState.strategy,
        symbol: spState.symbol,
        period: spState.period
    });
    if (spState.period === 'daily' && spState.date) {
        params.set('date', spState.date);
    }
    if (spState.period === 'monthly') {
        params.set('scope', spState.monthlyScope);
    }

    const cacheKey = params.toString();
    if (!forceRefresh && spState.cache[cacheKey] && (Date.now() - spState.cache[cacheKey].ts < 60000)) {
        spState.data = spState.cache[cacheKey].data;
        spState.error = null;
        spState.loading = false;
        renderStrategyPerformanceUI();
        return;
    }

    spState.loading = true;
    spState.error = null;
    renderStrategyPerformanceUI();

    try {
        const res = await fetch(`${getSpApiBase()}/api/portal/strategy-performance?${params.toString()}`);
        const json = await res.json();
        if (!res.ok || !json.success) {
            throw new Error(json.error || `Request failed (${res.status})`);
        }
        spState.data = json;
        spState.cache[cacheKey] = { ts: Date.now(), data: json };
        if (spState.period === 'daily' && json.activeDate) {
            spState.date = json.activeDate;
        }
    } catch (err) {
        spState.error = err.message || 'Unable to load live market data.';
    } finally {
        spState.loading = false;
        renderStrategyPerformanceUI();
    }
}

function calculateTradeFinancials(tradesChronological, contractSpec) {
    const startBal = Number(spState.accountAmount) || 1000;
    const riskPct = Number(spState.riskPercent) || 2.0;
    const contractSize = (contractSpec && contractSpec.contractSize) || 100;
    const minLot = (contractSpec && contractSpec.minLot) || 0.01;
    const maxLot = (contractSpec && contractSpec.maxLot) || 100;
    const lotStep = (contractSpec && contractSpec.lotStep) || 0.01;

    let runningEquity = startBal;
    const equityPoints = [{ label: 'Start', equity: startBal, r: 0 }];
    let cumR = 0;
    let peakEquity = startBal;
    let maxDrawdownDollar = 0;
    let maxDrawdownPct = 0;

    const enriched = tradesChronological.map((t, idx) => {
        const baseEquity = spState.compounding ? runningEquity : startBal;
        // Cent accounts operate in USC (1 USD = 100 USC)
        const equityInAccountUnits = spState.isCent ? baseEquity * 100 : baseEquity;
        const targetRiskUnits = equityInAccountUnits * (riskPct / 100);
        const slDist = Math.max(0.00001, Number(t.slDist) || 0.5);
        const lossPerLot = slDist * contractSize;

        let rawLot = lossPerLot > 0 ? (targetRiskUnits / lossPerLot) : minLot;
        let minLotConstrained = false;
        let finalLot = minLot;
        if (rawLot < minLot) {
            finalLot = minLot;
            minLotConstrained = true;
        } else {
            finalLot = Math.min(maxLot, Math.round(rawLot / lotStep) * lotStep);
            finalLot = Math.max(minLot, Number(finalLot.toFixed(2)));
        }

        const actualRiskUnits = finalLot * lossPerLot;
        const actualRiskUsd = spState.isCent ? (actualRiskUnits / 100) : actualRiskUnits;
        const actualRiskPct = baseEquity > 0 ? (actualRiskUsd / baseEquity) * 100 : riskPct;
        const pnlUsd = Number(((t.rResult || 0) * actualRiskUsd).toFixed(2));

        runningEquity = Math.max(0, Number((runningEquity + pnlUsd).toFixed(2)));
        cumR = Number((cumR + (t.rResult || 0)).toFixed(1));

        if (runningEquity > peakEquity) peakEquity = runningEquity;
        const ddDollar = peakEquity - runningEquity;
        const ddPct = peakEquity > 0 ? (ddDollar / peakEquity) * 100 : 0;
        if (ddDollar > maxDrawdownDollar) maxDrawdownDollar = ddDollar;
        if (ddPct > maxDrawdownPct) maxDrawdownPct = ddPct;

        equityPoints.push({
            label: t.date,
            equity: runningEquity,
            r: cumR
        });

        return {
            ...t,
            index: idx + 1,
            lotSize: finalLot,
            minLotConstrained,
            riskUsd: Number(actualRiskUsd.toFixed(2)),
            actualRiskPct: Number(actualRiskPct.toFixed(2)),
            pnlUsd,
            balanceAfter: runningEquity
        };
    });

    const netPnlUsd = Number((runningEquity - startBal).toFixed(2));
    const returnPct = startBal > 0 ? Number(((netPnlUsd / startBal) * 100).toFixed(1)) : 0;

    return {
        enrichedNewestFirst: enriched.slice().reverse(),
        equityPoints,
        startBal,
        endingBal: runningEquity,
        netPnlUsd,
        returnPct,
        maxDrawdownDollar: Number(maxDrawdownDollar.toFixed(2)),
        maxDrawdownPct: Number(maxDrawdownPct.toFixed(1))
    };
}

function renderSpEquityCurveSvg(points) {
    if (!points || points.length < 2) {
        return `<div class="sp-empty-chart">No trades executed in this window — equity remained flat at $${spState.accountAmount.toLocaleString()}.</div>`;
    }
    const w = 720;
    const h = 150;
    const padX = 12;
    const padY = 16;
    const vals = points.map(p => p.equity);
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const span = Math.max(1, maxV - minV);

    const coords = points.map((p, i) => {
        const x = padX + (i / (points.length - 1)) * (w - padX * 2);
        const y = h - padY - ((p.equity - minV) / span) * (h - padY * 2);
        return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });

    const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${h - padY} L ${coords[0].x} ${h - padY} Z`;
    const isUp = vals[vals.length - 1] >= vals[0];
    const strokeColor = isUp ? '#16a34a' : '#dc2626';
    const gradId = isUp ? 'spGradGreen' : 'spGradRed';

    return `
        <svg viewBox="0 0 ${w} ${h}" class="sp-equity-svg" preserveAspectRatio="none">
            <defs>
                <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.22"></stop>
                    <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.01"></stop>
                </linearGradient>
            </defs>
            <path d="${areaPath}" fill="url(#${gradId})"></path>
            <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path>
            <circle cx="${coords[coords.length - 1].x}" cy="${coords[coords.length - 1].y}" r="4" fill="${strokeColor}"></circle>
        </svg>
    `;
}

function formatSpDateLabel(dateStr, todayStr) {
    if (!dateStr) return '';
    if (dateStr === todayStr) return `Today (${dateStr.slice(5)})`;
    const d = new Date(dateStr + 'T12:00:00Z');
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function formatSpTime(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatSpDateTime(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' +
        d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatUsdSigned(val) {
    const abs = Math.abs(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return val >= 0 ? `+$${abs}` : `-$${abs}`;
}

function renderStrategyPerformanceUI() {
    const container = document.getElementById('strategyPerformanceContainer');
    if (!container) return;

    const stratMeta = SP_STRATEGIES.find(s => s.id === spState.strategy) || SP_STRATEGIES[0];
    const d = spState.data;
    const rawTradesNewestFirst = (d && Array.isArray(d.trades)) ? d.trades : [];
    const tradesChrono = rawTradesNewestFirst.slice().reverse();
    const financials = calculateTradeFinancials(tradesChrono, d ? d.contractSpec : null);

    const summary = (d && d.summary) || { totalTrades: 0, wins: 0, be: 0, losses: 0, open: 0, netR: 0, winRate: 0, bestR: 0 };
    const pnlPositive = financials.netPnlUsd >= 0;

    // Group breakdown for Yearly / Beyond Years
    let periodBreakdownHtml = '';
    if ((spState.period === 'yearly' || spState.period === 'all_time') && financials.enrichedNewestFirst.length > 0) {
        const groupMap = new Map();
        const keyLen = spState.period === 'yearly' ? 7 : 4; // YYYY-MM or YYYY
        tradesChrono.forEach((tr, i) => {
            const enriched = financials.enrichedNewestFirst[financials.enrichedNewestFirst.length - 1 - i];
            const gk = (tr.date || '').slice(0, keyLen) || 'Other';
            if (!groupMap.has(gk)) groupMap.set(gk, { key: gk, trades: 0, wins: 0, r: 0, pnl: 0 });
            const g = groupMap.get(gk);
            g.trades += 1;
            if (tr.status === 'WIN') g.wins += 1;
            g.r = Number((g.r + (tr.rResult || 0)).toFixed(1));
            g.pnl = Number((g.pnl + (enriched ? enriched.pnlUsd : 0)).toFixed(2));
        });
        const rows = Array.from(groupMap.values()).sort((a, b) => b.key.localeCompare(a.key));
        periodBreakdownHtml = `
            <div class="sp-card sp-breakdown-card">
                <div class="sp-card-header-row">
                    <div>
                        <div class="sp-card-title">${spState.period === 'yearly' ? 'Monthly Breakdown' : 'Year-by-Year Performance'}</div>
                        <div class="sp-card-subtitle">Real market candle evaluation on ${spState.symbol}</div>
                    </div>
                </div>
                <div class="sp-breakdown-grid">
                    ${rows.map(r => `
                        <div class="sp-breakdown-pill">
                            <div class="sp-bd-top">
                                <span class="sp-bd-label">${r.key}</span>
                                <span class="sp-bd-r ${r.r >= 0 ? 'pos' : 'neg'}">${r.r >= 0 ? '+' : ''}${r.r}R</span>
                            </div>
                            <div class="sp-bd-pnl ${r.pnl >= 0 ? 'pos' : 'neg'}">${formatUsdSigned(r.pnl)}</div>
                            <div class="sp-bd-meta">${r.trades} trades • ${r.wins} wins</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // Verified Multi-Year Historical Audit strip for Beyond Years
    let multiYearAuditHtml = '';
    if (spState.period === 'all_time' && window.STRATEGY_BACKTEST_DATA && window.STRATEGY_BACKTEST_DATA[spState.strategy]) {
        const bt = window.STRATEGY_BACKTEST_DATA[spState.strategy];
        multiYearAuditHtml = `
            <div class="sp-card sp-audit-banner">
                <div class="sp-audit-left">
                    <span class="sp-pill-badge">Verified ${bt.total_months}-Month Historical Audit</span>
                    <div class="sp-audit-title">${bt.name} (${bt.timeframe})</div>
                    <div class="sp-audit-sub">${bt.total_trades.toLocaleString()} historical trades • +${bt.total_r.toLocaleString()}R total return • ${bt.win_rate}% win rate</div>
                </div>
                <div class="sp-audit-right">
                    <button type="button" class="btn btn-sm btn-outline" onclick="switchLitmusView('strategy_journal'); openStrategyPlaybook('${spState.strategy}')">Open Full Audit →</button>
                </div>
            </div>
        `;
    }

    container.innerHTML = `
        <div class="sp-shell">
            <!-- TOP STRATEGY SELECTOR -->
            <div class="sp-strategy-grid">
                ${SP_STRATEGIES.map(s => `
                    <button type="button" class="sp-strategy-card ${spState.strategy === s.id ? 'active' : ''}" onclick="setStrategyPerfStrategy('${s.id}')">
                        <div class="sp-sc-top">
                            <span class="sp-sc-name">${s.name}</span>
                            <span class="sp-sc-tf">${s.tf}</span>
                        </div>
                        <div class="sp-sc-desc">${s.desc}</div>
                    </button>
                `).join('')}
            </div>

            <!-- PERIOD SEGMENTED CONTROL + LIVE STATUS -->
            <div class="sp-toolbar">
                <div class="sp-segmented" role="tablist" aria-label="Timeframe period">
                    ${SP_PERIODS.map(p => `
                        <button type="button" class="sp-seg-btn ${spState.period === p.id ? 'active' : ''}" onclick="setStrategyPerfPeriod('${p.id}')">${p.label}</button>
                    `).join('')}
                </div>

                <div class="sp-status-group">
                    ${d ? `
                        <span class="sp-live-pill ${d.marketOpen ? 'live' : 'closed'}">
                            <span class="sp-live-dot"></span>
                            ${d.marketOpen ? 'Market Live' : 'Latest Session'} • ${d.evaluationTimeframe}
                        </span>
                    ` : ''}
                    <button type="button" class="sp-refresh-btn" onclick="fetchAndRenderStrategyPerformance(true)" title="Refresh live market candles">
                        ↻ Refresh
                    </button>
                </div>
            </div>

            <!-- DATE / MONTHLY SCOPE SELECTOR -->
            ${spState.period === 'daily' && d && Array.isArray(d.availableDates) && d.availableDates.length > 0 ? `
                <div class="sp-date-strip">
                    <span class="sp-date-label">Session Day:</span>
                    ${d.availableDates.slice(0, 7).map(dt => `
                        <button type="button" class="sp-date-pill ${spState.date === dt ? 'active' : ''}" onclick="setStrategyPerfDate('${dt}')">
                            ${formatSpDateLabel(dt, d.todayDate)}
                        </button>
                    `).join('')}
                </div>
            ` : ''}

            ${spState.period === 'monthly' ? `
                <div class="sp-date-strip">
                    <span class="sp-date-label">Monthly Window:</span>
                    <button type="button" class="sp-date-pill ${spState.monthlyScope === 'calendar' ? 'active' : ''}" onclick="setStrategyPerfMonthlyScope('calendar')">Current Calendar Month</button>
                    <button type="button" class="sp-date-pill ${spState.monthlyScope === 'rolling30' ? 'active' : ''}" onclick="setStrategyPerfMonthlyScope('rolling30')">Last 60 Days (Full 15M)</button>
                </div>
            ` : ''}

            <!-- ACCOUNT CAPITAL & RISK SIMULATOR BAR -->
            <div class="sp-card sp-sim-bar">
                <div class="sp-sim-field">
                    <div class="sp-sim-label-row">
                        <label for="spAccountAmountInput">Account Size</label>
                        <div class="sp-mini-toggle">
                            <button type="button" class="${!spState.isCent ? 'active' : ''}" onclick="toggleStrategyPerfCent(false)">USD</button>
                            <button type="button" class="${spState.isCent ? 'active' : ''}" onclick="toggleStrategyPerfCent(true)">USC Cent</button>
                        </div>
                    </div>
                    <div class="sp-input-wrap">
                        <span class="sp-input-prefix">$</span>
                        <input id="spAccountAmountInput" type="number" min="1" step="10" value="${spState.accountAmount}" onchange="setStrategyPerfAmount(this.value)" onkeyup="if(event.key==='Enter') setStrategyPerfAmount(this.value)">
                    </div>
                    <div class="sp-quick-chips">
                        ${[50, 100, 500, 1000, 5000, 10000].map(amt => `
                            <button type="button" class="sp-chip ${spState.accountAmount === amt ? 'active' : ''}" onclick="setStrategyPerfAmount(${amt})">$${amt.toLocaleString()}</button>
                        `).join('')}
                    </div>
                </div>

                <div class="sp-sim-field">
                    <div class="sp-sim-label-row">
                        <label for="spRiskPercentInput">Risk Per Trade</label>
                        <div class="sp-mini-toggle">
                            <button type="button" class="${spState.compounding ? 'active' : ''}" onclick="toggleStrategyPerfCompounding(true)">Compounding</button>
                            <button type="button" class="${!spState.compounding ? 'active' : ''}" onclick="toggleStrategyPerfCompounding(false)">Fixed $</button>
                        </div>
                    </div>
                    <div class="sp-input-wrap">
                        <input id="spRiskPercentInput" type="number" min="0.1" max="25" step="0.1" value="${spState.riskPercent}" onchange="setStrategyPerfRisk(this.value)" onkeyup="if(event.key==='Enter') setStrategyPerfRisk(this.value)">
                        <span class="sp-input-suffix">%</span>
                    </div>
                    <div class="sp-quick-chips">
                        ${[0.5, 1, 2, 3, 5, 10].map(pct => `
                            <button type="button" class="sp-chip ${spState.riskPercent === pct ? 'active' : ''}" onclick="setStrategyPerfRisk(${pct})">${pct}%</button>
                        `).join('')}
                    </div>
                </div>
            </div>

            ${spState.loading ? `
                <div class="sp-card sp-loading-card">
                    <div class="sp-spinner"></div>
                    <div>Evaluating real ${spState.symbol} market candles for <strong>${stratMeta.name}</strong>...</div>
                </div>
            ` : spState.error ? `
                <div class="sp-card sp-error-card">
                    <div><strong>Could not load live market candles:</strong> ${spState.error}</div>
                    <button type="button" class="btn btn-sm btn-primary" onclick="fetchAndRenderStrategyPerformance(true)">Retry</button>
                </div>
            ` : `
                <!-- KPI SUMMARY STRIP -->
                <div class="sp-kpi-grid">
                    <div class="sp-kpi-card">
                        <div class="sp-kpi-label">Net Profit / Loss</div>
                        <div class="sp-kpi-val ${pnlPositive ? 'pos' : 'neg'}">${formatUsdSigned(financials.netPnlUsd)}</div>
                        <div class="sp-kpi-sub">${financials.returnPct >= 0 ? '+' : ''}${financials.returnPct}% • ${summary.netR >= 0 ? '+' : ''}${summary.netR}R</div>
                    </div>
                    <div class="sp-kpi-card">
                        <div class="sp-kpi-label">Projected Balance</div>
                        <div class="sp-kpi-val">$${financials.endingBal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        <div class="sp-kpi-sub">From $${financials.startBal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    </div>
                    <div class="sp-kpi-card">
                        <div class="sp-kpi-label">Bot Trades Taken</div>
                        <div class="sp-kpi-val">${summary.totalTrades}</div>
                        <div class="sp-kpi-sub">${summary.wins}W • ${summary.be} BE • ${summary.losses}L${summary.open ? ` • ${summary.open} Open` : ''}</div>
                    </div>
                    <div class="sp-kpi-card">
                        <div class="sp-kpi-label">Win Rate / Max DD</div>
                        <div class="sp-kpi-val">${summary.winRate}%</div>
                        <div class="sp-kpi-sub">Best +${summary.bestR}R • DD -$${financials.maxDrawdownDollar.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${financials.maxDrawdownPct}%)</div>
                    </div>
                </div>

                <!-- EQUITY CURVE -->
                <div class="sp-card sp-chart-card">
                    <div class="sp-card-header-row">
                        <div>
                            <div class="sp-card-title">${stratMeta.name} — Equity Curve (${spState.symbol})</div>
                            <div class="sp-card-subtitle">Simulated with $${spState.accountAmount.toLocaleString()} starting capital at ${spState.riskPercent}% risk per trade${spState.isCent ? ' (USC Cent)' : ''}</div>
                        </div>
                        <div class="sp-chart-badge ${pnlPositive ? 'pos' : 'neg'}">${formatUsdSigned(financials.netPnlUsd)}</div>
                    </div>
                    ${renderSpEquityCurveSvg(financials.equityPoints)}
                </div>

                ${multiYearAuditHtml}
                ${periodBreakdownHtml}

                <!-- TRADE LEDGER TABLE -->
                <div class="sp-card sp-table-card">
                    <div class="sp-card-header-row">
                        <div>
                            <div class="sp-card-title">Executed Strategy Trades (${financials.enrichedNewestFirst.length})</div>
                            <div class="sp-card-subtitle">Exact signals the bot would have taken on ${spState.symbol} without a broker connected • Click any trade for setup details</div>
                        </div>
                    </div>

                    ${financials.enrichedNewestFirst.length === 0 ? `
                        <div class="sp-empty-state">
                            No valid <strong>${stratMeta.name}</strong> setups triggered in this window on ${spState.symbol}. Try switching to <strong>Weekly</strong> or another session day.
                        </div>
                    ` : `
                        <div class="sp-table-wrap">
                            <table class="sp-table">
                                <thead>
                                    <tr>
                                        <th>Time</th>
                                        <th>Side</th>
                                        <th>Entry → Exit</th>
                                        <th>Stop Loss</th>
                                        <th>Lot Size</th>
                                        <th>Risk ($)</th>
                                        <th>Result</th>
                                        <th class="text-right">Gain / Loss</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${financials.enrichedNewestFirst.map(tr => {
                                        const isExpanded = spState.expandedTradeId === tr.id;
                                        const rClass = tr.rResult > 0 ? 'pos' : (tr.rResult < 0 ? 'neg' : 'neutral');
                                        const pnlClass = tr.pnlUsd > 0 ? 'pos' : (tr.pnlUsd < 0 ? 'neg' : 'neutral');
                                        return `
                                            <tr class="sp-trade-row ${isExpanded ? 'expanded' : ''}" onclick="toggleStrategyPerfTradeRow('${tr.id}')">
                                                <td>
                                                    <div class="sp-cell-main">${spState.period === 'daily' ? formatSpTime(tr.entryTime) : formatSpDateTime(tr.entryTime)}</div>
                                                    <div class="sp-cell-sub">Exit ${formatSpTime(tr.exitTime)}</div>
                                                </td>
                                                <td>
                                                    <span class="sp-side-pill ${tr.type === 'BUY' ? 'buy' : 'sell'}">${tr.type}</span>
                                                </td>
                                                <td class="sp-mono">
                                                    <div>${tr.entryPrice} → ${tr.exitPrice || '—'}</div>
                                                </td>
                                                <td class="sp-mono">
                                                    <div>${tr.slPrice}</div>
                                                    <div class="sp-cell-sub">Dist: ${tr.slDist}</div>
                                                </td>
                                                <td>
                                                    <span class="sp-lot-pill">${tr.lotSize.toFixed(2)} lots</span>
                                                    ${tr.minLotConstrained ? `<div class="sp-cell-warn">Min 0.01 (${tr.actualRiskPct}%)</div>` : ''}
                                                </td>
                                                <td class="sp-mono">$${tr.riskUsd.toFixed(2)}</td>
                                                <td>
                                                    <span class="sp-r-pill ${rClass}">${tr.status === 'OPEN' ? 'OPEN ' : ''}${tr.rResult >= 0 ? '+' : ''}${tr.rResult}R</span>
                                                </td>
                                                <td class="text-right sp-mono sp-pnl-cell ${pnlClass}">
                                                    ${formatUsdSigned(tr.pnlUsd)}
                                                    <div class="sp-cell-sub">Bal: $${tr.balanceAfter.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                </td>
                                            </tr>
                                            ${isExpanded ? `
                                                <tr class="sp-detail-row">
                                                    <td colspan="8">
                                                        <div class="sp-detail-box">
                                                            <div><strong>Rule Match:</strong> ${tr.reason}</div>
                                                            <div><strong>Entry Timestamp:</strong> ${tr.entryTime}</div>
                                                            <div><strong>Exit Timestamp:</strong> ${tr.exitTime || 'Active'}</div>
                                                            <div><strong>Outcome:</strong> ${tr.status} (${tr.rResult >= 0 ? '+' : ''}${tr.rResult}R) • <strong>Recommended Lot:</strong> ${tr.lotSize.toFixed(2)} lots</div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ` : ''}
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    `}
                </div>
            `}
        </div>
    `;
}
