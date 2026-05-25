import { BENCHMARKS } from "../engine/benchmarks.js";
import { animateTabSwitch } from "./animations.js";

export const INPUT_CONFIG = {
    hookRate:        { min: 0, max: 100, step: 0.1, default: 68 },
    thumbstopRate:   { min: 0, max: 100, step: 0.1, default: 32 },
    views3sRate:     { min: 0, max: 100, step: 0.1, default: 58 },
    holdRate:        { min: 0, max: 100, step: 0.1, default: 50 },
    watchTime:       { min: 0, max: 100, step: 0.1, default: 42 },
    completionRate:  { min: 0, max: 100, step: 0.1, default: 18 },
    rewatchRate:     { min: 0, max: 100, step: 0.1, default: 12 },
    ctr:             { min: 0, max: 100, step: 0.01, default: 3.5 },
    saves:           { min: 0, max: 100, step: 0.01, default: 1.2 },
    shares:          { min: 0, max: 100, step: 0.01, default: 0.8 },
    engagementRate:  { min: 0, max: 100, step: 0.1, default: 5.6 },
    cpm:             { min: 0, max: 9999, step: 0.5, default: 15.0 },
    cpc:             { min: 0, max: 9999, step: 0.01, default: 0.43 },
    cpa:             { min: 0, max: 9999, step: 0.5, default: 22.0 },
    roas:            { min: 0, max: 9999, step: 0.1, default: 1.8 },
    conversionRate:  { min: 0, max: 100, step: 0.01, default: 1.95 },
    gasto:           { min: 0, max: 999999, step: 10, default: 500 },
    clicks:          { min: 0, max: 999999, step: 50, default: 1200 },
    conversiones:    { min: 0, max: 999999, step: 1, default: 24 },
    ingresos:        { min: 0, max: 999999, step: 100, default: 900 },
    impresiones:     { min: 0, max: 9999999, step: 100, default: 50000 },
    likesCount:      { min: 0, max: 9999999, step: 1, default: 150 },
    commentsCount:   { min: 0, max: 9999999, step: 1, default: 50 },
    savesCount:      { min: 0, max: 9999999, step: 1, default: 500 },
    sharesCount:     { min: 0, max: 9999999, step: 1, default: 300 },
    viewsCount:      { min: 0, max: 9999999, step: 100, default: 15000 },
    views3s:         { min: 0, max: 9999999, step: 100, default: 8000 },
    plays:           { min: 0, max: 9999999, step: 100, default: 12000 },
    videoDurationSeconds: { min: 0, max: 9999, step: 0.1, default: 30 },
    avgWatchSeconds: { min: 0, max: 9999, step: 0.1, default: 24.6 },
    totalViews:      { min: 0, max: 99999999, step: 1, default: 10000 },
    completedViews:  { min: 0, max: 99999999, step: 1, default: 1800 },
    totalWatchTimeSeconds: { min: 0, max: 999999999, step: 1, default: 0 }
};

