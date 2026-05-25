import { BENCHMARKS } from "../engine/benchmarks.js";
import { getActionForPattern } from "../engine/patterns.js";
import { analyzeCampaignMetrics } from "../engine/analyzer.js";
import { getFormMetrics, formatNum, parseFormattedNum, sanitizeInputs, recalcBusinessMetrics, recalcAttentionMetrics, recalcRetentionMetrics, recalcEngagementMetrics } from "./app.js";
import { initGSAP, animateCausalFlow, animateHeatmap, animateRetentionCurve, animateStorytellingCurve, animateIntentionMap, animateViralityProfit, animatePerceptualRadar, animateEmotionalIntensity, animateCreativeFatigue, animateAlgorithmEfficiency, animateCreativeScore, animateScalability, animatePriorities, animatePsychMatrix, animateFunnelAida, animateFauxRoas, animateBottleneck, animateAlerts, animateReadings, animatePatterns, animateHypotheses, animateRecommendations, animatePerceptualIntelligence, animateAttentionAnalysis, animateContradictions, animateSummaryRibbonValue, animateResultsCard, animateCampaignList, animateOverlay, animateOverlayHide, animateExportModal } from "./animations.js";

let _currentAnalysisResult = null;

export function getCurrentAnalysisResult() {
    return _currentAnalysisResult;
}

export function setCurrentAnalysisResult(val) {
    _currentAnalysisResult = val;
}

export function resetCurrentAnalysisResult() {
    _currentAnalysisResult = null;
}

function getMetricKey(name) {
    const map = {
        "Thumbstop": "thumbstopRate", "Hook Rate": "hookRate", "Hold Rate": "holdRate",
        "Completion": "completionRate", "CTR": "ctr", "Conversión": "conversionRate"
    };
    return map[name] || name;
}

function getBlockStatus(metricKeys, analysis) {
    let worstStatus = "unknown";
    const statusOrder = ["unknown", "excellent", "good", "bad", "critical"];
    metricKeys.forEach(key => {
        const state = analysis.metricStates[key];
        if (state && statusOrder.indexOf(state.status) > statusOrder.indexOf(worstStatus)) {
            worstStatus = state.status;
        }
    });
    return worstStatus === "unknown" ? "good" : worstStatus;
}

function getBlockDiagnosis(metricKeys, analysis) {
    const statuses = metricKeys.map(k => analysis.metricStates[k]?.status).filter(Boolean);
    const worstStatus = statuses.includes("critical") ? "critical" :
                        statuses.includes("bad") ? "bad" :
                        statuses.includes("excellent") ? "excellent" : "good";
    const info = {
        critical: { badge: "ALERTA", heading: "Cuello de botella crítico", text: "Se requiere intervención inmediata. Este bloque presenta métricas en zona de riesgo que pueden comprometer el rendimiento general de la campaña." },
        bad: { badge: "ATENCIÓN", heading: "Rendimiento por debajo del óptimo", text: "Existen oportunidades de mejora significativas. Se recomienda revisar las métricas individuales para identificar puntos de fuga." },
        excellent: { badge: "ÓPTIMO", heading: "Bloque funcionando a nivel excelente", text: "Todas las métricas se encuentran en rangos saludables. Este bloque contribuye positivamente al rendimiento general." },
        good: { badge: "ESTABLE", heading: "Rendimiento dentro de rangos aceptables", text: "El bloque opera con normalidad. Monitoreo continuo recomendado para mantener el desempeño actual." }
    }[worstStatus] || { badge: "ESTABLE", heading: "Rendimiento aceptable", text: "El bloque opera con normalidad." };
    const bottleneck = analysis.intelligentViz.bottleneck;
    if (bottleneck && bottleneck.bottleneck) {
        const bottleneckMetrics = bottleneck.bottleneck.metrics || [];
        const hasOverlap = metricKeys.some(k => bottleneckMetrics.includes(k));
        if (hasOverlap && bottleneck.diagnosis) {
            return `<span class="heatmap-diagnosis-badge">${info.badge}</span><strong>${info.heading}</strong><p>${bottleneck.diagnosis}</p>`;
        }
    }
    return `<span class="heatmap-diagnosis-badge">${info.badge}</span><strong>${info.heading}</strong><p>${info.text}</p>`;
}

