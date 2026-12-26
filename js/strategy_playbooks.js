/* ====================================================================
   LITMUSTREND — VERIFIED STRATEGY PLAYBOOKS & VECTOR DIAGRAMS
   Synced 1:1 with cloud_trading_engine.js, backtest_*.py, and mql5/*.mq5
   ==================================================================== */

window.STRATEGY_PLAYBOOKS = {
    the_big_boys: {
        marketOpen: 'At the start of the session, the bot reads the 4-Hour (4H) Previous Candle Close (P4HC) and 4H swing highs/lows. Price above 4H Close permits Longs; price below 4H Close permits Shorts—framing the dominant multi-day directional bias.',
        formation: 'Aligned with the 4H bias, the bot scans the 15-Minute (15M) chart for a Break of Structure (BOS) that leaves behind fresh, unmitigated 15M Fair Value Gaps (FVGs). Up to 4 active POI zones are armed in memory.',
        entryPattern: 'When live price taps into an armed 15M FVG zone, the bot drops to the 5-Minute (5M) / 3-Minute (3M) chart and waits for a decisive reversal/engulfing candle close in the macro direction before executing.',
        tradeManagement: 'Stop Loss is placed behind the origin swing. Using the Stepped Trailing Ladder, Break-Even (0.0R) triggers at +3.0R, then locks +1.0R at +5.0R, +5.0R at +9.0R, +10.0R at +13.0R, +15.0R at +19.0R, and trails Peak R - 4.0R above +40.0R.',
        diagram: {
            htfLabel: '4H Close & Swing Bias',
            poiLabel: '15M BOS + FVG POI',
            entryLabel: '5M Reversal Close',
            mgmtLabel: 'BE +3R → Stepped Ladder',
            sweepText: 'POI Zone Tapped',
            beText: 'BE Protected (+3R)',
            slText: 'SL behind Origin',
            tpText: 'Ladder Runner (+10R–40R+)'
        }
    },
    new_strategy: {
        marketOpen: 'At daily rollover, the bot marks the Daily (D1) Previous Day Close (PDC). This acts as a strict binary directional filter: Price > PDC = Longs Only; Price < PDC = Shorts Only.',
        formation: 'Strictly following the D1 PDC bias, the bot scans for a 3-candle Fair Value Gap (FVG) created by strong displacement (Candle 1 High < Candle 3 Low for buys; Candle 1 Low > Candle 3 High for sells).',
        entryPattern: 'A Limit Order is placed at the FVG imbalance boundary (Candle 3 Low for longs / Candle 3 High for shorts) and fills on pullback. If price hits SL before filling, the setup is invalidated.',
        tradeManagement: 'Stop Loss sits at the Candle 1 origin boundary (minimum SL distance 0.50). Stepped Trailing Ladder moves SL to Break-Even at +3.0R, then locks +1.0R at +5.0R, +5.0R at +9.0R, and +10.0R at +13.0R.',
        diagram: {
            htfLabel: 'D1 Previous Day Close (PDC)',
            poiLabel: '3-Candle Displacement FVG',
            entryLabel: 'Limit Fill at FVG Edge',
            mgmtLabel: 'BE +3R → Stepped Ladder',
            sweepText: 'Pullback into FVG',
            beText: 'BE Protected (+3R)',
            slText: 'SL at Candle 1 Origin',
            tpText: 'Stepped Ladder Exit'
        }
    },
    princess: {
        marketOpen: 'At market open, Princess Strategy checks the Higher-Timeframe close anchor (Previous Weekly / 4H Close). Only trades aligned with that macro settlement close are permitted.',
        formation: 'Inside the macro bias, it requires a 4H / 15M Break of Structure (BOS) accompanied by a fresh Fair Value Gap (FVG) Point of Interest where institutional orders sit.',
        entryPattern: 'Once price retraces into the FVG zone, the bot waits for a lower-timeframe engulfing/displacement reversal candle (bearish candle followed by bullish engulfing for longs, or vice versa for shorts).',
        tradeManagement: 'Structural Stop Loss is placed at the FVG boundary. Stepped Trailing Ladder moves SL to Break-Even at +3.0R, locks +1.0R at +5.0R, +5.0R at +9.0R, +10.0R at +13.0R, +15.0R at +19.0R, and trails Peak R - 4.0R on runners.',
        diagram: {
            htfLabel: 'HTF Close Anchor',
            poiLabel: 'BOS + FVG POI Zone',
            entryLabel: 'Engulfing Confirmation',
            mgmtLabel: 'BE +3R → Stepped Ladder',
            sweepText: 'FVG Zone Tapped',
            beText: 'BE Protected (+3R)',
            slText: 'SL at FVG Boundary',
            tpText: 'Ladder Runner (+10R–30R+)'
        }
    },
    after_market: {
        marketOpen: 'After Market Strategy (AMS) scans for clean Origin Candles (Pure Order Blocks) that initiated decisive structural breaks, filtering out already-mitigated zones.',
        formation: 'For each fresh Origin Order Block, the EA draws the Demand/Supply zone and computes its exact 50% Equilibrium midpoint ((OB High + OB Low) / 2).',
        entryPattern: 'Instead of chasing market price, it places a Pending Limit Order directly at the 50% Equilibrium level of the Origin Order Block (Buy Limit in Demand / Sell Limit in Supply).',
        tradeManagement: 'Stop Loss sits beyond the Order Block extreme. Break-Even triggers at +5.0R (InpBreakEvenR = 5.0), and the Forever Trailing Stop Engine runs uncapped (InpTakeProfitR = 0.0), trailing Peak R - 10.0R above +30.0R.',
        diagram: {
            htfLabel: 'Displacement Origin',
            poiLabel: 'Pure Order Block (50% Eq)',
            entryLabel: 'Limit Fill at 50% Eq',
            mgmtLabel: 'BE +5R → Forever Trail',
            sweepText: '50% Equilibrium Tap',
            beText: 'BE Protected (+5R)',
            slText: 'SL behind Origin OB',
            tpText: 'Uncapped Forever Trail'
        }
    },
    december_1m: {
        marketOpen: 'At market open, December 1M marks the Previous Day Close (PDC). If price is above PDC, only Bullish Demand setups are allowed. If below PDC, only Bearish Supply setups are allowed.',
        formation: 'Drops to the 1-Minute (1M) chart to spot a Break of Structure (BOS) aligned with the D1 bias, marking the origin Supply/Demand candle. Only the most recent BOS is valid—any newer BOS cancels unfilled zones. If a trade is already active, no new setups are scanned.',
        entryPattern: 'Splits the origin candle at its 50% midpoint into two limit orders (10% total risk = 5% each): Entry 1 at the start of the candle (SL at 50% midpoint), and Entry 2 at the 50% midpoint (SL at the end of the candle). Both orders are managed as one setup, and 10 consecutive setup losses halt trading for the day.',
        tradeManagement: 'Stepped Trailing Stop Ladder (no fixed TP): 1:3 moves SL to Break-Even (Entry), 1:8 locks 1:1 (+1R), 1:10 locks 1:5 (+5R), 1:15 locks 1:10 (+10R), 1:20 locks 1:15 (+15R), and continues locking +5R behind every +5R milestone.',
        diagram: {
            htfLabel: 'D1 Previous Day Close (Bias)',
            poiLabel: '1M BOS Origin Candle (Split 0%/50%/100%)',
            entryLabel: '2 Split Entries (5% + 5% = 10%)',
            mgmtLabel: '1:3 BE → 1:8 (+1R) → 1:10 (+5R) → +5R Steps',
            sweepText: 'Most Recent 1M BOS Only',
            beText: '1:3 BE / 1:8 +1R',
            slText: 'SL at 50% & Candle End',
            tpText: '1:10→+5R / 1:15→+10R / 1:20→+15R'
        }
    },
    big_boys_daily: {
        marketOpen: 'At market open, Big Boys Daily marks the Previous Day Close (PDC) on the Daily (D1) chart. Above PDC, only Bullish 1H setups are allowed; below PDC, only Bearish 1H setups are allowed.',
        formation: 'Scans the 1-Hour (1H) chart for Break of Structure (BOS) aligned with the D1 bias, marking fresh 1H Fair Value Gaps (FVG) left behind by institutional displacement.',
        entryPattern: 'When price retraces into an active 1H FVG, the bot drops to the 15-Minute (15M) chart and enters on a confirmed 15M reversal candle (closing past the prior pullback candle extreme or two consecutive reversal candles).',
        tradeManagement: 'Stop Loss sits outside the 1H FVG extreme (averaging ~$10.79 on Gold, immune to normal spread). Uses the Big Boys Stepped Trailing Stop Ladder (1:3→BE, 1:5→+1R, 1:9→+5R, 1:13→+10R, uncapped trailing up to +93R).',
        diagram: {
            htfLabel: 'D1 Previous Day Close (Bias)',
            poiLabel: '1H BOS & 1H Fair Value Gap',
            entryLabel: '15M Reversal Candle Trigger',
            mgmtLabel: '1:3 BE → +1R/+5R/+10R Stepped Ladder',
            sweepText: 'Retrace into 1H FVG',
            beText: 'BE Protected (+3R)',
            slText: 'SL outside 1H FVG',
            tpText: 'Uncapped Ladder Trail'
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
            <rect x="42" y="162" width="175" height="20" rx="5" fill="#64748b" fill-opacity="0.14"/>
            <text x="129" y="176" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor" opacity="0.78">${d.htfLabel}</text>

            <!-- Phase 2: POI / Order Block Zone -->
            <rect x="240" y="196" width="240" height="44" rx="6" fill="url(#poiGrad)" stroke="#0284c7" stroke-opacity="0.45" stroke-width="1.2"/>
            <text x="252" y="214" font-size="10.5" font-weight="700" fill="#0284c7">${d.poiLabel}</text>

            <!-- Target Profit Zone -->
            <rect x="430" y="54" width="270" height="154" rx="6" fill="url(#tpGrad)" stroke="#16a34a" stroke-opacity="0.45" stroke-width="1.2"/>
            <!-- Risk SL Zone -->
            <rect x="430" y="208" width="270" height="36" rx="4" fill="#dc2626" fill-opacity="0.10" stroke="#dc2626" stroke-opacity="0.45" stroke-width="1.2"/>

            <!-- Price Action Path: Impulse -> Retrace into POI -> Confirmation -> Expansion -->
            <path d="M 55 170 L 125 120 L 185 182 L 235 152 L 295 232 L 345 198 L 385 214 L 430 208 L 510 148 L 560 162 L 690 58 L 760 80"
                  fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>

            <!-- Tap / Sweep Marker -->
            <circle cx="295" cy="232" r="5" fill="#f59e0b"/>
            <text x="295" y="256" text-anchor="middle" font-size="10.5" font-weight="700" fill="#d97706">${d.sweepText}</text>

            <!-- Entry Marker -->
            <circle cx="430" cy="208" r="6" fill="#0284c7" stroke="#ffffff" stroke-width="2"/>
            <rect x="366" y="254" width="136" height="22" rx="6" fill="#0284c7"/>
            <text x="434" y="269" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">${d.entryLabel}</text>

            <!-- Break-Even Marker -->
            <circle cx="510" cy="148" r="5.5" fill="#16a34a" stroke="#ffffff" stroke-width="1.5"/>
            <rect x="454" y="118" width="114" height="20" rx="5" fill="#0f172a"/>
            <text x="511" y="132" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">${d.beText}</text>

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