export const DEFAULT_CAMPAIGNS = [
    {
        campaignName: "Campaña Black Friday (Pérdidas)",
        companyName: "Innova Studio Client",
        executionDate: new Date().toISOString().split('T')[0],
        objective: "sales",
        metrics: {
            hookRate: 48, thumbstopRate: 22, views3sRate: 38, holdRate: 30,
            watchTime: 82, completionRate: 65, rewatchRate: 40,
            ctr: 1.8, saves: 0.9, shares: 2.1, engagementRate: 8.4,
            cpm: 18.0, cpc: 0.85, cpa: 22.0, roas: 1.8, conversionRate: 1.95,
            gasto: 500, clicks: 1200, conversiones: 24, ingresos: 900, impresiones: 50000,
            likesCount: 200, commentsCount: 60, savesCount: 450, sharesCount: 1050, viewsCount: 20000,
            videoDurationSeconds: 30, avgWatchSeconds: 24.6, totalViews: 10000, completedViews: 6500, totalWatchTimeSeconds: 420000,
            views3s: 24000, plays: 35000
        }
    },
    {
        campaignName: "Video Viral Educativo (Branding)",
        companyName: "Innova Studio",
        executionDate: new Date().toISOString().split('T')[0],
        objective: "branding",
        metrics: {
            hookRate: 78, thumbstopRate: 38, views3sRate: 70, holdRate: 58,
            watchTime: 72, completionRate: 48, rewatchRate: 22,
            ctr: 1.2, saves: 5.5, shares: 4.2, engagementRate: 14.5,
            cpm: 8.5, cpc: 0.70, cpa: 35.0, roas: 0.5, conversionRate: 2.0,
            gasto: 500, clicks: 714, conversiones: 14, ingresos: 250, impresiones: 58823,
            likesCount: 800, commentsCount: 200, savesCount: 3235, sharesCount: 2471, viewsCount: 25000,
            videoDurationSeconds: 45, avgWatchSeconds: 32.4, totalViews: 25000, completedViews: 12000, totalWatchTimeSeconds: 1372500,
            views3s: 42000, plays: 52000
        }
    },
    {
        campaignName: "Campaña Ganadora Perfecta",
        companyName: "Innova Studio Winner",
        executionDate: new Date().toISOString().split('T')[0],
        objective: "sales",
        metrics: {
            hookRate: 72, thumbstopRate: 36, views3sRate: 66, holdRate: 61,
            watchTime: 71, completionRate: 46, rewatchRate: 18,
            ctr: 4.2, saves: 4.5, shares: 2.8, engagementRate: 12.8,
            cpm: 9.0, cpc: 0.21, cpa: 8.5, roas: 4.5, conversionRate: 8.2,
            gasto: 500, clicks: 1200, conversiones: 24, ingresos: 900, impresiones: 55556,
            likesCount: 1800, commentsCount: 400, savesCount: 2500, sharesCount: 1556, viewsCount: 35000,
            videoDurationSeconds: 25, avgWatchSeconds: 17.75, totalViews: 35000, completedViews: 16100, totalWatchTimeSeconds: 1032500,
            views3s: 40000, plays: 45000
        }
    }
];

export function formatNum(num, decimals) {
    if (num === undefined || num === null || isNaN(num)) return "0";
    return Number(num.toFixed(decimals)).toLocaleString('es-BO', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });
}

export function parseFormattedNum(str) {
    if (!str || str.trim() === "") return 0;
    if (str.includes(',')) {
        str = str.replace(/\./g, '').replace(',', '.');
    } else if ((str.match(/\./g) || []).length > 1) {
        str = str.replace(/\./g, '');
    } else if (/\.\d{3}$/.test(str)) {
        str = str.replace(/\./g, '');
    }
    return parseFloat(str) || 0;
}

export function escapeHtml(str) {
    var div = document.createElement("div");
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}

export function recalcBusinessMetrics() {
    var gasto = parseFormattedNum(document.getElementById("input_gasto").value);
    var clicks = parseFormattedNum(document.getElementById("input_clicks").value);
    var conversiones = parseFormattedNum(document.getElementById("input_conversiones").value);
    var ingresos = parseFormattedNum(document.getElementById("input_ingresos").value);
    var impresiones = parseFormattedNum(document.getElementById("input_impresiones").value);
    var cpc = clicks > 0 ? gasto / clicks : 0;
    var cpa = conversiones > 0 ? gasto / conversiones : 0;
    var roas = gasto > 0 ? ingresos / gasto : 0;
    var convRate = clicks > 0 ? (conversiones / clicks) * 100 : 0;
    var cpm = impresiones > 0 ? (gasto / impresiones) * 1000 : 0;
    document.getElementById("input_cpc").value = formatNum(cpc, 2);
    document.getElementById("input_cpa").value = formatNum(cpa, 1);
    document.getElementById("input_roas").value = formatNum(roas, 2);
    document.getElementById("input_conversionRate").value = formatNum(convRate, 2);
    document.getElementById("input_cpm").value = formatNum(cpm, 1);
}