function debounce(fn, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

export function updateSummaryRibbon(metrics, analysis) {
    const ribbonUpdates = [
        { valueId: "ribbonHookRate", statusId: "ribbonHookStatus", raw: parseFloat(metrics.hookRate), suffix: "%", state: analysis.metricStates.hookRate },
        { valueId: "ribbonWatchTime", statusId: "ribbonWatchStatus", raw: parseFloat(metrics.watchTime), suffix: "%", state: analysis.metricStates.watchTime },
        { valueId: "ribbonCTR", statusId: "ribbonCTRStatus", raw: metrics.ctr, suffix: "%", state: analysis.metricStates.ctr },
        { valueId: "ribbonROAS", statusId: "ribbonROASStatus", raw: metrics.roas, suffix: "%", state: analysis.metricStates.roas }
    ];

    ribbonUpdates.forEach(update => {
        const valEl = document.getElementById(update.valueId);
        if (typeof gsap !== "undefined") {
            animateSummaryRibbonValue(valEl, update.raw, update.suffix);
        } else {
            valEl.innerText = update.value || (update.raw + update.suffix);
        }
        setRibbonBadge(update.statusId, update.state);
    });
}

function setRibbonBadge(elemId, state) {
    const badge = document.getElementById(elemId);
    if (!badge || !state) return;
    badge.innerText = state.label;
    badge.className = "summary-card-status";
    if (state.status === "excellent") badge.classList.add("metric-badge-excellent");
    else if (state.status === "good") badge.classList.add("metric-badge-good");
    else if (state.status === "bad") badge.classList.add("metric-badge-bad");
    else if (state.status === "critical") badge.classList.add("metric-badge-critical");
}

export function recalculateDashboard() {
    const noAnalysisState = document.getElementById("noAnalysisState");
    if (noAnalysisState) noAnalysisState.style.display = "none";

    const resultsCard = document.getElementById("analysisResultsCard");
    if (resultsCard) {
        resultsCard.style.display = "flex";
        animateResultsCard(resultsCard);
    }

    const campaignName = document.getElementById("campaignName").value || "Sin Nombre";
    const companyName = document.getElementById("companyName").value || "Sin Empresa";
    const objective = document.getElementById("campaignObjective").value;

    document.getElementById("headerDisplayCampaign").innerText = `ANÁLISIS DE CAMPAÑA: ${campaignName} (${companyName})`;

    const metrics = getFormMetrics();
    const analysis = analyzeCampaignMetrics(metrics, objective);
    _currentAnalysisResult = analysis;

    for (const key in BENCHMARKS) {
        const state = analysis.metricStates[key];
        if (!state) continue;
        const badge = document.getElementById(`badge_${key}`);
        if (badge) {
            badge.innerText = state.label;
            badge.className = "metric-card-badge";
            if (state.status === "excellent") badge.classList.add("metric-badge-excellent");
            else if (state.status === "good") badge.classList.add("metric-badge-good");
            else if (state.status === "bad") badge.classList.add("metric-badge-bad");
            else if (state.status === "critical") badge.classList.add("metric-badge-critical");
        }
    }

    updateSummaryRibbon(metrics, analysis);
    renderCharts(metrics, analysis);
    renderQualitativeResults(analysis);
    var copyEl = document.getElementById("txtCopyableReport");
    if (copyEl) copyEl.value = analysis.rawAnalysisText;
}

// ==========================================================================
// SVG HELPERS
// ==========================================================================

function createSVGElement(container, width, height, content) {
    container.innerHTML = "";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", height);
    svg.style.width = "100%";
    svg.style.height = height + "px";
    svg.innerHTML = content;
    container.appendChild(svg);
    return svg;
}

function buildSmoothPath(points, padding, chartWidth, chartHeight, maxVal) {
    const pathPts = points.map((p, i) => ({
        x: padding.left + i * (chartWidth / (points.length - 1)),
        y: padding.top + chartHeight - (p.value / maxVal) * chartHeight
    }));

    let pathD = `M ${pathPts[0].x} ${pathPts[0].y}`;
    for (let i = 1; i < pathPts.length; i++) {
        const prev = pathPts[i - 1];
        const curr = pathPts[i];
        const cpx1 = prev.x + (curr.x - prev.x) / 3;
        const cpx2 = curr.x - (curr.x - prev.x) / 3;
        pathD += ` C ${cpx1} ${prev.y}, ${cpx2} ${curr.y}, ${curr.x} ${curr.y}`;
    }

    const areaD = pathD + ` L ${pathPts[pathPts.length - 1].x} ${padding.top + chartHeight} L ${pathPts[0].x} ${padding.top + chartHeight} Z`;
    return { pathD, areaD, pathPts };
}

function animateSVGPath(svg, strokeSelector, duration) {
    if (!svg) return;
    duration = duration || 1200;
    const paths = svg.querySelectorAll(strokeSelector || "path");
    paths.forEach(function(p) {
        if (!p.getTotalLength) return;
        var len = p.getTotalLength();
        p.style.setProperty("--path-length", len);
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
        p.style.animation = "drawPath " + duration + "ms ease-out forwards";
    });
}

function createChartTooltip(container) {
    var tooltip = document.createElement("div");
    tooltip.className = "chart-tooltip-overlay";
    if (getComputedStyle(container).position === "static") container.style.position = "relative";
    container.appendChild(tooltip);

    return {
        show: function(label, value, sub, clientX, clientY) {
            var rect = container.getBoundingClientRect();
            var x = clientX - rect.left + 12;
            var y = clientY - rect.top - 36;
            if (x + 200 > rect.width) x = rect.width - 212;
            if (y < 8) y = 8;
            tooltip.innerHTML = '<div class="chart-tooltip-label">' + label + '</div><div class="chart-tooltip-value">' + value + '</div>' + (sub ? '<div class="chart-tooltip-sub">' + sub + '</div>' : '');
            tooltip.style.left = Math.round(x) + "px";
            tooltip.style.top = Math.round(y) + "px";
            tooltip.classList.add("visible");
        },
        hide: function() {
            tooltip.classList.remove("visible");
        },
        destroy: function() {
            tooltip.remove();
        }
    };
}

function wirePointTooltips(svg, pointData, container, tooltip) {
    if (!svg || !pointData || !tooltip) return;
    var circles = svg.querySelectorAll("circle");
    circles.forEach(function(c, idx) {
        if (idx >= pointData.length) return;
        var data = pointData[idx];
        c.classList.add("chart-svg-point");
        c.addEventListener("mouseenter", function(e) {
            tooltip.show(data.label || data.time || "", data.value, data.annotation || data.subtext || "", e.clientX, e.clientY);
        });
        c.addEventListener("mousemove", function(e) {
            tooltip.show(data.label || data.time || "", data.value, data.annotation || data.subtext || "", e.clientX, e.clientY);
        });
        c.addEventListener("mouseleave", function() {
            tooltip.hide();
        });
    });
}

// ==========================================================================
// CHART RENDERERS
// ==========================================================================

export function setupLiveCalculation() {
    const debouncedRecalc = debounce(() => {
        const errors = sanitizeInputs();
        if (_currentAnalysisResult !== null) {
            recalculateDashboard();
        }
    }, 400);

    document.querySelectorAll(".metric-num-input").forEach(input => {
        input.addEventListener("input", debouncedRecalc);
        input.addEventListener("blur", function () {
            sanitizeInputs();
        });
    });
}

function renderCharts(metrics, analysis) {
    if (!analysis || !analysis.intelligentViz) return;

    const viz = analysis.intelligentViz;

    const panels = document.querySelectorAll(".intelligent-viz-panel");
    panels.forEach((panel, idx) => {
        panel.classList.remove("visible");
        setTimeout(() => panel.classList.add("visible"), idx * 80);
    });

    renderCausalFlow(viz, metrics, analysis);
    animateCausalFlow(document.getElementById("causalFlowChart"));
    renderHeatmap(viz, metrics, analysis);
    animateHeatmap(document.getElementById("heatmapChart"));
    renderRetentionCurve(viz.retentionCurve);
    var rcContainer = document.getElementById("retentionCurveChart");
    var rcSvg = rcContainer ? rcContainer.querySelector("svg") : null;
    animateRetentionCurve(rcContainer, rcSvg);
    renderAlerts(viz.alerts);
    animateAlerts(document.getElementById("alertsContainer"));
    renderEmotionalIntensity(metrics, analysis);
    animateEmotionalIntensity(document.getElementById("emotionalIntensityChart"));
    renderIntentionMap(metrics, analysis);
    var imContainer = document.getElementById("intentionMapChart");
    var imSvg = imContainer ? imContainer.querySelector("svg") : null;
    animateIntentionMap(imContainer, imSvg);
    renderViralityProfitMatrix(metrics, analysis);
    var vpContainer = document.getElementById("viralityProfitChart");
    var vpSvg = vpContainer ? vpContainer.querySelector("svg") : null;
    animateViralityProfit(vpContainer, vpSvg);
    renderPerceptualFunnel(metrics, analysis);
    animateCausalFlow(document.getElementById("perceptualFunnelChart"));
    renderAlgorithmEfficiency(metrics, analysis);
    animateAlgorithmEfficiency(document.getElementById("algorithmEfficiencyChart"));
    renderCreativeFatigue(metrics, analysis);
    animateCreativeFatigue(document.getElementById("creativeFatigueChart"));
    renderStorytellingCurve(metrics, analysis);
    var scContainer = document.getElementById("storytellingCurveChart");
    var scSvg = scContainer ? scContainer.querySelector("svg") : null;
    animateStorytellingCurve(scContainer, scSvg);
    renderPerceptualRadar(metrics, analysis);
    var prContainer = document.getElementById("perceptualRadarChart");
    var prSvg = prContainer ? prContainer.querySelector("svg") : null;
    animatePerceptualRadar(prContainer, prSvg);
    renderCreativeScore(analysis);
    animateCreativeScore(document.getElementById("creativeScoreChart"));
    renderPriorities(analysis);
    animatePriorities(document.getElementById("prioritiesChart"));
    renderFunnelAida(analysis);
    animateFunnelAida(document.getElementById("funnelAidaChart"));
    renderPsychMatrix(analysis);
    animatePsychMatrix(document.getElementById("psychMatrixChart"));
    renderScalability(analysis);
    animateScalability(document.getElementById("scalabilityChart"));
    renderFauxRoasAndHiddenWinner(analysis);
    animateFauxRoas(document.getElementById("fauxRoasChart"));
}

function renderCausalFlow(viz, metrics, analysis) {
    const container = document.getElementById("causalFlowChart");
    container.innerHTML = "";

    const stages = [
        { name: "Thumbstop", value: metrics.thumbstopRate, unit: "%", state: analysis.metricStates.thumbstopRate.status, desc: "Impacto visual inicial — porcentaje de usuarios que detienen el scroll al ver el video." },
        { name: "Hook Rate", value: metrics.hookRate, unit: "%", state: analysis.metricStates.hookRate.status, desc: "Retención en los primeros 3s — de quienes paran, cuántos se enganchan con el contenido." },
        { name: "Hold Rate", value: metrics.holdRate, unit: "%", state: analysis.metricStates.holdRate.status, desc: "Atención sostenida post-hook — espectadores que continúan más allá del gancho inicial." },
        { name: "Completion", value: metrics.completionRate, unit: "%", state: analysis.metricStates.completionRate.status, desc: "Visionado completo — espectadores que llegan al final del video sin abandonar." },
        { name: "CTR", value: metrics.ctr, unit: "%", state: analysis.metricStates.ctr.status, desc: "Click-through rate — usuarios con intención activa que hacen clic en el CTA." },
        { name: "Conversión", value: metrics.conversionRate, unit: "%", state: analysis.metricStates.conversionRate.status, desc: "Conversión final — de los clics, cuántos completan la acción deseada (compra / lead)." }
    ];

    const stateDescriptions = {
        excellent: "Rendimiento óptimo. Mantener estrategia.",
        good: "Rendimiento aceptable. Monitorear evolución.",
        bad: "Rendimiento por debajo del óptimo. Requiere atención.",
        critical: "Rendimiento crítico. Se necesita intervención urgente.",
        unknown: "Sin datos suficientes para evaluar."
    };

    let activeStage = null;
    const fragment = document.createDocumentFragment();

    stages.forEach((stage, idx) => {
        const prevValue = idx > 0 ? stages[idx - 1].value : stage.value;
        const dropRaw = idx > 0 && prevValue !== 0 ? ((stage.value - prevValue) / prevValue * 100) : 0;
        const isPositive = idx > 0 && stage.value >= prevValue;
        const dropSymbol = isPositive ? "▲" : "▼";
        const dropValue = Math.abs(dropRaw).toFixed(1);
        const metricState = analysis.metricStates[getMetricKey(stage.name)] || {};
        const labelText = metricState.label || stage.state || "";
        const stepNum = String(idx + 1).padStart(2, "0");

        const stageEl = document.createElement("div");
        stageEl.className = "flow-stage";

        stageEl.innerHTML = `
            <div class="flow-stage-inner">
                <span class="flow-step-index">${stepNum}</span>
                <div class="flow-stage-block status-${stage.state}" data-stage="${stage.name}">
                    <div>
                        <span class="flow-stage-name">${stage.name}</span>
                        <div class="flow-stage-bar"><div class="flow-stage-bar-fill" data-width="${Math.min(stage.value, 100)}"></div></div>
                    </div>
                    <span class="flow-stage-value">${typeof stage.value === 'number' && stage.value < 10 ? stage.value.toFixed(2) : stage.value}${stage.unit}</span>
                    <span class="flow-stage-label label-${stage.state}">${labelText}</span>
                </div>
                ${idx > 0 ? `<span class="flow-stage-drop ${isPositive ? 'positive' : ''}">${dropSymbol}&nbsp;${dropValue}%</span>` : '<span class="flow-stage-drop" style="opacity:0;min-width:64px;">—</span>'}
            </div>
            ${idx < stages.length - 1 ? '<div class="flow-stage-arrow"><svg viewBox="0 0 18 22" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M9 1 L9 8" stroke-dasharray="2 3"/><path d="M9 8 L13 11 L9 14 L5 11 Z" fill="rgba(255,255,255,0.06)" stroke="currentColor" stroke-width="1"/><path d="M9 14 L9 21" stroke-dasharray="2 3"/></svg></div>' : ''}
            <div class="flow-stage-detail">
                <div class="flow-stage-detail-inner">
                    <div style="margin-bottom:4px;"><strong>${stage.name}</strong>: ${stage.desc}</div>
                    <div>Estado: <span style="color: var(--status-fg, rgba(255,255,255,0.7)); font-weight: 700;">${labelText}</span> — ${stateDescriptions[stage.state] || ''}</div>
                </div>
            </div>
        `;

        fragment.appendChild(stageEl);
    });

    container.appendChild(fragment);

    container.querySelectorAll(".flow-stage-block").forEach(function(block) {
        block.addEventListener("click", function() {
            var stageRow = this.closest(".flow-stage");
            var detail = stageRow.querySelector(".flow-stage-detail");
            if (activeStage && activeStage !== this) {
                var prevRow = activeStage.closest(".flow-stage");
                var prevDetail = prevRow.querySelector(".flow-stage-detail");
                if (prevDetail) prevDetail.classList.remove("open");
                activeStage.classList.remove("highlighted");
            }
            if (detail) {
                var isOpen = detail.classList.contains("open");
                detail.classList.toggle("open", !isOpen);
                this.classList.toggle("highlighted", !isOpen);
                activeStage = isOpen ? null : this;
            }
        });
    });
}

function renderHeatmap(viz, metrics, analysis) {
    const container = document.getElementById("heatmapChart");
    if (!container) return;
    container.innerHTML = "";

    const blocks = [
        {
            name: "BLOQUE 1 — ATENCIÓN",
            status: getBlockStatus(["thumbstopRate", "hookRate", "views3sRate", "holdRate"], analysis),
            metrics: [
                { name: "Thumbstop", value: `${metrics.thumbstopRate}%` },
                { name: "Hook Rate", value: `${metrics.hookRate}%` },
                { name: "3s Views", value: `${metrics.views3sRate}%` },
                { name: "Hold Rate", value: `${metrics.holdRate}%` }
            ],
            diagnosis: getBlockDiagnosis(["thumbstopRate", "hookRate", "views3sRate", "holdRate"], analysis)
        },
        {
            name: "BLOQUE 2 — RETENCIÓN",
            status: getBlockStatus(["watchTime", "completionRate", "rewatchRate"], analysis),
            metrics: [
                { name: "Watch Time", value: `${metrics.watchTime}%` },
                { name: "Completion", value: `${metrics.completionRate}%` },
                { name: "Rewatch", value: `${metrics.rewatchRate}%` }
            ],
            diagnosis: getBlockDiagnosis(["watchTime", "completionRate", "rewatchRate"], analysis)
        },
        {
            name: "BLOQUE 3 — ENGAGEMENT",
            status: getBlockStatus(["ctr", "saves", "shares", "engagementRate"], analysis),
            metrics: [
                { name: "CTR", value: `${metrics.ctr}%` },
                { name: "Saves", value: `${metrics.saves}%` },
                { name: "Shares", value: `${metrics.shares}%` },
                { name: "Engagement", value: `${metrics.engagementRate}%` }
            ],
            diagnosis: getBlockDiagnosis(["ctr", "saves", "shares", "engagementRate"], analysis)
        },
        {
            name: "BLOQUE 4 — PERFORMANCE",
            status: getBlockStatus(["cpm", "cpc", "cpa", "roas", "conversionRate"], analysis),
            metrics: [
                { name: "CPM", value: `${metrics.cpm} BS` },
                { name: "CPC", value: `${metrics.cpc} BS` },
                { name: "CPA", value: `${metrics.cpa} BS` },
                { name: "ROAS", value: `${metrics.roas}x` },
                { name: "Conversión", value: `${metrics.conversionRate}%` }
            ],
            diagnosis: getBlockDiagnosis(["cpm", "cpc", "cpa", "roas", "conversionRate"], analysis)
        }
    ];

    const fragment = document.createDocumentFragment();
    let prevExpanded = null;
    blocks.forEach((block, bIdx) => {
        const el = document.createElement("div");
        el.className = `heatmap-block status-${block.status}`;
        el.setAttribute("data-block-idx", bIdx);
        el.innerHTML = `
            <div class="heatmap-block-title">${block.name}</div>
            <div class="heatmap-metrics">
                ${block.metrics.map(m => `<div class="heatmap-metric"><span class="heatmap-metric-name">${m.name}</span><span class="heatmap-metric-value">${m.value}</span></div>`).join('')}
            </div>
            <div class="heatmap-diagnosis">${block.diagnosis}</div>
        `;
        el.addEventListener("click", function() {
            if (prevExpanded && prevExpanded !== this) {
                prevExpanded.classList.remove("expanded");
            }
            this.classList.toggle("expanded");
            prevExpanded = this.classList.contains("expanded") ? this : null;
        });
        fragment.appendChild(el);
    });
    container.appendChild(fragment);
}

function renderRetentionCurve(retentionCurve) {
    const container = document.getElementById("retentionCurveChart");
    const subtitle = document.getElementById("retentionCurveSubtitle");
    if (!container) return;
    if (!retentionCurve) { container.innerHTML = ""; if (subtitle) subtitle.innerHTML = ""; return; }
    const { points, curveType } = retentionCurve;

    var curveLabel = curveType ? curveType.label : "";
    var curveMeaning = curveType ? curveType.meaning : "";
    subtitle.innerHTML = curveLabel + " — " + curveMeaning;

    const width = container.clientWidth || 500;
    const height = 220;
    const padding = { top: 25, right: 20, bottom: 35, left: 45 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const { pathD, areaD, pathPts } = buildSmoothPath(points, padding, chartWidth, chartHeight, 100);

    var gridLines = "";
    for (var g = 0; g <= 4; g++) {
        var gy = padding.top + (chartHeight / 4) * g;
        var gval = (100 - (100 / 4) * g).toFixed(0);
        gridLines += '<line x1="' + padding.left + '" y1="' + gy + '" x2="' + (width - padding.right) + '" y2="' + gy + '" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>';
        gridLines += '<text x="' + (padding.left - 8) + '" y="' + (gy + 3) + '" text-anchor="end" fill="rgba(255,255,255,0.3)" font-family="var(--font-mono)" font-size="9">' + gval + '%</text>';
    }

    let svgContent = `
        <defs>
            <linearGradient id="curveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#00f2fe" stop-opacity="0.35"/>
                <stop offset="100%" stop-color="#4facfe" stop-opacity="0.0"/>
            </linearGradient>
            <linearGradient id="curveStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#00f2fe"/>
                <stop offset="100%" stop-color="#4facfe"/>
            </linearGradient>
        </defs>
        ${gridLines}
        <path d="${areaD}" fill="url(#curveGradient)"/>
        <path d="${pathD}" fill="none" stroke="url(#curveStroke)" stroke-width="2.0" stroke-linecap="round" class="chart-svg-path cinematic-glow"/>
    `;

    const ptLabels = points.map(p => ({ label: p.time, value: p.value.toFixed(0) + "%", subtext: p.label }));
    pathPts.forEach((p, i) => {
        svgContent += `
            <circle cx="${p.x}" cy="${p.y}" r="4" fill="#0f172a" stroke="#00f2fe" stroke-width="2" class="chart-svg-point"/>
            <text x="${p.x}" y="${p.y - 14}" text-anchor="middle" fill="#f8fafc" font-family="var(--font-mono)" font-size="10" font-weight="400">${points[i].value.toFixed(0)}%</text>
            <text x="${p.x}" y="${height - 8}" text-anchor="middle" fill="rgba(255,255,255,0.4)" font-family="var(--font-mono)" font-size="9">${points[i].time}</text>
        `;
    });

    svgContent += `
        <line x1="${padding.left}" y1="${padding.top + chartHeight}" x2="${width - padding.right}" y2="${padding.top + chartHeight}" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
        <line x1="${padding.left}" y1="${padding.top}" x2="${padding.left}" y2="${padding.top + chartHeight}" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
    `;

    const svg = createSVGElement(container, width, height, svgContent);
    animateSVGPath(svg, "path.chart-svg-path", 1200);

    const tooltip = createChartTooltip(container);
    wirePointTooltips(svg, ptLabels, container, tooltip);
}

function renderAlerts(alerts) {
    const container = document.getElementById("alertsContainer");
    const panel = document.getElementById("alertsPanel");
    container.innerHTML = "";

    if (!alerts || alerts.length === 0) {
        panel.style.display = "none";
        return;
    }

    panel.style.display = "block";

    const fragment = document.createDocumentFragment();
    alerts.forEach(alert => {
        const el = document.createElement("div");
        el.className = `alert-item type-${alert.type}`;
        el.innerHTML = `<span class="alert-icon">${alert.icon}</span><span class="alert-text">${alert.text}</span>`;
        fragment.appendChild(el);
    });
    container.appendChild(fragment);
}

function renderEmotionalIntensity(metrics, analysis) {
    const container = document.getElementById("emotionalIntensityChart");
    container.innerHTML = "";

    const emotions = [
        { name: "Shares", value: metrics.shares, max: 5, fillClass: "fill-shares", status: analysis.metricStates.shares.status, key: "shares", tip: "Compartidos vs Impresiones. Mide viralidad emocional." },
        { name: "Saves", value: metrics.saves, max: 8, fillClass: "fill-saves", status: analysis.metricStates.saves.status, key: "saves", tip: "Guardados vs Impresiones. Mide valor percibido." },
        { name: "Rewatch", value: metrics.rewatchRate, max: 30, fillClass: "fill-rewatch", status: analysis.metricStates.rewatchRate.status, key: "rewatchRate", tip: "Repetitions vs Espectadores. Mide adicción al contenido." },
        { name: "Engagement", value: metrics.engagementRate, max: 20, fillClass: "fill-engagement", status: analysis.metricStates.engagementRate.status, key: "engagementRate", tip: "Interacciones totales vs Vistas. Mide activación psicológica." }
    ];

    const dominant = emotions.reduce((a, b) => (a.value / a.max) > (b.value / b.max) ? a : b);
    const interpretations = {
        Shares: "El contenido genera fuerte impacto emocional. La audiencia quiere compartirlo.",
        Saves: "El contenido tiene valor profundo. Se guarda para consulta futura.",
        Rewatch: "El contenido genera repetición. Se ve repetidamente.",
        Engagement: "El contenido activa psicológicamente. Hay interacción generalizada."
    };

    var fragment = document.createDocumentFragment();
    emotions.forEach(function(em) {
        const percent = Math.min(100, (em.value / em.max) * 100);
        const row = document.createElement("div");
        row.className = "emotion-bar-row";
        const maxVal = em.max;
        row.innerHTML = `
            <span class="emotion-bar-label">${em.name}</span>
            <div class="emotion-bar-track"><div class="emotion-bar-fill ${em.fillClass}" style="width: ${percent}%"></div></div>
            <span class="emotion-bar-value">${em.value}%</span>
            <span class="emotion-bar-status">${(analysis.metricStates[em.key] || {}).label || em.status}</span>
        `;
        fragment.appendChild(row);
    });

    const interp = document.createElement("div");
    interp.className = "emotion-interpretation";
    interp.innerHTML = "💡 " + interpretations[dominant.name];
    fragment.appendChild(interp);
    container.appendChild(fragment);
}

function renderIntentionMap(metrics, analysis) {
    const container = document.getElementById("intentionMapChart");
    container.innerHTML = "";

    const ctrHigh = metrics.ctr >= 4;
    const sharesHigh = metrics.shares >= 3;
    const savesHigh = metrics.saves >= 5;
    const convHigh = metrics.conversionRate >= 10;

    let intentionType, intentionDesc, intentionClass;
    if (ctrHigh && !sharesHigh) {
        intentionType = "Oferta Agresiva";
        intentionDesc = "CTR alto pero sin shares. La oferta comercial funciona pero el contenido no genera emoción compartible.";
        intentionClass = "intention-type-oferta-agresiva";
    } else if (sharesHigh && !ctrHigh) {
        intentionType = "Entretenimiento";
        intentionDesc = "Shares altos pero CTR bajo. El contenido entretiene pero no moviliza a la acción comercial.";
        intentionClass = "intention-type-entretenimiento";
    } else if (savesHigh && convHigh) {
        intentionType = "Confianza Fuerte";
        intentionDesc = "Saves altos + conversión alta. El contenido genera valor Y la audiencia confía lo suficiente para comprar.";
        intentionClass = "intention-type-confianza-fuerte";
    } else if (ctrHigh && sharesHigh) {
        intentionType = "Creativo Ideal";
        intentionDesc = "CTR alto + shares altos. El contenido vende Y emociona. Es el equilibrio perfecto.";
        intentionClass = "intention-type-creativo-ideal";
    } else {
        intentionType = "Creativo Débil";
        intentionDesc = "Ninguna métrica de intención destaca. El contenido no genera ni emoción ni acción comercial.";
        intentionClass = "intention-type-creativo-debil";
    }

    const emoScore = Math.min(100, ((metrics.shares / 5) + (metrics.saves / 8)) / 2 * 100);
    const commScore = Math.min(100, ((metrics.ctr / 8) + (metrics.conversionRate / 20)) / 2 * 100);
    const width = container.clientWidth || 360;
    const height = 240;
    const pad = { top: 25, right: 25, bottom: 35, left: 45 };
    const cw = width - pad.left - pad.right;
    const ch = height - pad.top - pad.bottom;
    const px = pad.left + (commScore / 100) * cw;
    const py = pad.top + ch - (emoScore / 100) * ch;
    const mx = pad.left + cw / 2;
    const my = pad.top + ch / 2;

    const matrixColors = {
        "Oferta Agresiva": "#EFCA2F",
        "Entretenimiento": "#FC00EA",
        "Confianza Fuerte": "#32EAB4",
        "Creativo Ideal": "#741DEF",
        "Creativo Débil": "#EA4844"
    };
    const qColor = matrixColors[intentionType] || "#6b7280";

    let qIdx = 0;
    if (commScore >= 50 && emoScore >= 50) qIdx = 1;
    else if (commScore < 50 && emoScore >= 50) qIdx = 2;
    else if (commScore >= 50 && emoScore < 50) qIdx = 3;

    const svgContent = `
        <rect x="${pad.left}" y="${pad.top}" width="${cw}" height="${ch}" fill="rgba(255,255,255,0.02)" rx="4" opacity="0" style="animation: fadeInUp 0.35s ease-out 0.05s forwards;"/>
        <line x1="${mx}" y1="${pad.top}" x2="${mx}" y2="${pad.top + ch}" stroke="rgba(255,255,255,0.07)" stroke-dasharray="3,3" opacity="0" style="animation: fadeInUp 0.3s ease-out 0.15s forwards;"/>
        <line x1="${pad.left}" y1="${my}" x2="${pad.left + cw}" y2="${my}" stroke="rgba(255,255,255,0.07)" stroke-dasharray="3,3" opacity="0" style="animation: fadeInUp 0.3s ease-out 0.15s forwards;"/>
        <text x="${pad.left + cw*1/4}" y="${pad.top + ch*1/4 - 4}" text-anchor="middle" fill="#FC00EA" font-size="9" font-weight="700" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.2s forwards;">EMOCIÓN</text>
        <text x="${pad.left + cw*1/4}" y="${pad.top + ch*1/4 + 8}" text-anchor="middle" fill="#FC00EA" font-size="7" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.22s forwards;">sin comercio</text>
        <text x="${pad.left + cw*3/4}" y="${pad.top + ch*1/4 - 4}" text-anchor="middle" fill="#741DEF" font-size="9" font-weight="700" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.25s forwards;">IDEAL</text>
        <text x="${pad.left + cw*3/4}" y="${pad.top + ch*1/4 + 8}" text-anchor="middle" fill="#741DEF" font-size="7" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.27s forwards;">emo + comercio</text>
        <text x="${pad.left + cw*1/4}" y="${pad.top + ch*3/4 + 4}" text-anchor="middle" fill="#EA4844" font-size="9" font-weight="700" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.3s forwards;">DÉBIL</text>
        <text x="${pad.left + cw*1/4}" y="${pad.top + ch*3/4 + 16}" text-anchor="middle" fill="#EA4844" font-size="7" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.32s forwards;">bajo en ambos</text>
        <text x="${pad.left + cw*3/4}" y="${pad.top + ch*3/4 + 4}" text-anchor="middle" fill="#EFCA2F" font-size="9" font-weight="700" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.35s forwards;">OFERTA</text>
        <text x="${pad.left + cw*3/4}" y="${pad.top + ch*3/4 + 16}" text-anchor="middle" fill="#EFCA2F" font-size="7" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.37s forwards;">comercio sin emo</text>
        <text x="${pad.left + cw/2}" y="${height - 6}" text-anchor="middle" fill="#9ca3af" font-size="9" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.4s forwards;">INTENCIÓN COMERCIAL →</text>
        <text x="10" y="${pad.top + ch/2}" text-anchor="middle" fill="#9ca3af" font-size="9" font-family="Outfit" transform="rotate(-90, 10, ${pad.top + ch/2})" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.42s forwards;">EMOCIÓN COMPARTIBLE →</text>
        <circle class="intention-point glow-${qIdx}" cx="${px}" cy="${py}" r="0" fill="${qColor}" opacity="0" style="animation: fadeInUp 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.5s forwards;">
            <animate attributeName="r" from="0" to="9" dur="0.5s" begin="0.5s" fill="freeze"/>
        </circle>
        <circle cx="${px}" cy="${py}" r="0" fill="#fff" opacity="0" style="animation: fadeInUp 0.35s ease-out 0.65s forwards;">
            <animate attributeName="r" from="0" to="4" dur="0.35s" begin="0.65s" fill="freeze"/>
        </circle>
    `;

    const svg = createSVGElement(container, width, height, svgContent);

    const tooltip = createChartTooltip(container);
    const pt = svg.querySelector(".intention-point");
    if (pt) {
        pt.classList.add("vp-point", "hoverable");
        pt.addEventListener("mouseenter", function(e) {
            tooltip.show("Intención del Público", intentionType,
                "Emoción: " + emoScore.toFixed(0) + "% · Comercio: " + commScore.toFixed(0) + "%", e.clientX, e.clientY);
        });
        pt.addEventListener("mousemove", function(e) {
            tooltip.show("Intención del Público", intentionType,
                "Emoción: " + emoScore.toFixed(0) + "% · Comercio: " + commScore.toFixed(0) + "%", e.clientX, e.clientY);
        });
        pt.addEventListener("mouseleave", function() { tooltip.hide(); });
    }

    const label = document.createElement("div");
    label.className = "chart-entrance";
    label.style.cssText = `margin-top: 8px; padding: 8px 12px; border-radius: 6px; background: ${qColor}18; border: 1px solid ${qColor}30; font-size: 11px; color: ${qColor}; font-weight: 600; text-align: center;`;
    label.textContent = intentionType + " — " + intentionDesc;
    container.appendChild(label);
}

function renderViralityProfitMatrix(metrics, analysis) {
    const container = document.getElementById("viralityProfitChart");
    container.innerHTML = "";

    const viralityScore = ((metrics.shares / 5) + (metrics.rewatchRate / 30) + (metrics.engagementRate / 20)) / 3 * 100;
    const profitScore = ((metrics.ctr / 8) + (metrics.roas / 8) + (metrics.conversionRate / 20)) / 3 * 100;
    const vClamped = Math.min(100, Math.max(0, viralityScore));
    const pClamped = Math.min(100, Math.max(0, profitScore));

    let quadrant, qColor;
    if (vClamped > 50 && pClamped > 50) { quadrant = "VIRAL + RENTABLE — Creativo Ideal"; qColor = "#32EAB4"; }
    else if (vClamped > 50 && pClamped <= 50) { quadrant = "VIRAL sin ventas — Entretenimiento puro"; qColor = "#FC00EA"; }
    else if (vClamped <= 50 && pClamped > 50) { quadrant = "Ventas sin viralidad — Oferta agresiva"; qColor = "#EFCA2F"; }
    else { quadrant = "Bajo en ambos — Creativo débil"; qColor = "#EA4844"; }

    const width = container.clientWidth || 400;
    const height = 280;
    const padding = { top: 30, right: 30, bottom: 40, left: 50 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;
    const pointX = padding.left + (pClamped / 100) * chartW;
    const pointY = padding.top + chartH - (vClamped / 100) * chartH;
    const midX = padding.left + chartW / 2;
    const midY = padding.top + chartH / 2;
    const originX = padding.left;
    const originY = padding.top + chartH;

    const vLabel = vClamped.toFixed(0);
    const pLabel = pClamped.toFixed(0);

    const svgContent = `
        <defs>
            <radialGradient id="vpGlow" cx="${((pointX - padding.left) / chartW * 100).toFixed(0)}%" cy="${((pointY - padding.top) / chartH * 100).toFixed(0)}%" r="40%">
                <stop offset="0%" stop-color="${qColor}" stop-opacity="0.12"/>
                <stop offset="100%" stop-color="${qColor}" stop-opacity="0"/>
            </radialGradient>
        </defs>
        <rect x="${padding.left}" y="${padding.top}" width="${chartW}" height="${chartH}" fill="rgba(255,255,255,0.02)" rx="4" opacity="0" style="animation: fadeInUp 0.35s ease-out 0.05s forwards;"/>
        <rect x="${padding.left}" y="${padding.top}" width="${chartW}" height="${chartH}" fill="url(#vpGlow)" rx="4" opacity="0" style="animation: fadeInUp 0.5s ease-out 0.3s forwards;"/>
        <line x1="${midX}" y1="${padding.top}" x2="${midX}" y2="${padding.top + chartH}" stroke="rgba(255,255,255,0.07)" stroke-dasharray="3,3" opacity="0" style="animation: fadeInUp 0.3s ease-out 0.12s forwards;"/>
        <line x1="${padding.left}" y1="${midY}" x2="${padding.left + chartW}" y2="${midY}" stroke="rgba(255,255,255,0.07)" stroke-dasharray="3,3" opacity="0" style="animation: fadeInUp 0.3s ease-out 0.12s forwards;"/>
        <line x1="${originX}" y1="${originY}" x2="${pointX}" y2="${pointY}" stroke="${qColor}" stroke-width="1.5" stroke-dasharray="6,4" opacity="0" style="animation: fadeInUp 0.4s ease-out 0.45s forwards;"/>
        <text x="${padding.left + chartW/4}" y="${padding.top + chartH/4 - 2}" text-anchor="middle" fill="#FC00EA" font-size="9" font-family="Outfit" font-weight="600" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.17s forwards;">VIRAL</text>
        <text x="${padding.left + chartW/4}" y="${padding.top + chartH/4 + 10}" text-anchor="middle" fill="#FC00EA" font-size="7.5" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.19s forwards;">sin ventas</text>
        <text x="${padding.left + chartW*3/4}" y="${padding.top + chartH/4 - 2}" text-anchor="middle" fill="#32EAB4" font-size="9" font-family="Outfit" font-weight="600" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.22s forwards;">VIRAL +</text>
        <text x="${padding.left + chartW*3/4}" y="${padding.top + chartH/4 + 10}" text-anchor="middle" fill="#32EAB4" font-size="7.5" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.24s forwards;">RENTABLE</text>
        <text x="${padding.left + chartW/4}" y="${padding.top + chartH*3/4 + 2}" text-anchor="middle" fill="#EA4844" font-size="9" font-family="Outfit" font-weight="600" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.27s forwards;">BAJO</text>
        <text x="${padding.left + chartW/4}" y="${padding.top + chartH*3/4 + 14}" text-anchor="middle" fill="#EA4844" font-size="7.5" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.29s forwards;">en ambos</text>
        <text x="${padding.left + chartW*3/4}" y="${padding.top + chartH*3/4 + 2}" text-anchor="middle" fill="#EFCA2F" font-size="9" font-family="Outfit" font-weight="600" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.32s forwards;">Ventas sin</text>
        <text x="${padding.left + chartW*3/4}" y="${padding.top + chartH*3/4 + 14}" text-anchor="middle" fill="#EFCA2F" font-size="7.5" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.34s forwards;">viralidad</text>
        <text x="${padding.left + chartW/2}" y="${height - 8}" text-anchor="middle" fill="#9ca3af" font-size="10" font-family="Outfit" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.37s forwards;">RENTABILIDAD →</text>
        <text x="12" y="${padding.top + chartH/2}" text-anchor="middle" fill="#9ca3af" font-size="10" font-family="Outfit" transform="rotate(-90, 12, ${padding.top + chartH/2})" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.39s forwards;">VIRALIDAD →</text>
        <circle cx="${pointX}" cy="${pointY}" r="0" fill="none" stroke="${qColor}" stroke-width="2" opacity="0" style="animation: fadeInUp 0.5s ease-out 0.55s forwards;">
            <animate attributeName="r" from="0" to="16" dur="0.5s" begin="0.55s" fill="freeze"/>
        </circle>
        <circle class="vp-dot" cx="${pointX}" cy="${pointY}" r="0" fill="${qColor}" opacity="0" style="animation: fadeInUp 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.6s forwards;">
            <animate attributeName="r" from="0" to="9" dur="0.5s" begin="0.6s" fill="freeze"/>
        </circle>
        <circle cx="${pointX}" cy="${pointY}" r="0" fill="#fff" opacity="0" style="animation: fadeInUp 0.3s ease-out 0.75s forwards;">
            <animate attributeName="r" from="0" to="4" dur="0.3s" begin="0.75s" fill="freeze"/>
        </circle>
        <text x="${pointX}" y="${pointY - 16}" text-anchor="middle" fill="${qColor}" font-size="9" font-family="Outfit" font-weight="700" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.85s forwards;">Tu Creativo</text>
        <text x="${padding.left + chartW - 4}" y="${pointY + 3}" text-anchor="end" fill="${qColor}" font-size="8" font-family="Outfit" font-weight="700" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.5s forwards;">V:${vLabel}%</text>
        <text x="${pointX - 4}" y="${padding.top + chartH + 14}" text-anchor="end" fill="${qColor}" font-size="8" font-family="Outfit" font-weight="700" opacity="0" style="animation: fadeInUp 0.25s ease-out 0.52s forwards;">P:${pLabel}%</text>
    `;

    const svg = createSVGElement(container, width, height, svgContent);

    const tooltip = createChartTooltip(container);
    const outerCircle = svg.querySelector(".vp-dot");
    if (outerCircle) {
        outerCircle.classList.add("vp-point", "hoverable");
        outerCircle.addEventListener("mouseenter", function(e) {
            tooltip.show("Tu Creativo", "Viralidad: " + vClamped.toFixed(0) + "% | Rentabilidad: " + pClamped.toFixed(0) + "%", quadrant, e.clientX, e.clientY);
        });
        outerCircle.addEventListener("mousemove", function(e) {
            tooltip.hide();
            tooltip.show("Tu Creativo", "Viralidad: " + vClamped.toFixed(0) + "% | Rentabilidad: " + pClamped.toFixed(0) + "%", quadrant, e.clientX, e.clientY);
        });
        outerCircle.addEventListener("mouseleave", function() {
            tooltip.hide();
        });
    }

    const label = document.createElement("div");
    label.className = "chart-entrance";
    label.style.cssText = `margin-top: 8px; padding: 8px 12px; border-radius: 6px; background: ${qColor}18; border: 1px solid ${qColor}30; font-size: 11px; color: ${qColor}; font-weight: 600; text-align: center;`;
    label.textContent = quadrant;
    container.appendChild(label);
}

function renderPerceptualFunnel(metrics, analysis) {
    const container = document.getElementById("perceptualFunnelChart");
    container.innerHTML = "";

    const stateLabels = {
        excellent: "ÓPTIMO", good: "BUENO", bad: "REGULAR", critical: "CRÍTICO", unknown: "—"
    };

    const stages = [
        { name: "Impresión", value: 100, unit: "%", state: "excellent", key: "hookRate", desc: "Exposición inicial del anuncio — todos los usuarios comienzan aquí." },
        { name: "Hook", value: metrics.hookRate, unit: "%", state: analysis.metricStates.hookRate.status, key: "hookRate", desc: "Captura de atención en los primeros segundos del video." },
        { name: "Retención", value: metrics.watchTime, unit: "%", state: analysis.metricStates.watchTime.status, key: "watchTime", desc: "Consumo del contenido — qué porcentaje continúa viendo." },
        { name: "Engagement", value: metrics.engagementRate, unit: "%", state: analysis.metricStates.engagementRate.status, key: "engagementRate", desc: "Reacción emocional e interacción con el contenido." },
        { name: "CTR", value: metrics.ctr, unit: "%", state: analysis.metricStates.ctr.status, key: "ctr", desc: "Click-through rate — usuarios que hacen clic en el CTA." },
        { name: "Conversión", value: metrics.conversionRate, unit: "%", state: analysis.metricStates.conversionRate.status, key: "conversionRate", desc: "Conversión final del funnel." },
        { name: "ROAS", value: metrics.roas, unit: "x", state: analysis.metricStates.roas.status, key: "roas", desc: "Retorno sobre inversión publicitaria." }
    ];

    const stateDescriptions = {
        excellent: "Rendimiento óptimo. Mantener estrategia.",
        good: "Rendimiento aceptable. Monitorear evolución.",
        bad: "Rendimiento por debajo del óptimo. Requiere atención.",
        critical: "Rendimiento crítico. Se necesita intervención urgente.",
        unknown: "Sin datos suficientes para evaluar."
    };

    let activeStage = null;
    const fragment = document.createDocumentFragment();

    stages.forEach((stage, idx) => {
        const prevValue = idx > 0 ? stages[idx - 1].value : stage.value;
        const dropRaw = idx > 0 && prevValue !== 0 ? ((stage.value - prevValue) / prevValue * 100) : 0;
        const isPositive = idx > 0 && stage.value >= prevValue;
        const dropSymbol = isPositive ? "▲" : "▼";
        const dropValue = Math.abs(dropRaw).toFixed(1);
        const metricState = analysis.metricStates[stage.key] || {};
        const labelText = metricState.label || stateLabels[stage.state] || stage.state;
        const stepNum = String(idx + 1).padStart(2, "0");
        const displayValue = stage.unit === "x" ? stage.value.toFixed(2) : (stage.value < 10 ? stage.value.toFixed(2) : stage.value);

        const stageEl = document.createElement("div");
        stageEl.className = "flow-stage";

        stageEl.innerHTML = `
            <div class="flow-stage-inner">
                <span class="flow-step-index">${stepNum}</span>
                <div class="flow-stage-block status-${stage.state}" data-stage="${stage.name}">
                    <div>
                        <span class="flow-stage-name">${stage.name}</span>
                        <div class="flow-stage-bar"><div class="flow-stage-bar-fill" data-width="${Math.min(stage.value, 100)}"></div></div>
                    </div>
                    <span class="flow-stage-value">${displayValue}${stage.unit}</span>
                    <span class="flow-stage-label label-${stage.state}">${labelText}</span>
                </div>
                ${idx > 0 ? `<span class="flow-stage-drop ${isPositive ? 'positive' : ''}">${dropSymbol}&nbsp;${dropValue}%</span>` : '<span class="flow-stage-drop" style="opacity:0;min-width:64px;">—</span>'}
            </div>
            ${idx < stages.length - 1 ? '<div class="flow-stage-arrow"><svg viewBox="0 0 18 22" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M9 1 L9 8" stroke-dasharray="2 3"/><path d="M9 8 L13 11 L9 14 L5 11 Z" fill="rgba(255,255,255,0.06)" stroke="currentColor" stroke-width="1"/><path d="M9 14 L9 21" stroke-dasharray="2 3"/></svg></div>' : ''}
            <div class="flow-stage-detail">
                <div class="flow-stage-detail-inner">
                    <div style="margin-bottom:4px;"><strong>${stage.name}</strong>: ${stage.desc}</div>
                    <div>Estado: <span style="color: var(--status-fg, rgba(255,255,255,0.7)); font-weight: 700;">${labelText}</span> — ${stateDescriptions[stage.state] || ''}</div>
                </div>
            </div>
        `;

        fragment.appendChild(stageEl);
    });

    container.appendChild(fragment);

    container.querySelectorAll(".flow-stage-block").forEach(function(block) {
        block.addEventListener("click", function() {
            var stageRow = this.closest(".flow-stage");
            var detail = stageRow.querySelector(".flow-stage-detail");
            if (activeStage && activeStage !== this) {
                var prevRow = activeStage.closest(".flow-stage");
                var prevDetail = prevRow.querySelector(".flow-stage-detail");
                if (prevDetail) prevDetail.classList.remove("open");
                activeStage.classList.remove("highlighted");
            }
            if (detail) {
                var isOpen = detail.classList.contains("open");
                detail.classList.toggle("open", !isOpen);
                this.classList.toggle("highlighted", !isOpen);
                activeStage = isOpen ? null : this;
            }
        });
    });
}

function renderAlgorithmEfficiency(metrics, analysis) {
    const container = document.getElementById("algorithmEfficiencyChart");
    container.innerHTML = "";

    const algos = [
        { name: "Hook Rate", value: metrics.hookRate, unit: "%", status: analysis.metricStates.hookRate.status, key: "hookRate" },
        { name: "CPM", value: metrics.cpm, unit: " BS", status: analysis.metricStates.cpm.status, key: "cpm" },
        { name: "CTR", value: metrics.ctr, unit: "%", status: analysis.metricStates.ctr.status, key: "ctr" },
        { name: "Retención", value: metrics.watchTime, unit: "%", status: analysis.metricStates.watchTime.status, key: "watchTime" }
    ];

    let diagnosis;
    const hookHigh = metrics.hookRate >= 60;
    const cpmLow = metrics.cpm <= 10;
    const cpmHigh = metrics.cpm >= 20;
    const roasHigh = metrics.roas >= 4;

    if (hookHigh && cpmLow) diagnosis = "✅ El algoritmo FAVORECE tu creativo. Hook fuerte + CPM bajo = distribución eficiente. Escala mientras se mantenga.";
    else if (hookHigh && cpmHigh) diagnosis = "⚠️ SATURACIÓN DETECTADA. Hook fuerte pero CPM alto. La audiencia está sobreexpuesta. Considera rotar creativos o expandir segmentación.";
    else if (!hookHigh && roasHigh) diagnosis = "🎯 AUDIENCIA CALIENTE COMPENSA. Hook bajo pero ROAS alto. Tu segmentación es tan precisa que compensa un inicio débil.";
    else if (!hookHigh && cpmHigh) diagnosis = "🚨 ALGORITMO CASTIGA. Hook bajo + CPM alto = el sistema no encuentra audiencia relevante. Cambia ángulo creativo o segmentación.";
    else diagnosis = "📊 Rendimiento algorítmico dentro de rangos normales. Monitorea evolución de CPM y Hook Rate.";

    const tooltip = createChartTooltip(container);
    const fragment = document.createDocumentFragment();
    algos.forEach((algo, aIdx) => {
        const row = document.createElement("div");
        row.className = "algo-metric-row chart-entrance";
        row.style.setProperty("--stagger", aIdx + 1);
        const displayValue = algo.unit === " BS" ? algo.value.toFixed(1) : (algo.value < 10 && algo.unit === "%" ? algo.value.toFixed(2) : algo.value);
        row.innerHTML = `
            <span class="algo-metric-name">${algo.name}</span>
            <span class="algo-metric-value">${displayValue}${algo.unit}</span>
            <span class="algo-metric-status metric-badge-${algo.status}">${(analysis.metricStates[algo.key] || {}).label || algo.status}</span>
        `;
        var algoLabel = (analysis.metricStates[algo.key] || {}).label || algo.status;
        row.addEventListener("mouseenter", function(e) {
            tooltip.show(algo.name, displayValue + algo.unit, "Estado: " + algoLabel, e.clientX, e.clientY);
        });
        row.addEventListener("mousemove", function(e) {
            tooltip.show(algo.name, displayValue + algo.unit, "Estado: " + algoLabel, e.clientX, e.clientY);
        });
        row.addEventListener("mouseleave", function() {
            tooltip.hide();
        });
        fragment.appendChild(row);
    });

    const diag = document.createElement("div");
    diag.className = "algo-diagnosis chart-entrance";
    diag.style.setProperty("--stagger", algos.length + 1);
    diag.innerHTML = `<strong>Diagnóstico:</strong> ${diagnosis}`;
    fragment.appendChild(diag);
    container.appendChild(fragment);
}

function renderCreativeFatigue(metrics, analysis) {
    const container = document.getElementById("creativeFatigueChart");
    if (!container) return;
    container.innerHTML = "";

    const fatigueIndicators = [
        { name: "CPM", value: metrics.cpm, max: 40, threshold: 20, unit: " BS", highIsBad: true, current: metrics.cpm, tip: "A mayor CPM, mayor fatiga. Indica saturación de audiencia." },
        { name: "CTR", value: metrics.ctr, max: 10, threshold: 2, unit: "%", highIsBad: false, current: metrics.ctr, tip: "A menor CTR, mayor fatiga. El público se acostumbra al anuncio." },
        { name: "Hook Decay", value: metrics.hookRate, max: 100, threshold: 40, unit: "%", highIsBad: false, current: metrics.hookRate, tip: "A menor hook, mayor fatiga. El gancho pierde efectividad." },
        { name: "Retención", value: metrics.watchTime, max: 100, threshold: 30, unit: "%", highIsBad: false, current: metrics.watchTime, tip: "A menor retención, mayor fatiga. El contenido ya no engancha." }
    ];

    let fatigueScore = 0;
    const fragment = document.createDocumentFragment();
    const tooltip = createChartTooltip(container);

    fatigueIndicators.forEach(ind => {
        let fatiguePercent;
        if (ind.highIsBad) {
            fatiguePercent = Math.min(100, (ind.current / ind.max) * 100);
        } else {
            fatiguePercent = Math.min(100, ((ind.max - ind.current) / ind.max) * 100);
        }

        let fillClass = "fatigue-fill-low";
        let statusClass = "fatigue-status-fatiga-baja";
        let statusText = "Baja";

        if (fatiguePercent > 60) {
            fillClass = "fatigue-fill-high";
            statusClass = "fatigue-status-fatiga-alta";
            statusText = "Alta";
            fatigueScore += 3;
        } else if (fatiguePercent > 35) {
            fillClass = "fatigue-fill-medium";
            statusClass = "fatigue-status-fatiga-media";
            statusText = "Media";
            fatigueScore += 2;
        } else {
            fatigueScore += 1;
        }

        const displayValue = ind.unit === "%" ? (ind.current < 10 ? ind.current.toFixed(2) : ind.current.toFixed(0)) : ind.current.toFixed(1);

        const indicator = document.createElement("div");
        indicator.className = "fatigue-indicator";
        indicator.innerHTML = `
            <span class="fatigue-indicator-name">${ind.name}</span>
            <div class="fatigue-indicator-bar"><div class="fatigue-indicator-fill ${fillClass}" style="width: ${fatiguePercent}%"></div></div>
            <span class="fatigue-indicator-value">${displayValue}${ind.unit}</span>
            <span class="fatigue-status ${statusClass}">${statusText}</span>
        `;
        indicator.addEventListener("mouseenter", function(e) {
            var tipText = "Fatiga " + statusText.toLowerCase() + " (" + fatiguePercent.toFixed(0) + "%)";
            tooltip.show(ind.name, displayValue + ind.unit, tipText + " · " + ind.tip, e.clientX, e.clientY);
        });
        indicator.addEventListener("mousemove", function(e) {
            var tipText = "Fatiga " + statusText.toLowerCase() + " (" + fatiguePercent.toFixed(0) + "%)";
            tooltip.show(ind.name, displayValue + ind.unit, tipText + " · " + ind.tip, e.clientX, e.clientY);
        });
        indicator.addEventListener("mouseleave", function() {
            tooltip.hide();
        });
        fragment.appendChild(indicator);
    });

    const avgScore = fatigueScore / fatigueIndicators.length;
    let overallClass = "fatigue-overall-safe";
    let overallText = "✅ CREATIVO SALUDABLE — Sin señales de fatiga detectadas.";
    if (avgScore >= 2.5) {
        overallClass = "fatigue-overall-danger";
        overallText = "🚨 FATIGA CRÍTICA — Rota este creativo URGENTEMENTE. El colapso es inminente.";
    } else if (avgScore >= 1.8) {
        overallClass = "fatigue-overall-warning";
        overallText = "⚠️ FATIGA MODERADA — Prepara variaciones del creativo. Monitorea CPM y CTR de cerca.";
    }

    const overall = document.createElement("div");
    overall.className = `fatigue-overall ${overallClass}`;
    overall.textContent = overallText;
    fragment.appendChild(overall);
    container.appendChild(fragment);
}

function renderStorytellingCurve(metrics, analysis) {
    const container = document.getElementById("storytellingCurveChart");
    const subtitle = document.getElementById("storytellingCurveSubtitle");
    if (!container) return;
    container.innerHTML = "";

    const hook = metrics.hookRate;
    const hold = metrics.holdRate;
    const watchTime = metrics.watchTime;
    const completion = metrics.completionRate;
    const rewatch = metrics.rewatchRate;

    const points = [
        { time: "0s", value: 100, label: "Impresión", annotation: "" },
        { time: "1s", value: Math.min(100, metrics.thumbstopRate + 10), label: "Thumbstop", annotation: metrics.thumbstopRate < 25 ? "⚠ Débil" : "" },
        { time: "3s", value: metrics.views3sRate, label: "Hook", annotation: hook < 40 ? "⚠ Hook falso" : (hook >= 70 ? "✓ Fuerte" : "") },
        { time: "25%", value: Math.min(metrics.views3sRate, hold), label: "Hold", annotation: hold < 30 ? "⚠ Ritmo débil" : "" },
        { time: "50%", value: watchTime * 0.85, label: "Mid", annotation: "" },
        { time: "75%", value: watchTime * 0.65, label: "3/4", annotation: "" },
        { time: "90%", value: completion * 1.1, label: "Cierre", annotation: completion >= 45 ? "✓ Buen cierre" : "" },
        { time: "100%", value: completion, label: "Final", annotation: "" }
    ];

    if (rewatch >= 15) {
        points.push({ time: "↻", value: Math.min(100, completion + rewatch * 2), label: "Replay", annotation: "🔥 Momento poderoso" });
    }

    let curveType;
    if (hook < 40 && watchTime > 60) curveType = "Hook falso — La audiencia abandona al inicio pero el contenido es bueno.";
    else if (hold < 30 && hook > 60) curveType = "Caída progresiva — Hook fuerte pero ritmo narrativo débil.";
    else if (watchTime > 65 && completion > 40) curveType = "Story sólido — El contenido mantiene interés hasta el cierre.";
    else if (rewatch >= 15) curveType = "Pico de Replay — Momento emocional o valor alto que genera repetición.";
    else curveType = "Curva estándar — Sin anomalías destacadas.";

    subtitle.innerHTML = curveType;

    const width = container.clientWidth || 500;
    const height = 220;
    const padding = { top: 25, right: 20, bottom: 35, left: 45 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    const { pathD, areaD, pathPts } = buildSmoothPath(points, padding, chartW, chartH, 100);

    var gridLines = "";
    for (var g = 0; g <= 4; g++) {
        var gy = padding.top + (chartH / 4) * g;
        var gval = (100 - (100 / 4) * g).toFixed(0);
        gridLines += '<line x1="' + padding.left + '" y1="' + gy + '" x2="' + (width - padding.right) + '" y2="' + gy + '" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>';
        gridLines += '<text x="' + (padding.left - 8) + '" y="' + (gy + 3) + '" text-anchor="end" fill="rgba(255,255,255,0.3)" font-family="var(--font-mono)" font-size="9">' + gval + '%</text>';
    }

    let svgContent = `
        <defs>
            <linearGradient id="storyGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#f472b6" stop-opacity="0.35"/>
                <stop offset="100%" stop-color="#ec4899" stop-opacity="0.0"/>
            </linearGradient>
            <linearGradient id="storyStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#f472b6"/>
                <stop offset="100%" stop-color="#ec4899"/>
            </linearGradient>
        </defs>
        ${gridLines}
        <path d="${areaD}" fill="url(#storyGradient)"/>
        <path d="${pathD}" fill="none" stroke="url(#storyStroke)" stroke-width="2.0" stroke-linecap="round" class="chart-svg-path cinematic-glow"/>
    `;

    const ptLabels = points.map(p => ({ label: p.time, value: p.value.toFixed(0) + "%", subtext: p.annotation || p.label }));
    pathPts.forEach((p, i) => {
        svgContent += `
            <circle cx="${p.x}" cy="${p.y}" r="4" fill="#0f172a" stroke="#f472b6" stroke-width="2" class="chart-svg-point"/>
            <text x="${p.x}" y="${p.y - 14}" text-anchor="middle" fill="#f8fafc" font-family="var(--font-mono)" font-size="10" font-weight="400">${points[i].value.toFixed(0)}%</text>
            <text x="${p.x}" y="${height - 8}" text-anchor="middle" fill="rgba(255,255,255,0.4)" font-family="var(--font-mono)" font-size="9">${points[i].time}</text>
        `;
        if (points[i].annotation) {
            svgContent += '<text x="' + p.x + '" y="' + (p.y + 16) + '" text-anchor="middle" fill="#f472b6" font-family="var(--font-mono)" font-size="9" font-weight="600">' + points[i].annotation + '</text>';
        }
    });

    svgContent += `
        <line x1="${padding.left}" y1="${padding.top + chartH}" x2="${width - padding.right}" y2="${padding.top + chartH}" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
        <line x1="${padding.left}" y1="${padding.top}" x2="${padding.left}" y2="${padding.top + chartH}" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
    `;

    const svg = createSVGElement(container, width, height, svgContent);
    animateSVGPath(svg, "path.chart-svg-path", 1200);

    const tooltip = createChartTooltip(container);
    wirePointTooltips(svg, ptLabels, container, tooltip);
}

function renderPerceptualRadar(metrics, analysis) {
    const container = document.getElementById("perceptualRadarChart");
    if (!container) return;
    container.innerHTML = "";

    const dimensions = [
        { name: "Atención", score: Math.min(100, (metrics.hookRate / 70) * 100) },
        { name: "Emoción", score: Math.min(100, ((metrics.shares / 3 + metrics.engagementRate / 12) / 2) * 100) },
        { name: "Valor", score: Math.min(100, (metrics.saves / 5) * 100) },
        { name: "Viralidad", score: Math.min(100, ((metrics.shares / 3 + metrics.rewatchRate / 20) / 2) * 100) },
        { name: "Intención", score: Math.min(100, (metrics.ctr / 4) * 100) },
        { name: "Conversión", score: Math.min(100, (metrics.conversionRate / 10) * 100) },
        { name: "Escalabilidad", score: Math.min(100, (metrics.roas / 4) * 100) }
    ];

    const width = container.clientWidth || 400;
    const height = 280;
    const cx = width / 2;
    const cy = height / 2;
    const maxR = Math.min(cx, cy) - 40;
    const n = dimensions.length;
    const angleStep = (2 * Math.PI) / n;

    let svgContent = "";

    for (let ring = 1; ring <= 4; ring++) {
        const r = (maxR / 4) * ring;
        let ringD = "";
        for (let i = 0; i <= n; i++) {
            const angle = angleStep * i - Math.PI / 2;
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);
            ringD += (i === 0 ? "M" : "L") + ` ${x} ${y} `;
        }
        const ringOpacity = 1 - (ring - 1) * 0.15;
        svgContent += `<path d="${ringD}" fill="none" stroke="rgba(99, 102, 241, ${0.04 * ring})" stroke-width="1" opacity="0" style="animation: fadeInUp 0.3s ease-out ${ring * 0.1}s forwards;"/>`;
    }

    for (let i = 0; i < n; i++) {
        const angle = angleStep * i - Math.PI / 2;
        const x = cx + maxR * Math.cos(angle);
        const y = cy + maxR * Math.sin(angle);
        svgContent += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(255,255,255,0.06)" stroke-width="1" opacity="0" style="animation: fadeInUp 0.3s ease-out ${0.4 + i * 0.05}s forwards;"/>`;
        const labelR = maxR + 20;
        const lx = cx + labelR * Math.cos(angle);
        const ly = cy + labelR * Math.sin(angle);
        svgContent += `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle" fill="#9ca3af" font-family="Outfit" font-size="10" font-weight="600" opacity="0" style="animation: fadeInUp 0.3s ease-out ${0.5 + i * 0.05}s forwards;">${dimensions[i].name}</text>`;
    }

    let dataD = "";
    const dataPts = [];
    dimensions.forEach((d, i) => {
        const angle = angleStep * i - Math.PI / 2;
        const r = (d.score / 100) * maxR;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        dataD += (i === 0 ? "M" : "L") + ` ${x} ${y} `;
        dataPts.push({ x, y, name: d.name, score: d.score });
    });
    dataD += "Z";

    svgContent += `<path d="${dataD}" fill="rgba(252, 0, 234, 0.15)" stroke="#FC00EA" stroke-width="2" opacity="0" style="animation: fadeInUp 0.5s ease-out 0.6s forwards;"/>`;

    dataPts.forEach((pt, i) => {
        svgContent += `<circle cx="${pt.x}" cy="${pt.y}" r="4" fill="#FC00EA" stroke="#07090e" stroke-width="2" class="chart-svg-point" opacity="0" style="animation: fadeInUp 0.3s ease-out ${0.7 + i * 0.08}s forwards;"/>`;
    });

    const svg = createSVGElement(container, width, height, svgContent);

    const tooltip = createChartTooltip(container);
    const circles = svg.querySelectorAll("circle");
    circles.forEach(function(c, idx) {
        if (idx >= dataPts.length) return;
        var pt = dataPts[idx];
        c.classList.add("radar-hover-point");
        c.addEventListener("mouseenter", function(e) {
            tooltip.show(pt.name, pt.score.toFixed(0) + "/100", "", e.clientX, e.clientY);
        });
        c.addEventListener("mousemove", function(e) {
            tooltip.show(pt.name, pt.score.toFixed(0) + "/100", "", e.clientX, e.clientY);
        });
        c.addEventListener("mouseleave", function() {
            tooltip.hide();
        });
    });

    const scores = dimensions.map(d => d.score);
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    let overallLabel, overallColor;
    if (avg >= 75) { overallLabel = "Creativo Excelente"; overallColor = "#32EAB4"; }
    else if (avg >= 50) { overallLabel = "Creativo Bueno"; overallColor = "#741DEF"; }
    else if (avg >= 30) { overallLabel = "Creativo Regular"; overallColor = "#EFCA2F"; }
    else { overallLabel = "Creativo Débil"; overallColor = "#EA4844"; }

    const label = document.createElement("div");
    label.className = "chart-entrance";
    label.style.cssText = `margin-top: 8px; text-align: center; font-size: 12px; font-weight: 700; color: ${overallColor};`;
    label.textContent = `${overallLabel} — Puntuación: ${avg.toFixed(0)}/100`;
    container.appendChild(label);
}

function renderCreativeScore(analysis) {
    const container = document.getElementById("creativeScoreChart");
    if (!container) return;
    container.innerHTML = "";
    var cs = analysis.creativeScore;
    if (!cs) return;

    var score = cs.score;
    var color1, color2;
    if (score >= 80) { color1 = "#a78bfa"; color2 = "#7c3aed"; }
    else if (score >= 60) { color1 = "#f472b6"; color2 = "#ec4899"; }
    else if (score >= 40) { color1 = "#fb923c"; color2 = "#f97316"; }
    else { color1 = "#f87171"; color2 = "#ef4444"; }

    var size = 140;
    var r = 56;
    var sw = 14;
    var cx = size / 2, cy = size / 2;
    var circ = 2 * Math.PI * r;
    var offset = circ - (score / 100) * circ;

    var dotAngle = -90 + (score / 100) * 360;
    var dotRad = (dotAngle * Math.PI) / 180;
    var dotX = cx + r * Math.cos(dotRad);
    var dotY = cy + r * Math.sin(dotRad);

    var html = '<div class="chart-entrance" style="display:flex;flex-direction:column;align-items:center;gap:8px;">';
    html += '<div style="position:relative;width:' + size + 'px;height:' + size + 'px;">';
    html += '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '">';
    html += '<defs>';
    html += '<linearGradient id="csGrad" x1="0%" y1="0%" x2="100%" y2="100%">';
    html += '<stop offset="0%" stop-color="' + color1 + '"/>';
    html += '<stop offset="100%" stop-color="' + color2 + '"/>';
    html += '</linearGradient>';
    html += '<filter id="csGlow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    html += '</defs>';
    html += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 4) + '" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1" stroke-dasharray="3 3"/>';
    html += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="' + sw + '"/>';
    html += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="url(#csGrad)" stroke-width="' + sw + '" stroke-dasharray="' + circ + '" stroke-dashoffset="' + offset + '" style="transform:rotate(-90deg);transform-origin:' + cx + 'px ' + cy + 'px;transition:stroke-dashoffset 1s cubic-bezier(0.34,1.56,0.64,1) 0.1s;" filter="url(#csGlow)"/>';
    html += '<circle cx="' + dotX + '" cy="' + dotY + '" r="4" fill="' + color1 + '" stroke="#fff" stroke-width="1.5" filter="url(#csGlow)"/>';
    html += '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" fill="#fff" font-family="var(--font-mono)" font-size="28" font-weight="700">' + score + '</text>';
    html += '<text x="' + cx + '" y="' + (cy + 20) + '" text-anchor="middle" fill="rgba(255,255,255,0.5)" font-family="var(--font-mono)" font-size="10">/100</text>';
    html += '</svg>';
    html += '</div>';
    html += '<div style="font-family:var(--font-title);font-size:13px;font-weight:600;color:var(--text-primary);">' + cs.label + '</div>';
    html += '<div style="text-align:center;font-size:10px;color:var(--text-secondary);line-height:1.4;">' + cs.description + '</div>';

    if (cs.contribuciones && cs.contribuciones.length > 0) {
        html += '<div style="width:100%;display:flex;flex-direction:column;gap:2px;margin-top:4px;">';
        html += '<div style="font-size:9px;font-weight:600;color:var(--text-secondary);text-transform:uppercase;margin-bottom:4px;">Contribución por métrica</div>';
        cs.contribuciones.forEach(function(c) {
            var cname = { roas: "ROAS", ctr: "CTR", conversionRate: "Conversión", cpa: "CPA", watchTime: "Watch Time", hookRate: "Hook Rate", completionRate: "Completion", engagementRate: "Engagement", shares: "Shares", saves: "Saves", rewatchRate: "Rewatch", thumbstopRate: "Thumbstop", holdRate: "Hold Rate", views3sRate: "3s Views" }[c.metric] || c.metric;
            var bw = Math.min(100, c.contribution * 5);
            html += '<div style="display:flex;align-items:center;gap:6px;">';
            html += '<span style="flex:0 0 72px;font-size:9px;color:var(--text-secondary);">' + cname + '</span>';
            html += '<div style="flex:1;height:6px;background:rgba(255,255,255,0.1);border-radius:3px;overflow:hidden;"><div style="height:100%;width:' + bw + '%;background:linear-gradient(90deg,' + color1 + ',' + color2 + ');border-radius:3px;"></div></div>';
            html += '<span style="flex:0 0 24px;text-align:right;font-size:9px;color:var(--text-secondary);">' + c.contribution + '</span>';
            html += '</div>';
        });
        html += '</div>';
    }

    html += '<div style="font-size:9px;color:var(--text-secondary);margin-top:2px;">Confianza: <strong style="color:var(--text-primary);">' + (analysis.confidence ? analysis.confidence.label : "—") + '</strong></div>';
    html += '</div>';
    container.innerHTML = html;
}

function renderPriorities(analysis) {
    const container = document.getElementById("prioritiesChart");
    if (!container) return;
    container.innerHTML = "";
    var priorities = analysis.priorities;
    if (!priorities || priorities.length === 0) return;

    var colors = { critical: "#EA4844", bad: "#EFCA2F", good: "#32EAB4" };
    var fragment = document.createDocumentFragment();
    priorities.forEach(function(p, idx) {
        var pct = p.impact;
        var barColor = colors[p.status] || "#741DEF";
        var el = document.createElement("div");
        el.className = "chart-entrance";
        el.style.cssText = "display:flex;align-items:center;gap:8px;margin-bottom:6px;";
        el.innerHTML = '<span style="flex:0 0 16px;font-size:10px;color:var(--text-secondary);font-weight:700;">' + (idx + 1) + '</span>'
            + '<div style="flex:1;">'
            + '<div style="display:flex;justify-content:space-between;margin-bottom:2px;">'
            + '<span style="font-size:10px;color:var(--text-primary);font-weight:600;">' + p.issue + '</span>'
            + '<span style="font-size:9px;color:' + barColor + ';font-family:DM Mono,monospace;">' + p.impact + '</span>'
            + '</div>'
            + '<div style="height:8px;background:rgba(255,255,255,0.04);border-radius:4px;overflow:hidden;">'
            + '<div style="height:100%;width:0%;background:' + barColor + ';border-radius:4px;transition:width 0.6s cubic-bezier(0.34,1.56,0.64,1) ' + (0.1 + idx * 0.08) + 's;" data-width="' + pct + '"></div>'
            + '</div>'
            + '</div>';
        fragment.appendChild(el);
    });
    container.appendChild(fragment);

    setTimeout(function() {
        container.querySelectorAll("[data-width]").forEach(function(fill) {
            fill.style.width = fill.getAttribute("data-width") + "%";
        });
    }, 150);
}

function renderFunnelAida(analysis) {
    const container = document.getElementById("funnelAidaChart");
    if (!container) return;
    container.innerHTML = "";
    var funnel = analysis.funnelStage;
    if (!funnel) return;

    var stagesOrder = ["Awareness", "Interest", "Desire", "Action"];
    var stageIcons = { Awareness: "👁️", Interest: "💡", Desire: "❤️", Action: "💰" };
    var stageColors = { Awareness: "#32EAB4", Interest: "#EFCA2F", Desire: "#741DEF", Action: "#EA4844" };

    var html = '<div class="chart-entrance" style="display:flex;flex-direction:column;gap:8px;">';
    html += '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;">';
    stagesOrder.forEach(function(sname) {
        var s = funnel.stages.find(function(x) { return x.stage === sname; });
        if (!s) return;
        var active = s.active;
        var color = active ? stageColors[sname] : "#4b5563";
        var bg = active ? color + "20" : "rgba(255,255,255,0.03)";
        var border = active ? color + "40" : "rgba(255,255,255,0.06)";
        html += '<div style="flex:1;min-width:80px;padding:10px 8px;background:' + bg + ';border:1px solid ' + border + ';border-radius:8px;text-align:center;opacity:' + (active ? "1" : "0.45") + ';">';
        html += '<div style="font-size:18px;margin-bottom:2px;">' + (stageIcons[sname] || "") + '</div>';
        html += '<div style="font-size:10px;font-weight:700;color:' + (active ? color : "var(--text-secondary)") + ';">' + sname + '</div>';
        html += '<div style="font-size:9px;color:var(--text-secondary);margin-top:2px;">' + s.label + '</div>';
        html += '<div style="font-size:18px;font-weight:700;color:' + color + ';font-family:DM Mono,monospace;margin-top:2px;">' + s.value.toFixed(0) + '%</div>';
        if (!active) html += '<div style="font-size:9px;color:' + stageColors[sname] + ';margin-top:4px;font-weight:600;">❌ COLAPSO</div>';
        html += '</div>';
    });
    html += '</div>';
    html += '<div style="font-size:11px;color:var(--text-secondary);padding:8px 10px;background:rgba(255,255,255,0.03);border-radius:6px;margin-top:4px;line-height:1.4;">';
    html += '<strong style="color:var(--accent-primary);">Diagnóstico:</strong> ' + funnel.diagnosis;
    html += '</div>';
    html += '</div>';
    container.innerHTML = html;
}

function renderPsychMatrix(analysis) {
    const container = document.getElementById("psychMatrixChart");
    if (!container) return;
    container.innerHTML = "";
    var psych = analysis.psychMatrix;
    if (!psych || !psych.dimensions) return;

    var icons = { Curiosidad: "🔍", Confianza: "🛡️", Deseo: "🔥", "Viralidad Emocional": "📣" };
    var dimColors = { Curiosidad: "#32EAB4", Confianza: "#741DEF", Deseo: "#EA4844", "Viralidad Emocional": "#FC00EA" };

    var html = '<div class="chart-entrance" style="display:flex;flex-direction:column;gap:8px;">';
    html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">';
    psych.dimensions.forEach(function(d) {
        var color = dimColors[d.name] || "#6366f1";
        var bg = color + "15";
        var border = color + "25";
        html += '<div style="padding:10px;background:' + bg + ';border:1px solid ' + border + ';border-radius:8px;text-align:center;">';
        html += '<div style="font-size:20px;margin-bottom:2px;">' + (icons[d.name] || "🧠") + '</div>';
        html += '<div style="font-size:10px;font-weight:700;color:' + color + ';">' + d.name + '</div>';
        html += '<div style="font-size:22px;font-weight:700;color:' + color + ';font-family:DM Mono,monospace;margin:4px 0;">' + d.value + '<span style="font-size:12px;">/100</span></div>';
        html += '<div style="height:6px;background:rgba(255,255,255,0.06);border-radius:3px;overflow:hidden;margin-bottom:4px;">';
        html += '<div style="height:100%;width:' + d.value + '%;background:' + color + ';border-radius:3px;transition:width 0.8s ease-out;"></div>';
        html += '</div>';
        html += '<div style="font-size:9px;color:' + (d.level.color !== "--color-critical" ? "var(--text-secondary)" : "#f87171") + ';">' + d.level.label + '</div>';
        html += '</div>';
    });
    html += '</div>';
    html += '<div style="font-size:10px;color:var(--text-secondary);padding:8px 10px;background:rgba(255,255,255,0.03);border-radius:6px;line-height:1.4;">' + psych.diagnosis + '</div>';
    html += '</div>';
    container.innerHTML = html;
}

function renderScalability(analysis) {
    const container = document.getElementById("scalabilityChart");
    if (!container) return;
    container.innerHTML = "";
    var sc = analysis.scalability;
    if (!sc) return;

    var score = sc.score;
    var color1, color2;
    if (score >= 80) { color1 = "#34d399"; color2 = "#10b981"; }
    else if (score >= 60) { color1 = "#60a5fa"; color2 = "#3b82f6"; }
    else if (score >= 40) { color1 = "#fbbf24"; color2 = "#f59e0b"; }
    else { color1 = "#f87171"; color2 = "#ef4444"; }

    var size = 120;
    var r = 48;
    var sw = 12;
    var cx = size / 2, cy = size / 2;
    var circ = 2 * Math.PI * r;
    var offset = circ - (score / 100) * circ;

    var dotAngle = -90 + (score / 100) * 360;
    var dotRad = (dotAngle * Math.PI) / 180;
    var dotX = cx + r * Math.cos(dotRad);
    var dotY = cy + r * Math.sin(dotRad);

    var html = '<div class="chart-entrance" style="display:flex;flex-direction:column;gap:10px;">';
    html += '<div style="display:flex;align-items:center;gap:16px;">';
    html += '<div style="position:relative;width:' + size + 'px;height:' + size + 'px;flex-shrink:0;">';
    html += '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '">';
    html += '<defs>';
    html += '<linearGradient id="scGrad" x1="0%" y1="0%" x2="100%" y2="100%">';
    html += '<stop offset="0%" stop-color="' + color1 + '"/>';
    html += '<stop offset="100%" stop-color="' + color2 + '"/>';
    html += '</linearGradient>';
    html += '<filter id="scGlow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    html += '</defs>';
    html += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 3) + '" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1" stroke-dasharray="3 3"/>';
    html += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="' + sw + '"/>';
    html += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="url(#scGrad)" stroke-width="' + sw + '" stroke-dasharray="' + circ + '" stroke-dashoffset="' + offset + '" style="transform:rotate(-90deg);transform-origin:' + cx + 'px ' + cy + 'px;transition:stroke-dashoffset 1s cubic-bezier(0.34,1.56,0.64,1) 0.1s;" filter="url(#scGlow)"/>';
    html += '<circle cx="' + dotX + '" cy="' + dotY + '" r="3.5" fill="' + color1 + '" stroke="#fff" stroke-width="1.5" filter="url(#scGlow)"/>';
    html += '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" fill="#fff" font-family="var(--font-mono)" font-size="22" font-weight="700">' + score + '</text>';
    html += '<text x="' + cx + '" y="' + (cy + 17) + '" text-anchor="middle" fill="rgba(255,255,255,0.5)" font-family="var(--font-mono)" font-size="9">/100</text>';
    html += '</svg>';
    html += '</div>';
    html += '<div style="flex:1;min-width:0;">';
    html += '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">';
    html += '<span style="font-family:var(--font-title);font-size:14px;font-weight:700;color:var(--text-primary);">' + sc.label + '</span>';
    html += '<span style="font-size:9px;color:var(--text-secondary);background:rgba(255,255,255,0.08);padding:2px 8px;border-radius:10px;">' + sc.signals + '/' + sc.total + ' señales</span>';
    html += '</div>';
    if (sc.details && sc.details.length > 0) {
        html += '<div style="display:flex;gap:4px;flex-wrap:wrap;">';
        sc.details.forEach(function(sig) {
            html += '<span style="font-size:9px;color:var(--text-secondary);background:rgba(255,255,255,0.05);padding:1px 6px;border-radius:6px;">' + sig + '</span>';
        });
        html += '</div>';
    }
    html += '</div>';
    html += '</div>';
    html += '<div style="font-size:11px;color:var(--text-secondary);padding:8px 10px;background:rgba(255,255,255,0.03);border-left:3px solid ' + color1 + ';border-radius:4px;line-height:1.5;">' + sc.recommendation + '</div>';
    html += '</div>';
    container.innerHTML = html;
}

function renderFauxRoasAndHiddenWinner(analysis) {
    var panel = document.getElementById("fauxRoasPanel");
    var container = document.getElementById("fauxRoasChart");
    if (!panel || !container) return;
    container.innerHTML = "";

    var hasFake = analysis.fakeRoas && analysis.fakeRoas.detected;
    var hasHidden = analysis.hiddenWinner && analysis.hiddenWinner.detected;

    if (!hasFake && !hasHidden) { panel.style.display = "none"; return; }
    panel.style.display = "block";

    var html = '<div class="chart-entrance" style="display:flex;flex-direction:column;gap:8px;">';
    if (hasFake) {
        html += '<div style="padding:10px 12px;background:rgba(248,113,113,0.1);border:1px solid rgba(248,113,113,0.25);border-radius:8px;">';
        html += '<div style="font-size:12px;font-weight:700;color:#EA4844;margin-bottom:4px;">⚠️ FALSO ROAS DETECTADO</div>';
        html += '<div style="font-size:10px;color:var(--text-secondary);line-height:1.4;">' + analysis.fakeRoas.detail + '</div>';
        html += '</div>';
    }
    if (hasHidden) {
        html += '<div style="padding:10px 12px;background:rgba(50,234,180,0.1);border:1px solid rgba(50,234,180,0.25);border-radius:8px;">';
        html += '<div style="font-size:12px;font-weight:700;color:#32EAB4;margin-bottom:4px;">💎 GANADOR OCULTO DETECTADO</div>';
        html += '<div style="font-size:10px;color:var(--text-secondary);line-height:1.4;">' + analysis.hiddenWinner.detail + '</div>';
        html += '<div style="font-size:10px;color:#32EAB4;font-weight:600;margin-top:4px;">→ ' + analysis.hiddenWinner.action + '</div>';
        html += '</div>';
    }
    html += '</div>';
    container.innerHTML = html;
}

// ==========================================================================
// QUALITATIVE RESULTS
// ==========================================================================

function renderQualitativeResults(analysis) {
    renderBottleneck(analysis.intelligentViz.bottleneck);
    animateBottleneck(document.getElementById("bottleneckContainer"));
    renderReadings(analysis.intelligentViz.readings);
    animateReadings(document.getElementById("readingsContainer"));
    renderPatterns(analysis.intelligentViz.patterns);
    animatePatterns(document.getElementById("patternsContainer"));
    renderPerceptualIntelligencePanel(analysis.intelligentViz.perceptualIntelligence);
    animatePerceptualIntelligence(document.getElementById("perceptualContainer"));
    renderAttentionAnalysisPanel(analysis.intelligentViz.attentionAnalysis);
    animateAttentionAnalysis(document.getElementById("attentionAnalysisContainer"));
    renderHypotheses(analysis.hypotheses);
    animateHypotheses(document.getElementById("hypothesesList"));
    renderRecommendations(analysis.recommendations);
    animateRecommendations(document.getElementById("recommendationsList"));

    const contCard = document.getElementById("contradictionsCard");
    const contList = document.getElementById("contradictionsList");
    contList.innerHTML = "";

    if (analysis.contradictions.length > 0) {
        contCard.style.display = "block";
        const fragment = document.createDocumentFragment();
        analysis.contradictions.forEach(c => {
            const box = document.createElement("div");
            box.className = "hypothesis-box hyp-critical";
            box.innerHTML = `
                <div class="hypothesis-box-header">
                    <span class="hypothesis-title">⚡ ${c.title}</span>
                    <span class="hypothesis-confidence confidence-low" style="background: rgba(239, 68, 68, 0.1); color: var(--color-critical); border: 1px solid var(--border-critical);">${c.confidence}</span>
                </div>
                <p class="hypothesis-text">${c.text}</p>
                <div class="hypothesis-evidence"><strong>Evidencia:</strong> ${c.evidence}</div>
            `;
            fragment.appendChild(box);
        });
        contList.appendChild(fragment);
        animateContradictions(contList);
    } else {
        contCard.style.display = "none";
    }
}

function renderBottleneck(bottleneck) {
    const container = document.getElementById("bottleneckContainer");
    container.innerHTML = "";
    if (!bottleneck || !bottleneck.bottleneck) return;

    const bottleneckStage = bottleneck.bottleneck;

    const el = document.createElement("div");
    el.className = "bottleneck-container";
    el.innerHTML = `
        <div class="bottleneck-title chart-entrance">⚠️ ${bottleneckStage.name}</div>
        <div class="bottleneck-diagnosis chart-entrance">${bottleneck.diagnosis}</div>
        <div class="bottleneck-stages"></div>
    `;
    container.appendChild(el);

    const tooltip = createChartTooltip(container);
    const stagesContainer = el.querySelector(".bottleneck-stages");
    bottleneck.allStages.forEach((stage, sIdx) => {
        const fillPercent = (stage.weight / 4) * 100;
        let fillClass = "fill-critical";
        if (stage.weight >= 3.5) fillClass = "fill-excellent";
        else if (stage.weight >= 2.5) fillClass = "fill-good";
        else if (stage.weight >= 1.5) fillClass = "fill-bad";

        const bar = document.createElement("div");
        bar.className = "bottleneck-stage-bar chart-entrance";
        bar.style.setProperty("--stagger", sIdx + 1);

        const fill = document.createElement("div");
        fill.className = "bottleneck-stage-fill " + fillClass;
        fill.style.width = "0%";
        fill.style.transition = "width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) " + (0.2 + sIdx * 0.08) + "s";

        bar.appendChild(fill);
        bar.addEventListener("mouseenter", function(e) {
            var pct = (stage.weight * 25).toFixed(0);
            var lbl = stage.weight >= 3.5 ? "Excelente" : stage.weight >= 2.5 ? "Bueno" : stage.weight >= 1.5 ? "Regular" : "Crítico";
            tooltip.show(stage.name, pct + "% de eficiencia", lbl, e.clientX, e.clientY);
        });
        bar.addEventListener("mousemove", function(e) {
            var pct = (stage.weight * 25).toFixed(0);
            var lbl = stage.weight >= 3.5 ? "Excelente" : stage.weight >= 2.5 ? "Bueno" : stage.weight >= 1.5 ? "Regular" : "Crítico";
            tooltip.show(stage.name, pct + "% de eficiencia", lbl, e.clientX, e.clientY);
        });
        bar.addEventListener("mouseleave", function() { tooltip.hide(); });

        stagesContainer.appendChild(bar);

        requestAnimationFrame(function() {
            fill.style.width = fillPercent + "%";
        });
    });
}

function renderReadings(readings) {
    const container = document.getElementById("readingsContainer");
    container.innerHTML = "";
    if (!readings || readings.length === 0) {
        document.getElementById("readingsPanel").style.display = "none";
        return;
    }

    const fragment = document.createDocumentFragment();
    readings.forEach(reading => {
        const el = document.createElement("div");
        el.className = "reading-item";
        let displayValue;
        if (reading.metric === "ROAS") displayValue = `${reading.value}x`;
        else if (["CPM", "CPC", "CPA"].includes(reading.metric)) displayValue = `${reading.value} BS`;
        else displayValue = `${(reading.value * 100).toFixed(1)}%`;

        el.innerHTML = `<span class="reading-metric">${reading.metric}: <span class="data-val">${displayValue}</span></span><span class="reading-perceptual">${reading.perceptual}</span>`;
        fragment.appendChild(el);
    });
    container.appendChild(fragment);
}

function renderPatterns(patterns) {
    const container = document.getElementById("patternsContainer");
    const panel = document.getElementById("patternsPanel");
    container.innerHTML = "";

    if (!patterns || patterns.length === 0) {
        panel.style.display = "none";
        return;
    }

    panel.style.display = "block";
    const fragment = document.createDocumentFragment();
    patterns.forEach(pattern => {
        const el = document.createElement("div");
        el.className = `pattern-item severity-${pattern.severity}`;
        el.innerHTML = `
            <div class="pattern-name">${pattern.name}</div>
            <div class="pattern-description">${pattern.description}</div>
            <div class="pattern-action">→ ${getActionForPattern(pattern.name)}</div>
        `;
        fragment.appendChild(el);
    });
    container.appendChild(fragment);
}

function renderPerceptualIntelligencePanel(insights) {
    const container = document.getElementById("perceptualContainer");
    const panel = document.getElementById("perceptualPanel");
    container.innerHTML = "";

    if (!insights || insights.length === 0) {
        panel.style.display = "none";
        return;
    }

    panel.style.display = "block";
    const fragment = document.createDocumentFragment();
    insights.forEach(insight => {
        const el = document.createElement("div");
        el.className = "perceptual-insight";
        el.innerHTML = `
            <div class="perceptual-insight-pattern">${insight.pattern}</div>
            <div class="perceptual-insight-interpretation">${insight.interpretation}</div>
            <div class="perceptual-insight-action">→ ${insight.action}</div>
        `;
        fragment.appendChild(el);
    });
    container.appendChild(fragment);
}

function renderAttentionAnalysisPanel(analysis) {
    var panel = document.getElementById("attentionPanel");
    var container = document.getElementById("attentionAnalysisContainer");
    if (!panel || !container) return;

    if (!analysis || !analysis.sections) {
        panel.style.display = "none";
        return;
    }

    panel.style.display = "block";
    var sections = analysis.sections;
    var hasContent = sections.observation || sections.interpretation || sections.hypothesis || sections.businessImpact || sections.recommendation || sections.experiment;

    if (!hasContent) {
        container.innerHTML = '<p style="font-size:12px;color:var(--text-secondary);text-align:center;padding:16px;">Datos insuficientes para generar análisis perceptual de retención.</p>';
        return;
    }

    container.innerHTML =
        '<div style="margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap;">' +
            '<span class="badge" style="background:rgba(252,0,234,0.15);color:#FC00EA;padding:4px 10px;border-radius:6px;font-size:11px;">Watch Time: ' + analysis.watchLevel + '</span>' +
            '<span class="badge" style="background:rgba(50,234,180,0.15);color:#32EAB4;padding:4px 10px;border-radius:6px;font-size:11px;">Completion: ' + analysis.completionLevel + '</span>' +
            '<span class="badge" style="background:rgba(116,29,239,0.15);color:#741DEF;padding:4px 10px;border-radius:6px;font-size:11px;">Rewatch: ' + analysis.rewatchLevel + '</span>' +
        '</div>' +
        '<div class="attention-section"><span class="attention-label">📊 Observación</span><p class="attention-text">' + sections.observation + '</p></div>' +
        '<div class="attention-section"><span class="attention-label">👁️ Interpretación</span><p class="attention-text">' + sections.interpretation + '</p></div>' +
        '<div class="attention-section"><span class="attention-label">🧠 Hipótesis</span><p class="attention-text">' + sections.hypothesis + '</p></div>' +
        '<div class="attention-section"><span class="attention-label">💰 Impacto Potencial</span><p class="attention-text">' + sections.businessImpact + '</p></div>' +
        '<div class="attention-section"><span class="attention-label">🔧 Recomendación</span><p class="attention-text">' + sections.recommendation + '</p></div>' +
        '<div class="attention-section"><span class="attention-label">🧪 Experimento Sugerido</span><p class="attention-text">' + sections.experiment + '</p></div>';
}

function renderHypotheses(hypotheses) {
    const container = document.getElementById("hypothesesList");
    if (!container) return;
    container.innerHTML = "";

    if (!hypotheses || hypotheses.length === 0) {
        container.innerHTML = '<p style="font-size:12px; color:var(--text-secondary); text-align:center; padding:16px;">No se generaron hipótesis para esta campaña.</p>';
        return;
    }

    const fragment = document.createDocumentFragment();
    hypotheses.forEach(h => {
        const box = document.createElement("div");
        box.className = "hypothesis-box hyp-good";
        box.innerHTML = `
            <div class="hypothesis-box-header">
                <span class="hypothesis-title">[${h.category}] ${h.headline}</span>
                <span class="hypothesis-confidence confidence-medium">${h.category}</span>
            </div>
            <p class="hypothesis-premise">Premisa: La métrica revela una condición específica de comportamiento</p>
            <p class="hypothesis-conclusion">${h.details}</p>
        `;
        fragment.appendChild(box);
    });
    container.appendChild(fragment);
}

function renderRecommendations(recommendations) {
    const container = document.getElementById("recommendationsList");
    if (!container) return;
    container.innerHTML = "";

    if (!recommendations || recommendations.length === 0) {
        container.innerHTML = '<p style="font-size:12px; color:var(--text-secondary); text-align:center; padding:16px;">No se generaron recomendaciones para esta campaña.</p>';
        return;
    }

    const fragment = document.createDocumentFragment();
    recommendations.forEach(r => {
        const item = document.createElement("div");
        item.className = "recommendation-item";
        item.innerHTML = `
            <span class="recommendation-icon">🛠️</span>
            <div class="recommendation-content">
                <div class="recommendation-headline">[${r.category}] ${r.headline}</div>
                <div class="recommendation-details">${r.details}</div>
            </div>
        `;
        fragment.appendChild(item);
    });
    container.appendChild(fragment);
}
