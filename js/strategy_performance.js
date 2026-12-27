// ====================================================================
// LITMUSTREND - APPLE-STYLE STRATEGY PERFORMANCE
// Calm, minimalist layout with live broker-free market evaluation
// ====================================================================

const spState = {
    strategy: 'the_big_boys',
    symbol: 'XAUUSD',
    period: 'daily',       // 'daily' | 'weekly' | 'monthly' | 'yearly' | 'all_time'
    monthlyScope: 'rolling30',
    date: null,
    accountAmount: 1000,
    riskPercent: 2.0,
    isCent: false,
    compounding: true,
    expandedTradeId: null,
    openMenu: null,        // 'strategy' | 'period' | null
    loading: false,
    error: null,
    data: null,
    cache: {}
};

const SP_STRATEGIES = [
    { id: 'the_big_boys', name: 'The Big Boys', tf: '4H · 15M · 5M' },
    { id: 'new_strategy', name: 'New Strategy', tf: 'D1 · 15M · 5M' },
    { id: 'princess', name: 'Princess', tf: '4H · 15M · 5M' },
    { id: 'after_market', name: 'After Market', tf: '15M · 5M' },
    { id: 'december_1m', name: 'December 1M', tf: 'D1 · 1M' },
    { id: 'big_boys_daily', name: 'Big Boys Daily', tf: 'D1 · 1H · 15M' }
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
    spState.openMenu = null;
    fetchAndRenderStrategyPerformance();
}

function toggleStrategyPerfMenu(menuName, e) {
    if (e) e.stopPropagation();
    spState.openMenu = (spState.openMenu === menuName) ? null : menuName;
    renderStrategyPerformanceUI();
}