export function recalcEngagementMetrics() {
    var clicks = parseFormattedNum(document.getElementById("input_clicks").value);
    var impresiones = parseFormattedNum(document.getElementById("input_impresiones").value);
    var likes = parseFormattedNum(document.getElementById("input_likesCount").value);
    var comments = parseFormattedNum(document.getElementById("input_commentsCount").value);
    var savesCount = parseFormattedNum(document.getElementById("input_savesCount").value);
    var sharesCount = parseFormattedNum(document.getElementById("input_sharesCount").value);
    var views = parseFormattedNum(document.getElementById("input_viewsCount").value);

    var ctr = impresiones > 0 ? (clicks / impresiones) * 100 : 0;
    var savesRate = impresiones > 0 ? (savesCount / impresiones) * 100 : 0;
    var sharesRate = impresiones > 0 ? (sharesCount / impresiones) * 100 : 0;
    var totalEng = likes + comments + savesCount + sharesCount;
    var engagementRate = views > 0 ? (totalEng / views) * 100 : 0;

    document.getElementById("input_ctr").value = formatNum(ctr, 2);
    document.getElementById("input_saves").value = formatNum(savesRate, 2);
    document.getElementById("input_shares").value = formatNum(sharesRate, 2);
    document.getElementById("input_engagementRate").value = formatNum(engagementRate, 2);
}

export function recalcAttentionMetrics() {
    var views3s = parseFormattedNum(document.getElementById("input_views3s").value);
    var plays = parseFormattedNum(document.getElementById("input_plays").value);
    var impresiones = parseFormattedNum(document.getElementById("input_impresiones").value);
    var avgWatchSec = parseFormattedNum(document.getElementById("input_avgWatchSeconds").value);
    var vidDur = parseFormattedNum(document.getElementById("input_videoDurationSeconds").value);

    var hookRate = impresiones > 0 ? (views3s / impresiones) * 100 : 0;
    var thumbstopRate = impresiones > 0 ? (plays / impresiones) * 100 : 0;
    var views3sRate = plays > 0 ? (views3s / plays) * 100 : 0;
    var holdRate = vidDur > 0 ? (avgWatchSec / vidDur) * 100 : 0;

    document.getElementById("input_hookRate").value = formatNum(hookRate, 2);
    document.getElementById("input_thumbstopRate").value = formatNum(thumbstopRate, 2);
    document.getElementById("input_views3sRate").value = formatNum(views3sRate, 2);
    document.getElementById("input_holdRate").value = formatNum(holdRate, 2);
}

export function recalcRetentionMetrics() {
    var vidDur = parseFormattedNum(document.getElementById("input_videoDurationSeconds").value);
    var avgWatchSec = parseFormattedNum(document.getElementById("input_avgWatchSeconds").value);
    var totalViews = parseFormattedNum(document.getElementById("input_totalViews").value);
    var completedViews = parseFormattedNum(document.getElementById("input_completedViews").value);
    var totalWatchTimeSec = parseFormattedNum(document.getElementById("input_totalWatchTimeSeconds").value);

    var awtPct = vidDur > 0 ? (avgWatchSec / vidDur) * 100 : 0;
    var completionPct = totalViews > 0 ? (completedViews / totalViews) * 100 : 0;
    var rewatchPct = 0;
    if (totalWatchTimeSec > 0 && totalViews > 0 && vidDur > 0) {
        rewatchPct = ((totalWatchTimeSec / (totalViews * vidDur)) - 1) * 100;
    } else if (vidDur > 0) {
        rewatchPct = ((avgWatchSec / vidDur) - 1) * 100;
    }
    rewatchPct = Math.max(0, rewatchPct);

    document.getElementById("input_watchTime").value = formatNum(awtPct, 2);
    document.getElementById("input_completionRate").value = formatNum(completionPct, 2);
    document.getElementById("input_rewatchRate").value = formatNum(rewatchPct, 2);
    var badge = document.getElementById("badge_rewatchRate");
    if (badge) badge.textContent = classifyRewatch(rewatchPct);
}

export function classifyRewatch(rate) {
    if (rate >= 40) return "Viral";
    if (rate >= 20) return "Excelente";
    if (rate >= 10) return "Bueno";
    if (rate >= 0) return "Normal";
    return "Bajo";
}

