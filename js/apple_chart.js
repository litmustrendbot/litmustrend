/* ====================================================================
   LITMUSTREND — APPLE-GRADE NATIVE RETINA CHART & REPLAY ENGINE
   Zero iframes, zero screenshots, 100% coordinate-locked canvas.
   ==================================================================== */

(function () {
    const state = {
        trade: null,
        data: null,
        mode: 'outcome', // 'setup' | 'outcome' | 'replay'
        replayCount: 0,
        replayPlaying: false,
        replayTimer: null,
        hoverIdx: -1,
        hoverY: null,
        canvas: null,
        resizeObserver: null,
        lastLayout: null
    };

    function getThemeColors() {
        const isDark = document.body.classList.contains('dark-theme');
        if (isDark) {
            return {
                isDark: true,
                bg: '#0f1420',
                cardBg: '#0f1420',
                grid: 'rgba(255, 255, 255, 0.05)',
                axisText: '#64748b',
                textPrimary: '#f8fafc',
                textSecondary: '#94a3b8',
                bull: '#22c55e',
                bear: '#ef4444',
                bullWick: '#22c55e',
                bearWick: '#ef4444',
                profitFill: 'rgba(34, 197, 94, 0.14)',
                profitStroke: 'rgba(34, 197, 94, 0.75)',
                riskFill: 'rgba(239, 68, 68, 0.14)',
                riskStroke: 'rgba(239, 68, 68, 0.75)',
                entryLine: '#38bdf8',
                poiFill: 'rgba(56, 189, 248, 0.08)',
                poiStroke: 'rgba(56, 189, 248, 0.3)',
                crosshair: 'rgba(148, 163, 184, 0.35)',
                pillBg: '#1e293b',
                pillText: '#f8fafc',
                badgeBg: '#16a34a',
                border: 'rgba(255, 255, 255, 0.08)'
            };
        }
        return {
            isDark: false,
            bg: '#ffffff',
            cardBg: '#ffffff',
            grid: 'rgba(15, 23, 42, 0.045)',
            axisText: '#64748b',
            textPrimary: '#0f172a',
            textSecondary: '#475569',
            bull: '#16a34a',
            bear: '#dc2626',
            bullWick: '#16a34a',
            bearWick: '#dc2626',
            profitFill: 'rgba(22, 163, 74, 0.10)',
            profitStroke: 'rgba(22, 163, 74, 0.65)',
            riskFill: 'rgba(220, 38, 38, 0.09)',
            riskStroke: 'rgba(220, 38, 38, 0.65)',
            entryLine: '#0284c7',
            poiFill: 'rgba(2, 132, 199, 0.06)',
            poiStroke: 'rgba(2, 132, 199, 0.25)',
            crosshair: 'rgba(15, 23, 42, 0.22)',
            pillBg: '#0f172a',
            pillText: '#ffffff',
            badgeBg: '#16a34a',
            border: '#e2e8f0'
        };
    }

    function formatPrice(val, symbol) {
        const s = String(symbol || '').toUpperCase();
        if (s.includes('XAU') || s.includes('US30') || s.includes('NAS')) {
            return Number(val).toFixed(2);
        }
        if (s.includes('JPY')) {
            return Number(val).toFixed(3);
        }
        return Number(val).toFixed(5);
    }

    function formatTime(unixSec) {
        const d = new Date(unixSec * 1000);
        const hh = String(d.getUTCHours()).padStart(2, '0');
        const mm = String(d.getUTCMinutes()).padStart(2, '0');
        return `${hh}:${mm}`;
    }

    function roundRect(ctx, x, y, w, h, r) {
        const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    function getVisibleSlice() {
        if (!state.data || !state.data.candles) return { candles: [], totalSlots: 0 };
        const all = state.data.candles;
        if (state.mode === 'setup') {
            const cut = Math.min(all.length, state.data.entryIdx + 2);
            return {
                candles: all.slice(0, cut),
                totalSlots: cut + 14 // right-side projection space for planned position tool
            };
        }
        if (state.mode === 'replay') {
            const cut = Math.max(8, Math.min(all.length, state.replayCount));
            return {
                candles: all.slice(0, cut),
                totalSlots: all.length
            };
        }
        return {
            candles: all,
            totalSlots: all.length + 2
        };
    }

    function drawChartOnContext(ctx, width, height, trade, data, options = {}) {
        const colors = getThemeColors();
        const padLeft = options.padLeft ?? 16;
        const padRight = options.padRight ?? 78;
        const padTop = options.padTop ?? 24;
        const padBottom = options.padBottom ?? 32;

        const plotW = width - padLeft - padRight;
        const plotH = height - padTop - padBottom;

        // Background
        ctx.fillStyle = colors.bg;
        ctx.fillRect(0, 0, width, height);

        const slice = options.forceFull ? { candles: data.candles, totalSlots: data.candles.length + 2 } : getVisibleSlice();
        const candles = slice.candles;
        const totalSlots = Math.max(slice.totalSlots, candles.length + 1);
        if (!candles.length) return null;

        // Price bounds: include TP, SL, and all visible candles
        let minP = data.sl;
        let maxP = data.tp;
        candles.forEach(c => {
            if (c.l < minP) minP = c.l;
            if (c.h > maxP) maxP = c.h;
        });
        const span = Math.max(maxP - minP, 1e-6);
        const yMin = minP - span * 0.14;
        const yMax = maxP + span * 0.14;

        const priceToY = (p) => padTop + (1 - (p - yMin) / (yMax - yMin)) * plotH;
        const yToPrice = (y) => yMin + (1 - (y - padTop) / plotH) * (yMax - yMin);
        const slotW = plotW / totalSlots;
        const idxToX = (i) => padLeft + (i + 0.5) * slotW;

        // 1. Hairline horizontal grid & right-axis price ticks
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.textBaseline = 'middle';
        const gridSteps = 5;
        for (let g = 0; g <= gridSteps; g++) {
            const p = yMin + ((yMax - yMin) * g) / gridSteps;
            const y = Math.round(priceToY(p)) + 0.5;
            ctx.strokeStyle = colors.grid;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(padLeft, y);
            ctx.lineTo(padLeft + plotW, y);
            ctx.stroke();

            ctx.fillStyle = colors.axisText;
            ctx.textAlign = 'left';
            ctx.fillText(formatPrice(p, trade.symbol), padLeft + plotW + 10, y);
        }

        // 2. Time axis labels
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
        const timeStep = Math.max(4, Math.floor(totalSlots / 6));
        for (let i = 0; i < candles.length; i += timeStep) {
            const x = idxToX(i);
            ctx.strokeStyle = colors.grid;
            ctx.beginPath();
            ctx.moveTo(Math.round(x) + 0.5, padTop);
            ctx.lineTo(Math.round(x) + 0.5, padTop + plotH);
            ctx.stroke();

            ctx.fillStyle = colors.axisText;
            ctx.fillText(formatTime(candles[i].t), x, padTop + plotH + 10);
        }

        // 3. Subtle 15M POI / Demand Zone behind Entry
        const entryIdx = data.entryIdx;
        if (entryIdx < candles.length || state.mode === 'setup') {
            const poiStartIdx = Math.max(0, entryIdx - 5);
            const poiX = idxToX(poiStartIdx) - slotW * 0.4;
            const poiEndX = padLeft + plotW;
            const poiTopY = priceToY(data.entry);
            const poiBotY = priceToY(data.sl);
            ctx.fillStyle = colors.poiFill;
            ctx.fillRect(poiX, poiTopY, poiEndX - poiX, poiBotY - poiTopY);
        }

        // 4. Coordinate-Locked Position Tool (Profit & Risk Zones with Apple-style gradients)
        const showPositionTool = candles.length > entryIdx;
        if (showPositionTool) {
            const startX = idxToX(entryIdx);
            const endIdx = (options.forceFull || state.mode === 'outcome')
                ? data.exitIdx
                : (state.mode === 'setup' ? totalSlots - 3 : Math.max(entryIdx + 2, candles.length - 1));
            const endX = Math.max(startX + slotW * 3, idxToX(endIdx));
            const boxW = endX - startX;

            const tpY = priceToY(data.tp);
            const entryY = priceToY(data.entry);
            const slY = priceToY(data.sl);

            // Profit Zone (Soft Apple Stocks Emerald Gradient)
            const profitGrad = ctx.createLinearGradient(0, tpY, 0, entryY);
            profitGrad.addColorStop(0, colors.isDark ? 'rgba(34, 197, 94, 0.20)' : 'rgba(22, 163, 74, 0.14)');
            profitGrad.addColorStop(1, colors.isDark ? 'rgba(34, 197, 94, 0.03)' : 'rgba(22, 163, 74, 0.02)');
            ctx.fillStyle = profitGrad;
            ctx.fillRect(startX, tpY, boxW, entryY - tpY);

            ctx.strokeStyle = colors.profitStroke;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(startX, tpY);
            ctx.lineTo(endX, tpY);
            ctx.stroke();

            // Risk Zone (Subtle Rose Fill)
            ctx.fillStyle = colors.riskFill;
            ctx.fillRect(startX, entryY, boxW, slY - entryY);
            ctx.strokeStyle = colors.riskStroke;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(startX, slY);
            ctx.lineTo(endX, slY);
            ctx.stroke();

            // Entry Horizontal Line
            ctx.strokeStyle = colors.entryLine;
            ctx.lineWidth = 1.25;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(startX, entryY);
            ctx.lineTo(padLeft + plotW, entryY);
            ctx.stroke();
            ctx.setLineDash([]);

            // Subtle R:R Pill tucked cleanly inside top-right of profit zone
            const rrText = `1 : ${Number(data.rr).toFixed(1)}`;
            ctx.font = '700 10.5px "JetBrains Mono", monospace';
            const rrW = ctx.measureText(rrText).width + 14;
            const rrX = endX - rrW - 8;
            const rrY = tpY + 8;
            if (boxW > rrW + 16 && (entryY - tpY) > 34) {
                ctx.fillStyle = colors.isDark ? 'rgba(15, 20, 32, 0.85)' : 'rgba(255, 255, 255, 0.92)';
                roundRect(ctx, rrX, rrY, rrW, 20, 6);
                ctx.fill();
                ctx.strokeStyle = colors.profitStroke;
                ctx.lineWidth = 1;
                ctx.stroke();
                ctx.fillStyle = colors.bull;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(rrText, rrX + rrW / 2, rrY + 10.5);
            }
        }

        // 5. Candlesticks (crisp 1px wicks + subtly rounded bodies)
        const bodyW = Math.max(3, Math.min(11, slotW * 0.62));
        candles.forEach((c, i) => {
            const x = idxToX(i);
            const isBull = c.c >= c.o;
            const openY = priceToY(c.o);
            const closeY = priceToY(c.c);
            const highY = priceToY(c.h);
            const lowY = priceToY(c.l);

            // Wick
            ctx.strokeStyle = isBull ? colors.bullWick : colors.bearWick;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(Math.round(x) + 0.5, highY);
            ctx.lineTo(Math.round(x) + 0.5, lowY);
            ctx.stroke();

            // Body
            const topY = Math.min(openY, closeY);
            const bodyH = Math.max(1.5, Math.abs(closeY - openY));
            ctx.fillStyle = isBull ? colors.bull : colors.bear;
            roundRect(ctx, x - bodyW / 2, topY, bodyW, bodyH, 1.5);
            ctx.fill();
        });

        // 6. Clean Non-Overlapping Milestone Markers (Entry, Break-Even dot, Target Hit)
        const drawDot = (idx, price, color) => {
            if (idx == null || idx >= candles.length) return;
            const mx = idxToX(idx);
            const my = priceToY(price);
            ctx.fillStyle = colors.bg;
            ctx.beginPath();
            ctx.arc(mx, my, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
            ctx.fill();
            return { mx, my };
        };

        const drawMilestonePill = (mx, anchorY, label, bgColor, placeAbove) => {
            ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
            const tw = ctx.measureText(label).width + 12;
            const lx = Math.min(padLeft + plotW - tw - 4, Math.max(padLeft + 4, mx - tw / 2));
            const ly = placeAbove ? anchorY - 22 : anchorY + 8;

            ctx.fillStyle = bgColor;
            roundRect(ctx, lx, ly, tw, 18, 5);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, lx + tw / 2, ly + 9.5);
        };

        if (showPositionTool) {
            const entryPt = drawDot(data.entryIdx, data.entry, colors.entryLine);
            if (entryPt) {
                // Place Entry label cleanly below the SL line so it never touches candles or BE
                const slY = priceToY(data.sl);
                drawMilestonePill(entryPt.mx, Math.max(entryPt.my, slY), 'Entry', colors.entryLine, false);
            }
            if (data.beIdx && candles.length > data.beIdx) {
                const bePrice = data.entry + (data.tp - data.entry) * (2.0 / data.rr);
                drawDot(data.beIdx, bePrice, '#64748b');
            }
            if (candles.length > data.exitIdx) {
                const tpPt = drawDot(data.exitIdx, data.tp, colors.bull);
                if (tpPt) {
                    drawMilestonePill(tpPt.mx, tpPt.my, `TP +${Number(data.rr).toFixed(1)}R`, colors.bull, true);
                }
            }
        }

        // 7. Right-Axis Price Pills with Automatic Collision Spacing
        const drawAxisPillAtY = (price, y, bgColor, textColor) => {
            const label = formatPrice(price, trade.symbol);
            ctx.font = '700 10.5px "JetBrains Mono", monospace';
            const pillX = padLeft + plotW + 4;
            const pillW = padRight - 8;
            ctx.fillStyle = bgColor;
            roundRect(ctx, pillX, y - 10, pillW, 20, 5);
            ctx.fill();

            ctx.fillStyle = textColor;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, pillX + pillW / 2, y + 0.5);
        };

        const tpAxisY = priceToY(data.tp);
        const entryAxisY = priceToY(data.entry);
        let slAxisY = priceToY(data.sl);
        if (Math.abs(slAxisY - entryAxisY) < 23) {
            slAxisY = entryAxisY + 23;
        }

        drawAxisPillAtY(data.tp, tpAxisY, colors.bull, '#ffffff');
        drawAxisPillAtY(data.entry, entryAxisY, colors.entryLine, '#ffffff');
        drawAxisPillAtY(data.sl, slAxisY, colors.bear, '#ffffff');

        // 8. Interactive Crosshair
        if (!options.forceFull && state.hoverIdx >= 0 && state.hoverIdx < candles.length) {
            const hx = idxToX(state.hoverIdx);
            ctx.strokeStyle = colors.crosshair;
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(Math.round(hx) + 0.5, padTop);
            ctx.lineTo(Math.round(hx) + 0.5, padTop + plotH);
            ctx.stroke();

            if (state.hoverY !== null && state.hoverY >= padTop && state.hoverY <= padTop + plotH) {
                ctx.beginPath();
                ctx.moveTo(padLeft, Math.round(state.hoverY) + 0.5);
                ctx.lineTo(padLeft + plotW, Math.round(state.hoverY) + 0.5);
                ctx.stroke();

                const hp = yToPrice(state.hoverY);
                drawAxisPillAtY(hp, state.hoverY, colors.pillBg, colors.pillText);
            }
            ctx.setLineDash([]);
        }

        return { padLeft, padRight, padTop, padBottom, plotW, plotH, slotW, candles };
    }

    function updateOhlcReadout(candle) {
        const el = document.getElementById('appleChartOhlcReadout');
        if (!el || !candle || !state.trade) return;
        const sym = state.trade.symbol;
        const isBull = candle.c >= candle.o;
        const color = isBull ? 'var(--green)' : 'var(--red)';
        el.innerHTML = `
            <span class="ohlc-time">${formatTime(candle.t)} UTC</span>
            <span>O <strong style="color:${color}">${formatPrice(candle.o, sym)}</strong></span>
            <span>H <strong style="color:${color}">${formatPrice(candle.h, sym)}</strong></span>
            <span>L <strong style="color:${color}">${formatPrice(candle.l, sym)}</strong></span>
            <span>C <strong style="color:${color}">${formatPrice(candle.c, sym)}</strong></span>
        `;
    }

    function renderCanvas() {
        const canvas = state.canvas;
        if (!canvas || !state.trade || !state.data) return;

        const rect = canvas.parentElement.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;

        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        state.lastLayout = drawChartOnContext(ctx, rect.width, rect.height, state.trade, state.data);

        if (state.lastLayout && state.lastLayout.candles.length > 0) {
            const activeCandle = (state.hoverIdx >= 0 && state.hoverIdx < state.lastLayout.candles.length)
                ? state.lastLayout.candles[state.hoverIdx]
                : state.lastLayout.candles[state.lastLayout.candles.length - 1];
            updateOhlcReadout(activeCandle);
        }

        const slider = document.getElementById('appleReplaySlider');
        const label = document.getElementById('appleReplayLabel');
        if (slider && state.data) {
            slider.max = state.data.candles.length;
            slider.value = state.replayCount;
        }
        if (label && state.data) {
            label.innerText = `${state.replayCount} / ${state.data.candles.length}`;
        }
    }

    function stopReplay() {
        state.replayPlaying = false;
        if (state.replayTimer) {
            clearInterval(state.replayTimer);
            state.replayTimer = null;
        }
        const btn = document.getElementById('btnAppleReplayPlay');
        if (btn) btn.innerText = '▶ Play';
    }

    function startReplay() {
        if (!state.data) return;
        stopReplay();
        if (state.replayCount >= state.data.candles.length) {
            state.replayCount = Math.max(8, state.data.entryIdx - 4);
        }
        state.replayPlaying = true;
        const btn = document.getElementById('btnAppleReplayPlay');
        if (btn) btn.innerText = '⏸ Pause';

        state.replayTimer = setInterval(() => {
            if (!state.data || state.replayCount >= state.data.candles.length) {
                stopReplay();
                return;
            }
            state.replayCount += 1;
            renderCanvas();
        }, 140);
    }

    window.LitmusAppleChart = {
        mount(canvasId, trade, candleData, mode = 'outcome') {
            stopReplay();
            state.trade = trade;
            state.data = candleData;
            state.mode = mode;
            state.hoverIdx = -1;
            state.hoverY = null;
            state.replayCount = mode === 'replay' ? Math.max(8, candleData.entryIdx - 4) : candleData.candles.length;
            state.canvas = document.getElementById(canvasId);
            if (!state.canvas) return;

            // Pointer crosshair interactions
            state.canvas.onpointermove = (e) => {
                if (!state.lastLayout) return;
                const rect = state.canvas.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const { padLeft, slotW, candles } = state.lastLayout;
                const idx = Math.floor((x - padLeft) / slotW);
                state.hoverIdx = (idx >= 0 && idx < candles.length) ? idx : -1;
                state.hoverY = y;
                renderCanvas();
            };

            state.canvas.onpointerleave = () => {
                state.hoverIdx = -1;
                state.hoverY = null;
                renderCanvas();
            };

            if (state.resizeObserver) state.resizeObserver.disconnect();
            if (typeof ResizeObserver !== 'undefined') {
                state.resizeObserver = new ResizeObserver(() => renderCanvas());
                state.resizeObserver.observe(state.canvas.parentElement);
            }

            renderCanvas();
            if (mode === 'replay') {
                startReplay();
            }
        },

        setMode(mode) {
            state.mode = mode;
            if (mode === 'replay' && state.data) {
                state.replayCount = Math.max(8, state.data.entryIdx - 4);
                renderCanvas();
                startReplay();
            } else {
                stopReplay();
                renderCanvas();
            }
        },

        toggleReplay() {
            if (state.replayPlaying) stopReplay();
            else startReplay();
        },

        scrubReplay(val) {
            stopReplay();
            state.replayCount = Number(val) || 8;
            renderCanvas();
        },

        refreshTheme() {
            if (state.canvas && state.trade && state.data) {
                renderCanvas();
            }
        },

        exportPng() {
            if (!state.trade || !state.data) return;
            const colors = getThemeColors();
            const w = 1440;
            const h = 860;
            const off = document.createElement('canvas');
            off.width = w;
            off.height = h;
            const ctx = off.getContext('2d');

            // Outer card background
            ctx.fillStyle = colors.bg;
            ctx.fillRect(0, 0, w, h);

            // Top header bar
            const cleanSym = String(state.trade.symbol || '').replace('m', '');
            const rDisplay = state.trade.final_r || '+12.0R';
            const pnlSign = Number(state.trade.pnl) >= 0 ? '+' : '';
            const pnlText = `${pnlSign}$${Number(state.trade.pnl || 0).toFixed(2)}`;

            ctx.fillStyle = colors.textPrimary;
            ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${cleanSym}  •  15M Execution`, 44, 48);

            ctx.fillStyle = colors.textSecondary;
            ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(state.trade.setup_title || 'LitmusTrend Automated Strategy', 44, 80);

            // Right return badge
            ctx.fillStyle = colors.bull;
            const badgeText = `${rDisplay}  (${pnlText})`;
            ctx.font = '800 22px "JetBrains Mono", monospace';
            const bw = ctx.measureText(badgeText).width + 36;
            roundRect(ctx, w - bw - 44, 34, bw, 46, 12);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.fillText(badgeText, w - bw / 2 - 44, 58);

            // Divider
            ctx.strokeStyle = colors.border;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(44, 112);
            ctx.lineTo(w - 44, 112);
            ctx.stroke();

            // Chart area
            ctx.save();
            ctx.translate(28, 122);
            drawChartOnContext(ctx, w - 56, h - 208, state.trade, state.data, {
                forceFull: true,
                padLeft: 20,
                padRight: 90,
                padTop: 28,
                padBottom: 36
            });
            ctx.restore();

            // Footer strip
            ctx.strokeStyle = colors.border;
            ctx.beginPath();
            ctx.moveTo(44, h - 76);
            ctx.lineTo(w - 44, h - 76);
            ctx.stroke();

            ctx.fillStyle = colors.textSecondary;
            ctx.font = '600 15px "JetBrains Mono", monospace';
            ctx.textAlign = 'left';
            ctx.fillText(
                `ENTRY ${formatPrice(state.data.entry, state.trade.symbol)}   •   TP ${formatPrice(state.data.tp, state.trade.symbol)}   •   SL ${formatPrice(state.data.sl, state.trade.symbol)}   •   R:R 1:${Number(state.data.rr).toFixed(1)}`,
                44,
                h - 38
            );

            ctx.textAlign = 'right';
            ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
            ctx.fillText('LitmusTrend Automated Trading', w - 44, h - 38);

            const link = document.createElement('a');
            link.download = `LitmusTrend_${cleanSym}_${state.trade.id}.png`;
            link.href = off.toDataURL('image/png');
            link.click();
        }
    };
})();