document.addEventListener('click', () => {
    if (spState.openMenu) {
        spState.openMenu = null;
        renderStrategyPerformanceUI();
    }
});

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
    spState.openMenu = null;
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
    let maxDrawdownPct = 0;

    const enriched = tradesChronological.map((t, idx) => {
        const baseEquity = spState.compounding ? runningEquity : startBal;
        const equityInAccountUnits = spState.isCent ? baseEquity * 100 : baseEquity;
        const targetRiskUnits = equityInAccountUnits * (riskPct / 100);
        const slDist = Math.max(0.00001, Number(t.slDist) || 0.5);
        const lossPerLot = slDist * contractSize;

        let rawLot = lossPerLot > 0 ? (targetRiskUnits / lossPerLot) : minLot;
        let finalLot = rawLot < minLot
            ? minLot
            : Math.max(minLot, Number(Math.min(maxLot, Math.round(rawLot / lotStep) * lotStep).toFixed(2)));

        const actualRiskUnits = finalLot * lossPerLot;
        const actualRiskUsd = spState.isCent ? (actualRiskUnits / 100) : actualRiskUnits;
        const pnlUsd = Number(((t.rResult || 0) * actualRiskUsd).toFixed(2));

        runningEquity = Math.max(0, Number((runningEquity + pnlUsd).toFixed(2)));
        cumR = Number((cumR + (t.rResult || 0)).toFixed(1));

        if (runningEquity > peakEquity) peakEquity = runningEquity;
        const ddPct = peakEquity > 0 ? ((peakEquity - runningEquity) / peakEquity) * 100 : 0;
        if (ddPct > maxDrawdownPct) maxDrawdownPct = ddPct;

        equityPoints.push({ label: t.date, equity: runningEquity, r: cumR });

        return {
            ...t,
            index: idx + 1,
            lotSize: finalLot,
            riskUsd: Number(actualRiskUsd.toFixed(2)),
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
        maxDrawdownPct: Number(maxDrawdownPct.toFixed(1))
    };
}

function renderSpEquityCurveSvg(points) {
    if (!points || points.length < 2) {
        return `<div class="sp-empty-chart">No trades executed in this window.</div>`;
    }
    const w = 720;
    const h = 132;
    const padX = 6;
    const padY = 12;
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
                    <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.18"></stop>
                    <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.0"></stop>
                </linearGradient>
            </defs>
            <path d="${areaPath}" fill="url(#${gradId})"></path>
            <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path>
            <circle cx="${coords[coords.length - 1].x}" cy="${coords[coords.length - 1].y}" r="3.5" fill="${strokeColor}"></circle>
        </svg>
    `;
}

function formatSpDateLabel(dateStr, todayStr) {
    if (!dateStr) return '';
    if (dateStr === todayStr) return 'Today';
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
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' · ' +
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
    const periodMeta = SP_PERIODS.find(p => p.id === spState.period) || SP_PERIODS[0];
    const d = spState.data;
    const rawTradesNewestFirst = (d && Array.isArray(d.trades)) ? d.trades : [];
    const tradesChrono = rawTradesNewestFirst.slice().reverse();
    const financials = calculateTradeFinancials(tradesChrono, d ? d.contractSpec : null);

    const summary = (d && d.summary) || { totalTrades: 0, wins: 0, be: 0, losses: 0, open: 0, netR: 0, winRate: 0, bestR: 0 };
    const pnlPositive = financials.netPnlUsd >= 0;

    // Compact breakdown for Yearly / Beyond Years
    let periodBreakdownHtml = '';
    if ((spState.period === 'yearly' || spState.period === 'all_time') && financials.enrichedNewestFirst.length > 0) {
        const groupMap = new Map();
        const keyLen = spState.period === 'yearly' ? 7 : 4;
        tradesChrono.forEach((tr, i) => {
            const enriched = financials.enrichedNewestFirst[financials.enrichedNewestFirst.length - 1 - i];
            const gk = (tr.date || '').slice(0, keyLen) || 'Other';
            if (!groupMap.has(gk)) groupMap.set(gk, { key: gk, trades: 0, r: 0, pnl: 0 });
            const g = groupMap.get(gk);
            g.trades += 1;
            g.r = Number((g.r + (tr.rResult || 0)).toFixed(1));
            g.pnl = Number((g.pnl + (enriched ? enriched.pnlUsd : 0)).toFixed(2));
        });
        const rows = Array.from(groupMap.values()).sort((a, b) => b.key.localeCompare(a.key));
        periodBreakdownHtml = `
            <div class="sp-section">
                <div class="sp-section-title">${spState.period === 'yearly' ? 'Monthly Breakdown' : 'Annual Breakdown'}</div>
                <div class="sp-breakdown-strip">
                    ${rows.map(r => `
                        <div class="sp-bd-item">
                            <span class="sp-bd-k">${r.key}</span>
                            <span class="sp-bd-v ${r.pnl >= 0 ? 'pos' : 'neg'}">${formatUsdSigned(r.pnl)}</span>
                            <span class="sp-bd-m">${r.trades} trades · ${r.r >= 0 ? '+' : ''}${r.r}R</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    container.innerHTML = `
        <div class="sp-apple-shell">
            <!-- SINGLE-LINE APPLE DROPDOWN TOOLBAR -->
            <div class="sp-top-nav">
                <div class="sp-dropdown-wrap">
                    <button type="button" class="sp-dropdown-trigger ${spState.openMenu === 'strategy' ? 'open' : ''}" onclick="toggleStrategyPerfMenu('strategy', event)" aria-haspopup="listbox" aria-expanded="${spState.openMenu === 'strategy'}">
                        <span class="sp-dd-label">${stratMeta.name}</span>
                        <span class="sp-dd-sub">${stratMeta.tf}</span>
                        <svg class="sp-dd-chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </button>
                    ${spState.openMenu === 'strategy' ? `
                        <div class="sp-dropdown-menu" role="listbox" onclick="event.stopPropagation()">
                            ${SP_STRATEGIES.map(s => `
                                <button type="button" class="sp-dropdown-item ${spState.strategy === s.id ? 'active' : ''}" onclick="setStrategyPerfStrategy('${s.id}')">
                                    <div class="sp-ddi-text">
                                        <span class="sp-ddi-name">${s.name}</span>
                                        <span class="sp-ddi-meta">${s.tf}</span>
                                    </div>
                                    ${spState.strategy === s.id ? '<span class="sp-ddi-check">✓</span>' : ''}
                                </button>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>

                <div class="sp-period-group">
                    <div class="sp-dropdown-wrap">
                        <button type="button" class="sp-dropdown-trigger ${spState.openMenu === 'period' ? 'open' : ''}" onclick="toggleStrategyPerfMenu('period', event)" aria-haspopup="listbox" aria-expanded="${spState.openMenu === 'period'}">
                            <span class="sp-dd-label">${periodMeta.label}</span>
                            <svg class="sp-dd-chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                        </button>
                        ${spState.openMenu === 'period' ? `
                            <div class="sp-dropdown-menu sp-dropdown-menu-right" role="listbox" onclick="event.stopPropagation()">
                                ${SP_PERIODS.map(p => `
                                    <button type="button" class="sp-dropdown-item ${spState.period === p.id ? 'active' : ''}" onclick="setStrategyPerfPeriod('${p.id}')">
                                        <span class="sp-ddi-name">${p.label}</span>
                                        ${spState.period === p.id ? '<span class="sp-ddi-check">✓</span>' : ''}
                                    </button>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                    <button type="button" class="sp-icon-refresh" onclick="fetchAndRenderStrategyPerformance(true)" title="Refresh live market data">↻</button>
                </div>
            </div>

            <!-- SUBTLE DAY / MONTHLY FILTER (NO LABEL CLUTTER) -->
            ${spState.period === 'daily' && d && Array.isArray(d.availableDates) && d.availableDates.length > 0 ? `
                <div class="sp-substrip">
                    ${d.availableDates.slice(0, 7).map(dt => `
                        <button type="button" class="sp-sub-pill ${spState.date === dt ? 'active' : ''}" onclick="setStrategyPerfDate('${dt}')">
                            ${formatSpDateLabel(dt, d.todayDate)}
                        </button>
                    `).join('')}
                </div>
            ` : spState.period === 'monthly' ? `
                <div class="sp-substrip">
                    <button type="button" class="sp-sub-pill ${spState.monthlyScope === 'calendar' ? 'active' : ''}" onclick="setStrategyPerfMonthlyScope('calendar')">This Month</button>
                    <button type="button" class="sp-sub-pill ${spState.monthlyScope === 'rolling30' ? 'active' : ''}" onclick="setStrategyPerfMonthlyScope('rolling30')">Last 60 Days</button>
                </div>
            ` : ''}

            ${spState.loading ? `
                <div class="sp-surface sp-loading-card">
                    <div class="sp-spinner"></div>
                    <span>Loading ${spState.symbol} market data for ${stratMeta.name}...</span>
                </div>
            ` : spState.error ? `
                <div class="sp-surface sp-error-card">
                    <span>${spState.error}</span>
                    <button type="button" class="btn btn-sm btn-primary" onclick="fetchAndRenderStrategyPerformance(true)">Retry</button>
                </div>
            ` : `
                <!-- UNIFIED APPLE HERO SURFACE: PERFORMANCE + INLINE INPUTS + CHART -->
                <div class="sp-surface sp-hero-surface">
                    <div class="sp-hero-top">
                        <div class="sp-hero-headline">
                            <div class="sp-hero-eyebrow">${stratMeta.name} · ${stratMeta.tf}${d && d.feedSource ? ` · ${d.feedSource}` : ''}</div>
                            <div class="sp-hero-pnl ${pnlPositive ? 'pos' : 'neg'}">${formatUsdSigned(financials.netPnlUsd)}</div>
                            <div class="sp-hero-meta">
                                <span>${financials.returnPct >= 0 ? '+' : ''}${financials.returnPct}%</span>
                                <span>·</span>
                                <span>${summary.netR >= 0 ? '+' : ''}${summary.netR}R</span>
                                <span>·</span>
                                <span>Balance $${financials.endingBal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>
                        </div>

                        <div class="sp-inline-controls">
                            <div class="sp-inline-field">
                                <span class="sp-if-label">Capital</span>
                                <div class="sp-if-box">
                                    <span class="sp-if-sym">$</span>
                                    <input id="spAccountAmountInput" type="number" min="1" step="10" value="${spState.accountAmount}" onchange="setStrategyPerfAmount(this.value)" onkeyup="if(event.key==='Enter') setStrategyPerfAmount(this.value)">
                                    <button type="button" class="sp-if-unit" onclick="toggleStrategyPerfCent(!spState.isCent)" title="Toggle USD / USC Cent">${spState.isCent ? 'USC' : 'USD'}</button>
                                </div>
                            </div>
                            <div class="sp-inline-field">
                                <span class="sp-if-label">Risk</span>
                                <div class="sp-if-box">
                                    <input id="spRiskPercentInput" type="number" min="0.1" max="25" step="0.1" value="${spState.riskPercent}" onchange="setStrategyPerfRisk(this.value)" onkeyup="if(event.key==='Enter') setStrategyPerfRisk(this.value)">
                                    <span class="sp-if-sym">%</span>
                                    <button type="button" class="sp-if-unit" onclick="toggleStrategyPerfCompounding(!spState.compounding)" title="Toggle Compounding / Fixed">${spState.compounding ? 'Comp' : 'Fixed'}</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="sp-hero-chart">
                        ${renderSpEquityCurveSvg(financials.equityPoints)}
                    </div>

                    <div class="sp-stats-strip">
                        <div class="sp-stat-cell">
                            <span class="sp-stat-k">Trades</span>
                            <span class="sp-stat-v">${summary.totalTrades}</span>
                        </div>
                        <div class="sp-stat-cell">
                            <span class="sp-stat-k">Win Rate</span>
                            <span class="sp-stat-v">${summary.winRate}%</span>
                        </div>
                        <div class="sp-stat-cell">
                            <span class="sp-stat-k">Best Trade</span>
                            <span class="sp-stat-v">+${summary.bestR}R</span>
                        </div>
                        <div class="sp-stat-cell">
                            <span class="sp-stat-k">Max Drawdown</span>
                            <span class="sp-stat-v">${financials.maxDrawdownPct}%</span>
                        </div>
                    </div>
                </div>

                ${periodBreakdownHtml}

                <!-- CLEAN APPLE LEDGER -->
                <div class="sp-surface sp-ledger-surface">
                    <div class="sp-ledger-header">
                        <span class="sp-section-title">Trades (${financials.enrichedNewestFirst.length})</span>
                        <span class="sp-ledger-note">${spState.symbol} · ${d ? d.evaluationTimeframe : '5M'}</span>
                    </div>

                    ${financials.enrichedNewestFirst.length === 0 ? `
                        <div class="sp-empty-state">
                            No ${stratMeta.name} setups triggered in this window on ${spState.symbol}.
                        </div>
                    ` : `
                        <div class="sp-table-wrap">
                            <table class="sp-clean-table">
                                <thead>
                                    <tr>
                                        <th>Time</th>
                                        <th>Side</th>
                                        <th>Entry → Exit</th>
                                        <th>Stop Loss</th>
                                        <th>Lot Size</th>
                                        <th>Result</th>
                                        <th class="text-right">P&amp;L</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${financials.enrichedNewestFirst.map(tr => {
                                        const isExpanded = spState.expandedTradeId === tr.id;
                                        const rClass = tr.rResult > 0 ? 'pos' : (tr.rResult < 0 ? 'neg' : 'neutral');
                                        const pnlClass = tr.pnlUsd > 0 ? 'pos' : (tr.pnlUsd < 0 ? 'neg' : 'neutral');
                                        return `
                                            <tr class="sp-clean-row ${isExpanded ? 'expanded' : ''}" onclick="toggleStrategyPerfTradeRow('${tr.id}')">
                                                <td>
                                                    <div class="sp-t-main">${spState.period === 'daily' ? formatSpTime(tr.entryTime) : formatSpDateTime(tr.entryTime)}</div>
                                                    <div class="sp-t-sub">Exit ${formatSpTime(tr.exitTime)}</div>
                                                </td>
                                                <td>
                                                    <span class="sp-side-tag ${tr.type === 'BUY' ? 'buy' : 'sell'}">${tr.type}</span>
                                                </td>
                                                <td class="sp-mono">${tr.entryPrice} → ${tr.exitPrice || '—'}</td>
                                                <td class="sp-mono sp-muted">${tr.slPrice}</td>
                                                <td class="sp-mono">${tr.lotSize.toFixed(2)}</td>
                                                <td>
                                                    <span class="sp-r-text ${rClass}">${tr.status === 'OPEN' ? 'OPEN ' : ''}${tr.rResult >= 0 ? '+' : ''}${tr.rResult}R</span>
                                                </td>
                                                <td class="text-right sp-mono sp-pnl-val ${pnlClass}">
                                                    ${formatUsdSigned(tr.pnlUsd)}
                                                </td>
                                            </tr>
                                            ${isExpanded ? `
                                                <tr class="sp-expand-row">
                                                    <td colspan="7">
                                                        <div class="sp-expand-grid">
                                                            <span><strong>Setup:</strong> ${tr.reason}</span>
                                                            <span><strong>Risk:</strong> $${tr.riskUsd.toFixed(2)} (SL dist ${tr.slDist})</span>
                                                            <span><strong>Balance After:</strong> $${tr.balanceAfter.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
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