export function getFormMetrics() {
    recalcBusinessMetrics();
    recalcAttentionMetrics();
    recalcRetentionMetrics();
    recalcEngagementMetrics();
    return {
        hookRate: parseFormattedNum(document.getElementById("input_hookRate").value),
        thumbstopRate: parseFormattedNum(document.getElementById("input_thumbstopRate").value),
        views3sRate: parseFormattedNum(document.getElementById("input_views3sRate").value),
        holdRate: parseFormattedNum(document.getElementById("input_holdRate").value),
        watchTime: parseFormattedNum(document.getElementById("input_watchTime").value),
        completionRate: parseFormattedNum(document.getElementById("input_completionRate").value),
        rewatchRate: parseFormattedNum(document.getElementById("input_rewatchRate").value),
        ctr: parseFormattedNum(document.getElementById("input_ctr").value),
        saves: parseFormattedNum(document.getElementById("input_saves").value),
        shares: parseFormattedNum(document.getElementById("input_shares").value),
        engagementRate: parseFormattedNum(document.getElementById("input_engagementRate").value),
        cpm: parseFormattedNum(document.getElementById("input_cpm").value),
        cpc: parseFormattedNum(document.getElementById("input_cpc").value),
        cpa: parseFormattedNum(document.getElementById("input_cpa").value),
        roas: parseFormattedNum(document.getElementById("input_roas").value),
        conversionRate: parseFormattedNum(document.getElementById("input_conversionRate").value),
        gasto: parseFormattedNum(document.getElementById("input_gasto").value),
        clicks: parseFormattedNum(document.getElementById("input_clicks").value),
        conversiones: parseFormattedNum(document.getElementById("input_conversiones").value),
        ingresos: parseFormattedNum(document.getElementById("input_ingresos").value),
        impresiones: parseFormattedNum(document.getElementById("input_impresiones").value)
    };
}

export function validateInput(key, value) {
    const config = INPUT_CONFIG[key];
    if (!config) return { valid: false, error: "Métrica desconocida" };
    const raw = value.trim();
    if (raw !== "" && !/^[\d.,\s]+$/.test(raw)) {
        return { valid: false, error: "Valor no numérico" };
    }
    const num = parseFormattedNum(value);
    if (num < config.min) return { valid: false, error: `Mínimo: ${config.min}` };
    if (num > config.max) return { valid: false, error: `Máximo: ${config.max}` };
    return { valid: true, value: num };
}

export function sanitizeInputs() {
    const errors = [];
    for (const [key, config] of Object.entries(INPUT_CONFIG)) {
        const input = document.getElementById(`input_${key}`);
        if (!input) continue;
        const raw = input.value;
        const result = validateInput(key, raw);
        const decimals = config.step && config.step < 1 ? String(config.step).split('.')[1].length : 0;
        if (!result.valid) {
            errors.push(`${BENCHMARKS[key]?.name || key}: ${result.error}`);
            input.value = formatNum(config.default, decimals);
            input.style.borderColor = "var(--color-critical)";
            setTimeout(() => { input.style.borderColor = ""; }, 2000);
        } else {
            input.value = formatNum(result.value, decimals);
            input.style.borderColor = "";
        }
    }
    return errors;
}

export function setupTabs() {
    const tabs = document.querySelectorAll(".tab-btn");
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".tab-btn").forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            const targetId = tab.getAttribute("data-target");
            const newTarget = document.getElementById(targetId);
            if (newTarget) {
                document.querySelectorAll(".metrics-section").forEach(s => s.classList.remove("active"));
                newTarget.classList.add("active");
            }
        });
    });
}

export function setupMobileViewSelector() {
    const viewTabs = document.querySelectorAll(".view-tab");
    viewTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            const view = tab.getAttribute("data-view");
            viewTabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            const panels = document.querySelectorAll(".view-group");
            panels.forEach(panel => {
                const groups = panel.getAttribute("data-view-group") || "";
                if (view === "all" || groups.includes(view)) {
                    panel.classList.remove("hidden");
                    panel.style.animation = "fadeInUp 0.4s ease-out forwards";
                } else {
                    panel.classList.add("hidden");
                }
            });
        });
    });
}

export function setupSidebarToggle() {
    const toggle = document.getElementById("sidebarToggle");
    const sidebar = document.querySelector(".sidebar");
    const overlay = document.getElementById("sidebarOverlay");
    if (!toggle || !sidebar || !overlay) return;

    function closeSidebar() {
        sidebar.classList.remove("open");
        overlay.classList.remove("active");
        document.body.style.overflow = "";
    }

    toggle.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = sidebar.classList.toggle("open");
        overlay.classList.toggle("active", isOpen);
        document.body.style.overflow = isOpen ? "hidden" : "";
    });

    overlay.addEventListener("click", closeSidebar);

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && sidebar.classList.contains("open")) {
            closeSidebar();
        }
    });
}
