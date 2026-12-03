/* ====================================================================
   LITMUSTREND — STRATEGY PLAYBOOKS & VECTOR DIAGRAMS
   Self-contained educational breakdown + Apple-clean SVG schematics.
   ==================================================================== */

window.STRATEGY_PLAYBOOKS = {
    the_big_boys: {
        marketOpen: 'At the start of the session, the bot checks the 4-Hour (4H) chart to establish institutional directional bias. It looks for major swing highs/lows where retail stops sit, waiting for price to sweep a 4H liquidity pool or confirm a clear 4H bullish/bearish structure before looking for trades in that direction.',
        formation: 'Once 4H bias is locked, price must pull back into an unmitigated 15-Minute (15M) Fair Value Gap (FVG) or discount/premium Order Block. This 15M Point of Interest (POI) represents institutional order flow waiting to be filled.',
        entryPattern: 'Inside the tapped 15M zone, the bot drops to the 5-Minute (5M) chart and waits for a decisive Market Structure Shift (MSS) or reversal candle close confirming buyers/sellers have stepped in. Entry is executed on the 5M confirmation close.',
        tradeManagement: 'Stop Loss is placed strictly beyond the 15M/5M origin swing. As soon as price reaches +2.0R, the bot automatically moves Stop Loss to Break-Even (zero risk). Remaining profits are captured using a Stepped Trailing Ladder all the way to +10R / +20R runners.',
        diagram: {
            htfLabel: '4H Bias & Liquidity Sweep',
            poiLabel: '15M FVG / Order Block POI',
            entryLabel: '5M Reversal Close',
            mgmtLabel: 'BE +2R → Trailing Ladder',
            sweepText: '4H Liquidity Swept',
            slText: 'SL below Origin',
            tpText: 'Runner Target (+10R–20R)'
        }
    },
    new_strategy: {
        marketOpen: 'At the daily rollover / market open, the bot marks the Previous Day Close (PDC) on the Daily (D1) chart. This single horizontal level acts as a binary directional filter: above PDC = Longs Only; below PDC = Shorts Only.',
        formation: 'Trading strictly in alignment with the D1 PDC settlement flow, the bot scans the 15-Minute (15M) chart for fresh, unmitigated Fair Value Gaps (FVGs) formed by strong displacement candles in the direction of the daily bias.',
        entryPattern: 'When price retraces into the 15M FVG discount/premium zone, the bot monitors the 5-Minute (5M) chart for a reversal confirmation candle (engulfing / displacement close back in the PDC direction) before triggering the order.',
        tradeManagement: 'Stop Loss sits just outside the 15M FVG structure. Risk is dynamically sized to your exact account percentage. At +2.0R, Break-Even locks in safety, and stepped trailing protects unrealized gains through NY expansion.',
        diagram: {
            htfLabel: 'D1 Previous Day Close (PDC)',
            poiLabel: '15M Displacement FVG',
            entryLabel: '5M Confirmation Close',
            mgmtLabel: 'BE +2R → Stepped Trail',
            sweepText: 'Above PDC = Longs Only',
            slText: 'SL outside 15M FVG',
            tpText: 'NY Expansion Target'
        }
    },
    princess: {
        marketOpen: 'At market open, Princess Strategy aligns the Weekly (W1) / Daily (D1) macro flow with the 4-Hour (4H) structure. It identifies where central bank settlement bias is pushing price and filters out all counter-trend noise.',
        formation: 'Price must sweep early session liquidity (such as Asian range lows/highs or equal lows/highs) and tap directly into an unmitigated 15-Minute (15M) Origin Demand or Supply POI left behind by institutional displacement.',
        entryPattern: 'Upon tapping the 15M Origin POI, the bot waits on the 5-Minute (5M) / 3-Minute (3M) chart for a sharp rejection wick and reversal structure close, entering with tight institutional precision.',
        tradeManagement: 'Stop Loss is anchored tightly beneath the origin POI. Break-Even engages automatically at +2.0R, followed by a stepped profit-protection ladder targeting +12.0R to +15.0R expansions during London/NY overlap.',
        diagram: {
            htfLabel: 'D1 / 4H Settlement Bias',
            poiLabel: 'Session Sweep → 15M Origin POI',
            entryLabel: '5M / 3M Rejection Close',
            mgmtLabel: 'BE +2R → +12R–15R Trail',
            sweepText: 'Asian / Equal Lows Swept',
            slText: 'Tight SL under Origin',
            tpText: 'Full Expansion (+12R–15R)'
        }
    },
    after_market: {
        marketOpen: 'After Market Strategy (AMS) focuses on post-session liquidity resets. At market open, it marks the prior session high/low and waits for false breakouts or stop-hunts that trap late retail traders.',
        formation: 'Once price sweeps the prior session boundary and snaps back inside range, a 15-Minute (15M) Point of Interest (FVG or mitigation block) is armed in memory as the institutional reversal zone.',
        entryPattern: 'The bot drops to the 5-Minute (5M) chart and executes immediately on the first clean 5M reversal close inside the tapped 15M POI, capturing the sharp mean-reversion move.',
        tradeManagement: 'Stop Loss is placed behind the sweep extreme. Risk is controlled per setup with automatic Break-Even at +2.0R and a disciplined daily loss guard (3 losses max per day) to protect capital.',
        diagram: {
            htfLabel: 'Session High / Low Range',
            poiLabel: 'Stop-Hunt Sweep → 15M POI',
            entryLabel: '5M Mean-Reversion Close',
            mgmtLabel: 'BE +2R → Daily Guard (3)',
            sweepText: 'False Breakout Sweep',
            slText: 'SL behind Sweep Wick',
            tpText: 'Opposing Liquidity Pool'
        }
    }
};

window.renderStrategySvgDiagram = function (key) {
    const pb = (window.STRATEGY_PLAYBOOKS || {})[key] || window.STRATEGY_PLAYBOOKS.princess;
    const d = pb.diagram;

    return `
        <svg viewBox="0 0 860 320" width="100%" height="auto" class="strategy-diagram-svg" role="img" aria-label="Strategy execution flow diagram">
            <defs>
                <linearGradient id="poiGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#0284c7" stop-opacity="0.18"/>
                    <stop offset="100%" stop-color="#0284c7" stop-opacity="0.04"/>
                </linearGradient>
                <linearGradient id="tpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#16a34a" stop-opacity="0.20"/>
                    <stop offset="100%" stop-color="#16a34a" stop-opacity="0.03"/>
                </linearGradient>
            </defs>

            <!-- Subtle Grid -->
            <line x1="20" y1="70" x2="840" y2="70" stroke="currentColor" stroke-opacity="0.07" stroke-dasharray="4 4"/>
            <line x1="20" y1="150" x2="840" y2="150" stroke="currentColor" stroke-opacity="0.07" stroke-dasharray="4 4"/>
            <line x1="20" y1="230" x2="840" y2="230" stroke="currentColor" stroke-opacity="0.07" stroke-dasharray="4 4"/>

            <!-- Phase 1: HTF / Market Open Reference Line -->
            <line x1="40" y1="185" x2="360" y2="185" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 4"/>
            <rect x="42" y="162" width="165" height="20" rx="5" fill="#64748b" fill-opacity="0.14"/>
            <text x="124" y="176" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor" opacity="0.78">${d.htfLabel}</text>

            <!-- Phase 2: 15M POI Zone -->
            <rect x="240" y="196" width="240" height="44" rx="6" fill="url(#poiGrad)" stroke="#0284c7" stroke-opacity="0.45" stroke-width="1.2"/>
            <text x="252" y="214" font-size="10.5" font-weight="700" fill="#0284c7">${d.poiLabel}</text>

            <!-- Target Profit Zone -->
            <rect x="430" y="54" width="270" height="154" rx="6" fill="url(#tpGrad)" stroke="#16a34a" stroke-opacity="0.45" stroke-width="1.2"/>
            <!-- Risk SL Zone -->
            <rect x="430" y="208" width="270" height="36" rx="4" fill="#dc2626" fill-opacity="0.10" stroke="#dc2626" stroke-opacity="0.45" stroke-width="1.2"/>

            <!-- Price Action Path: Impulse -> Sweep -> Tap POI -> 5M Shift -> Expansion -->
            <path d="M 55 170 L 125 120 L 185 182 L 235 152 L 295 232 L 345 198 L 385 214 L 430 208 L 510 148 L 560 162 L 690 58 L 760 80"
                  fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>

            <!-- Sweep Marker -->
            <circle cx="295" cy="232" r="5" fill="#f59e0b"/>
            <text x="295" y="256" text-anchor="middle" font-size="10.5" font-weight="700" fill="#d97706">${d.sweepText}</text>

            <!-- Entry Marker -->
            <circle cx="430" cy="208" r="6" fill="#0284c7" stroke="#ffffff" stroke-width="2"/>
            <rect x="372" y="254" width="128" height="22" rx="6" fill="#0284c7"/>
            <text x="436" y="269" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">${d.entryLabel}</text>

            <!-- Break-Even Marker (+2R) -->
            <circle cx="510" cy="148" r="5.5" fill="#16a34a" stroke="#ffffff" stroke-width="1.5"/>
            <rect x="454" y="118" width="114" height="20" rx="5" fill="#0f172a"/>
            <text x="511" y="132" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">BE Protected (+2R)</text>

            <!-- Target Hit Marker -->
            <circle cx="690" cy="58" r="6" fill="#16a34a" stroke="#ffffff" stroke-width="2"/>
            <rect x="615" y="24" width="155" height="22" rx="6" fill="#16a34a"/>
            <text x="692" y="39" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">${d.tpText}</text>

            <!-- SL Label -->
            <text x="712" y="230" font-size="10.5" font-weight="700" fill="#dc2626">${d.slText}</text>

            <!-- Bottom 4-Step Flow Legend -->
            <text x="40" y="302" font-size="11" font-weight="700" fill="currentColor" opacity="0.65">1. ${d.htfLabel}   →   2. ${d.poiLabel}   →   3. ${d.entryLabel}   →   4. ${d.mgmtLabel}</text>
        </svg>
    `;
};
