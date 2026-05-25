import { BENCHMARKS, getMetricStatus } from "./benchmarks.js";
import { detectPatterns, detectBottleneck, generateRetentionCurve, generateStrategicAlerts, getPerceptualReadings, generatePerceptualIntelligence, generateAttentionAnalysis, generateIntelligentVisualization } from "./patterns.js";

/* ==========================================================================
   WEIGHT PROFILES POR OBJETIVO
   ========================================================================== */
var WEIGHT_PROFILES = {
    sales: {
        roas: 0.25, ctr: 0.20, conversionRate: 0.12, cpa: 0.08,
        watchTime: 0.08, hookRate: 0.07, completionRate: 0.05,
        engagementRate: 0.05, shares: 0.05, saves: 0.03, rewatchRate: 0.02
    },
    viral: {
        shares: 0.22, rewatchRate: 0.18, engagementRate: 0.16,
        hookRate: 0.10, watchTime: 0.08, saves: 0.07,
        ctr: 0.06, completionRate: 0.05, roas: 0.05, conversionRate: 0.03
    },
    branding: {
        watchTime: 0.18, holdRate: 0.15, engagementRate: 0.13,
        completionRate: 0.10, hookRate: 0.09, saves: 0.09,
        shares: 0.08, ctr: 0.06, roas: 0.05, conversionRate: 0.04, rewatchRate: 0.03
    },
    leads: {
        ctr: 0.20, conversionRate: 0.18, roas: 0.15, cpa: 0.10,
        watchTime: 0.09, hookRate: 0.08, completionRate: 0.06,
        engagementRate: 0.05, saves: 0.04, shares: 0.03, rewatchRate: 0.02
    },
    retencion: {
        watchTime: 0.18, completionRate: 0.15, holdRate: 0.13,
        rewatchRate: 0.12, hookRate: 0.10, engagementRate: 0.08,
        saves: 0.07, shares: 0.06, ctr: 0.05, roas: 0.04, conversionRate: 0.02
    },
    awareness: {
        thumbstopRate: 0.18, hookRate: 0.16, views3sRate: 0.14,
        holdRate: 0.10, watchTime: 0.10, completionRate: 0.08,
        engagementRate: 0.07, shares: 0.06, saves: 0.05,
        ctr: 0.03, roas: 0.02, conversionRate: 0.01
    }
};

var BASE_WEIGHTS = {
    hookRate: 0.10, watchTime: 0.13, completionRate: 0.09,
    ctr: 0.12, engagementRate: 0.10, shares: 0.10,
    saves: 0.08, roas: 0.15, rewatchRate: 0.05,
    holdRate: 0.03, thumbstopRate: 0.02, views3sRate: 0.01,
    conversionRate: 0.02
};

/* ==========================================================================
   STRATEGIC CREATIVE SCORE (0-100)
   ========================================================================== */
function calculateCreativeScore(data, objective) {
    var weights = WEIGHT_PROFILES[objective] || BASE_WEIGHTS;
    var score = 0;
    var totalWeight = 0;

    var contribuciones = [];

    function normalize(val, metricKey) {
        if (metricKey === "roas") return Math.min(100, (val / 4) * 100);
        if (metricKey === "cpm" || metricKey === "cpc" || metricKey === "cpa") return Math.max(0, 100 - Math.min(100, (val / 30) * 100));
        if (typeof val === "number") return Math.min(100, val * 100);
        return 0;
    }

    for (var key in weights) {
        var w = weights[key];
        if (!w) continue;
        var rawVal = data[key];
        if (rawVal === undefined || rawVal === null || isNaN(rawVal) || rawVal === 0) continue;
        var normalized = normalize(rawVal, key);
        score += normalized * w;
        totalWeight += w;
        if (w > 0.02) {
            contribuciones.push({ metric: key, weight: w, raw: rawVal, normalized: normalized, contribution: (normalized * w).toFixed(1) });
        }
    }

    if (totalWeight > 0) score = score / totalWeight;
    score = Math.round(Math.min(100, Math.max(0, score)));

    var label = "";
    if (score >= 85) label = "Dominio Creativo";
    else if (score >= 70) label = "Escalable";
    else if (score >= 55) label = "Promedio Competitivo";
    else if (score >= 40) label = "Débil";
    else label = "Creativo Crítico";

    var color = "";
    if (score >= 85) color = "--color-excellent";
    else if (score >= 70) color = "--color-good";
    else if (score >= 55) color = "--color-bad";
    else color = "--color-critical";

    var descripcion = "";
    if (score >= 85) descripcion = "El creativo está en su punto óptimo. Todas las dimensiones clave están alineadas. Escalar con confianza.";
    else if (score >= 70) descripcion = "El creativo tiene fundamentos sólidos. Pequeñas optimizaciones pueden llevarlo a dominio. Escalar con monitoreo.";
    else if (score >= 55) descripcion = "Rendimiento competitivo pero no destacado. Hay oportunidades claras de mejora en métricas específicas.";
    else if (score >= 40) descripcion = "El creativo tiene problemas estructurales. Se recomienda intervención antes de escalar.";
    else descripcion = "El creativo no está funcionando en múltiples dimensiones. Rediseño completo recomendado.";

    return { score: score, label: label, color: color, description: descripcion, contribuciones: contribuciones };
}

/* ==========================================================================
   SISTEMA DE CONFIANZA
   ========================================================================== */
function calculateConfidence(data) {
    var total = 0;
    var valid = 0;
    for (var key in BENCHMARKS) {
        total++;
        var val = data[key];
        if (val !== undefined && val !== null && !isNaN(val) && val !== 0) valid++;
    }
    var ratio = total > 0 ? valid / total : 0;
    var score = Math.round(ratio * 100);
    var label = "";
    if (score >= 80) label = "Alta";
    else if (score >= 50) label = "Media";
    else label = "Baja";
    return { score: score, label: label };
}

/* ==========================================================================
   SISTEMA DE PRIORIDAD DE PROBLEMAS
   ========================================================================== */
function calculatePriorities(data, states, objective) {
    var issues = [];
    var weights = WEIGHT_PROFILES[objective] || BASE_WEIGHTS;

    function addIssue(name, metricKey, desc, impactMultiplier) {
        var state = states[metricKey];
        if (!state || state.status === "unknown" || state.status === "excellent") return;
        var severityScore = { critical: 100, bad: 65, good: 30 }[state.status] || 0;
        var metricWeight = weights[metricKey] || 0.05;
        var impact = Math.round(severityScore * (0.5 + metricWeight * 3) * (impactMultiplier || 1));
        impact = Math.min(100, Math.max(0, impact));
        issues.push({ issue: name, metric: metricKey, impact: impact, status: state.status, description: desc });
    }

    addIssue("Hook débil", "hookRate", "El inicio del video no captura atención efectivamente.", 1.2);
    addIssue("Thumbstop bajo", "thumbstopRate", "El impacto visual no frena el scroll.", 1.0);
    addIssue("Retención baja", "watchTime", "El contenido pierde interés después del hook.", 1.1);
    addIssue("Completación baja", "completionRate", "La audiencia no llega al final del video.", 0.9);
    addIssue("CTR bajo", "ctr", "El contenido no genera intención de clic.", 1.2);
    addIssue("Shares bajos", "shares", "Sin viralidad emocional.", 0.8);
    addIssue("Saves bajos", "saves", "Bajo valor percibido.", 0.7);
    addIssue("Engagement bajo", "engagementRate", "Baja interacción general.", 0.9);
    addIssue("ROAS bajo", "roas", "El sistema no es rentable.", 1.3);
    addIssue("CPA alto", "cpa", "Costo por adquisición elevado.", 1.0);
    addIssue("CPM alto", "cpm", "Costo de alcance elevado. Posible fatiga.", 0.8);
    addIssue("Conversión baja", "conversionRate", "La oferta o embudo de conversión falla.", 1.1);

    if (objective === "sales") {
        issues.forEach(function(i) {
            if (i.metric === "roas" || i.metric === "ctr" || i.metric === "conversionRate") i.impact = Math.min(100, i.impact + 10);
        });
    } else if (objective === "viral") {
        issues.forEach(function(i) {
            if (i.metric === "shares" || i.metric === "engagementRate" || i.metric === "rewatchRate") i.impact = Math.min(100, i.impact + 10);
        });
    } else if (objective === "branding") {
        issues.forEach(function(i) {
            if (i.metric === "watchTime" || i.metric === "engagementRate" || i.metric === "holdRate") i.impact = Math.min(100, i.impact + 10);
        });
    }

    issues.sort(function(a, b) { return b.impact - a.impact; });
    return issues.slice(0, 5);
}

/* ==========================================================================
   DETECCIÓN DE ETAPA DEL FUNNEL (AIDA)
   ========================================================================== */
function detectFunnelStage(data, states) {
    var hookPct = (data.hookRate || 0) * 100;
    var watchPct = (data.watchTime || 0) * 100;
    var savesPct = (data.saves || 0) * 100;
    var convPct = (data.conversionRate || 0) * 100;
    var ctrPct = (data.ctr || 0) * 100;

    var stages = [];

    if (hookPct >= 55) stages.push({ stage: "Awareness", active: true, value: hookPct, label: "Alta", description: "El creativo atrae atención y detiene el scroll." });
    else stages.push({ stage: "Awareness", active: false, value: hookPct, label: "Baja", description: hookPct < 40 ? "El creativo NO atrae atención. Falla en el primer paso del funnel." : "Atención moderada. Optimizable." });

    if (watchPct >= 50) stages.push({ stage: "Interest", active: true, value: watchPct, label: "Alto", description: "La audiencia consume el contenido y mantiene interés." });
    else stages.push({ stage: "Interest", active: false, value: watchPct, label: "Bajo", description: watchPct < 30 ? "La audiencia NO mantiene interés. Contenido pierde atención rápidamente." : "Interés moderado. Ritmo narrativo mejorable." });

    if (savesPct >= 3 || ctrPct >= 2) {
        var desireVal = Math.max(savesPct, ctrPct);
        stages.push({ stage: "Desire", active: true, value: desireVal, label: "Alto", description: "El contenido genera deseo: guardan para después o quieren saber más." });
    } else stages.push({ stage: "Desire", active: false, value: Math.max(savesPct, ctrPct), label: "Bajo", description: "No hay señales de deseo. El contenido no conecta con una necesidad." });

    if (convPct >= 5) stages.push({ stage: "Action", active: true, value: convPct, label: "Alta", description: "El contenido genera conversión real. Embudo completo funcional." });
    else stages.push({ stage: "Action", active: false, value: convPct, label: "Baja", description: convPct < 2 ? "La conversión es crítica. El embudo no cierra." : "Conversión baja. Revisar oferta o CTA." });

    var collapsedStage = null;
    for (var i = 0; i < stages.length; i++) {
        if (!stages[i].active) {
            collapsedStage = stages[i].stage;
            break;
        }
    }

    var diagnosis = "";
    if (!collapsedStage) diagnosis = "Funnel completo funcional. El creativo guía a la audiencia de principio a fin.";
    else if (collapsedStage === "Awareness") diagnosis = "El funnel colapsa en Awareness. Sin atención no hay resto del embudo. Prioridad #1: hook.";
    else if (collapsedStage === "Interest") diagnosis = "El funnel colapsa en Interest. La atención inicial no se traduce en consumo. Revisar ritmo narrativo.";
    else if (collapsedStage === "Desire") diagnosis = "El funnel colapsa en Desire. El contenido se consume pero no genera deseo de acción o guardado.";
    else if (collapsedStage === "Action") diagnosis = "El funnel colapsa en Action. Todo funciona hasta la conversión. El problema es la oferta o el CTA.";

    return { stages: stages, collapsedStage: collapsedStage, diagnosis: diagnosis };
}

/* ==========================================================================
   MATRIZ PSICOLÓGICA
   ========================================================================== */
function calculatePsychologicalMatrix(data, states) {
    var hookPct = (data.hookRate || 0) * 100;
    var thumbstopPct = (data.thumbstopRate || 0) * 100;
    var watchPct = (data.watchTime || 0) * 100;
    var savesPct = (data.saves || 0) * 100;
    var ctrPct = (data.ctr || 0) * 100;
    var rewatchPct = (data.rewatchRate || 0) * 100;
    var sharesPct = (data.shares || 0) * 100;

    var curiosidad = Math.min(100, ((hookPct / 70) * 50 + (thumbstopPct / 35) * 50));
    var confianza = Math.min(100, ((savesPct / 5) * 50 + (watchPct / 70) * 50));
    var deseo = Math.min(100, ((ctrPct / 4) * 50 + (rewatchPct / 20) * 50));
    var viralidad = Math.min(100, (sharesPct / 3) * 100);

    function getLevel(val) {
        if (val >= 70) return { label: "Alto", color: "--color-excellent" };
        if (val >= 40) return { label: "Medio", color: "--color-bad" };
        return { label: "Bajo", color: "--color-critical" };
    }

    var dimensions = [
        { name: "Curiosidad", value: Math.round(curiosidad), level: getLevel(curiosidad), description: "Capacidad de despertar interés inicial. Hook + Thumbstop." },
        { name: "Confianza", value: Math.round(confianza), level: getLevel(confianza), description: "Construcción de credibilidad. Saves + Watch Time." },
        { name: "Deseo", value: Math.round(deseo), level: getLevel(deseo), description: "Intención de acción comercial. CTR + Rewatch." },
        { name: "Viralidad Emocional", value: Math.round(viralidad), level: getLevel(viralidad), description: "Impulso de compartir. Shares." }
    ];

    var dominante = dimensions.reduce(function(a, b) { return a.value > b.value ? a : b; }, dimensions[0]);
    var debil = dimensions.reduce(function(a, b) { return a.value < b.value ? a : b; }, dimensions[0]);

    var diagnosis = "Perfil psicológico: " + dominante.name + " dominante (" + dominante.value + "/100). ";
    if (debil.value < 40) diagnosis += "Área crítica: " + debil.name + " (" + debil.value + "/100). " + debil.description;
    else diagnosis += "Distribución equilibrada entre las dimensiones psicológicas.";

    return { dimensions: dimensions, dominante: dominante, debil: debil, diagnosis: diagnosis };
}

/* ==========================================================================
   DETECCIÓN DE FALSO ROAS / GANADOR OCULTO / ESCALABILIDAD
   ========================================================================== */
function detectFakeRoas(data, states) {
    var roasVal = data.roas || 0;
    var hookPct = (data.hookRate || 0) * 100;
    var ctrPct = (data.ctr || 0) * 100;
    var watchPct = (data.watchTime || 0) * 100;

    if (roasVal > 3.0 && hookPct < 40 && ctrPct < 1.5) {
        return { detected: true, detail: "ROAS alto (" + roasVal.toFixed(1) + "x) pero Hook (" + hookPct.toFixed(0) + "%) y CTR (" + ctrPct.toFixed(1) + "%) bajos. Posible ROAS inflado por audiencia caliente o remarketing. No refleja fuerza creativa real." };
    }
    if (roasVal > 4.0 && hookPct > 60 && watchPct > 60) {
        return { detected: false, detail: "ROAS alto respaldado por buen desempeño creativo. Es scalable y genuino." };
    }
    return { detected: false, detail: null };
}

function detectHiddenWinner(data, states) {
    var hookPct = (data.hookRate || 0) * 100;
    var watchPct = (data.watchTime || 0) * 100;
    var savesPct = (data.saves || 0) * 100;
    var rewatchPct = (data.rewatchRate || 0) * 100;

    if (hookPct < 45 && watchPct > 65 && savesPct > 3) {
        return { detected: true, detail: "Hook débil (" + hookPct.toFixed(0) + "%) pero Watch Time (" + watchPct.toFixed(0) + "%) y Saves (" + savesPct.toFixed(1) + "%) altos. El contenido tiene valor profundo pero mala entrada. Rehacer hook, reutilizar cuerpo.", action: "Rediseñar solo los primeros 3 segundos. Mantener el cuerpo del video intacto." };
    }
    if (hookPct < 45 && watchPct > 65 && rewatchPct > 15) {
        return { detected: true, detail: "Hook débil (" + hookPct.toFixed(0) + "%) pero alta retención y rewatch. Contenido valioso enterrado tras una entrada débil.", action: "Probar 3 variantes de hook manteniendo el mismo cuerpo." };
    }
    return { detected: false, detail: null };
}

function predictScalability(data, states) {
    var roasVal = data.roas || 0;
    var cpmVal = data.cpm || 999;
    var ctrPct = (data.ctr || 0) * 100;
    var hookPct = (data.hookRate || 0) * 100;
    var watchPct = (data.watchTime || 0) * 100;

    var signals = 0;
    var details = [];

    if (roasVal > 3.0) { signals++; details.push("ROAS > 3x"); }
    if (cpmVal < 10) { signals++; details.push("CPM < 10"); }
    if (ctrPct > 3) { signals++; details.push("CTR > 3%"); }
    if (hookPct > 55) { signals++; details.push("Hook > 55%"); }
    if (watchPct > 55) { signals++; details.push("Watch Time > 55%"); }

    var score = Math.round((signals / 5) * 100);
    var label = "";
    var recommendation = "";

    if (signals >= 4) { label = "Alta"; recommendation = "El creativo tiene señales sólidas de escalabilidad. Incrementar presupuesto +20% cada 48h monitoreando CPM y CTR."; }
    else if (signals >= 2) { label = "Moderada"; recommendation = "Señales mixtas de escalabilidad. Reforzar métricas débiles antes de escalar agresivamente."; }
    else { label = "Baja"; recommendation = "No escalar hasta mejorar métricas fundamentales. Priorizar hook, retención o ROAS según corresponda."; }

    return { score: score, signals: signals, total: 5, label: label, details: details, recommendation: recommendation };
}

/* ==========================================================================
   MAIN ANALYSIS FUNCTION
   ========================================================================== */
export function analyzeCampaignMetrics(metrics, objective) {
    const data = {
        hookRate: metrics.hookRate / 100,
        thumbstopRate: metrics.thumbstopRate / 100,
        views3sRate: metrics.views3sRate / 100,
        holdRate: metrics.holdRate / 100,
        watchTime: metrics.watchTime / 100,
        completionRate: metrics.completionRate / 100,
        rewatchRate: metrics.rewatchRate / 100,
        ctr: metrics.ctr / 100,
        saves: metrics.saves / 100,
        shares: metrics.shares / 100,
        engagementRate: metrics.engagementRate / 100,
        cpm: parseFloat(metrics.cpm),
        cpc: parseFloat(metrics.cpc),
        cpa: parseFloat(metrics.cpa),
        roas: parseFloat(metrics.roas),
        conversionRate: metrics.conversionRate / 100
    };

    const states = {};
    for (const key in BENCHMARKS) {
        states[key] = getMetricStatus(key, data[key]);
    }

    var statusRank = { critical: 0, bad: 1, good: 2, excellent: 3, unknown: -1 };
    var rankLabels = { 0: "Crítico", 1: "Malo", 2: "Bueno", 3: "Excelente", "-1": "Sin Datos" };
    var rankColors = ["--color-critical", "--color-bad", "--color-good", "--color-excellent", "--text-muted"];

    function adjustByROAS(metricKey, levelsUp) {
        var s = states[metricKey];
        if (!s || s.status === "unknown") return;
        var rank = statusRank[s.status] || 0;
        var newRank = Math.min(3, rank + levelsUp);
        if (newRank !== rank) {
            states[metricKey] = {
                status: ["critical", "bad", "good", "excellent"][newRank],
                color: rankColors[newRank],
                label: rankLabels[newRank] + " (por ROAS)"
            };
        }
    }

    var roasVal = data.roas || 0;
    if (roasVal >= 4.0) {
        adjustByROAS("cpm", 2);
        adjustByROAS("cpc", 2);
        adjustByROAS("ctr", 2);
        adjustByROAS("cpa", 1);
        adjustByROAS("conversionRate", 1);
    } else if (roasVal >= 2.0) {
        adjustByROAS("cpm", 1);
        adjustByROAS("cpc", 1);
        adjustByROAS("ctr", 1);
    }

    var contradictions = [];
    if (states.ctr && states.shares && (states.ctr.status === 'excellent' || states.ctr.status === 'good') && (states.shares.status === 'critical' || states.shares.status === 'bad')) {
        contradictions.push("CTR alto + Shares bajos: El contenido genera intención comercial pero no viralidad emocional. Tensión entre compra y emoción.");
    }
    if (states.hookRate && states.watchTime && states.hookRate.status === 'excellent' && (states.watchTime.status === 'critical' || states.watchTime.status === 'bad')) {
        contradictions.push("Hook excelente + Watch Time bajo: El contenido promete pero no cumple la expectativa. Tensión entre expectativa y entrega de valor.");
    }
    if (states.shares && states.saves && states.shares.status === 'excellent' && (states.saves.status === 'critical' || states.saves.status === 'bad')) {
        contradictions.push("Shares altos + Saves bajos: Contenido emocional pero sin valor práctico percibido. Tensión entre identificación y utilidad.");
    }
    if (states.roas && states.cpm && states.roas.status === 'excellent' && states.cpm.status === 'critical') {
        contradictions.push("ROAS excelente + CPM crítico: El sistema es rentable a pesar de alto costo de alcance. Tensión entre eficiencia y escalabilidad.");
    }
    if (states.ctr && states.conversionRate && (states.ctr.status === 'excellent' || states.ctr.status === 'good') && states.conversionRate.status === 'critical') {
        contradictions.push("CTR alto + Conversión crítica: El creativo atrae pero la conversión no se concreta. Tensión entre el gancho del anuncio y la oferta.");
    }

    var hypotheses = [];

    /* ===== 1. ATENCIÓN (HOOK) ===== */
    if (data.hookRate < 0.40) {
        hypotheses.push({ category: "Atención (Hook)", headline: "El hook no genera interrupción perceptual", details: "El inicio del video no logra romper el patrón de scroll. Con un Hook Rate por debajo de 40%, la audiencia pasa de largo sin procesar el mensaje. El problema no es el contenido, es la puerta de entrada." });
    } else if (data.hookRate < 0.55) {
        hypotheses.push({ category: "Atención (Hook)", headline: "El gancho necesita más tensión inicial", details: "Hook Rate entre 40-55%: el inicio capta atención parcial pero insuficiente. La promesa inicial no genera la curiosidad necesaria para retener. Revisa si los primeros 2 segundos comunican el beneficio principal o si hay elementos de relleno que diluyen el impacto." });
    }
    if (data.thumbstopRate > 0.35 && data.watchTime < 0.40) {
        hypotheses.push({ category: "Atención (Hook)", headline: "La miniatura atrae pero la narrativa no sostiene", details: "Thumbstop alto (mayor a 35%) combinado con Watch Time bajo (menor a 40%) indica que el diseño visual funciona para detener el scroll, pero el contenido no cumple la promesa visual. Hay desconexión entre el empaque y la entrega de valor." });
    }
    if (data.hookRate > 0.70 && data.ctr < 0.02) {
        hypotheses.push({ category: "Atención (Hook)", headline: "Curiosidad alta sin intención comercial", details: "El hook genera alta curiosidad (Hook Rate superior a 70%) pero el CTR está por debajo de 2%. La audiencia quiere saber más pero no encuentra un motivo claro para hacer clic. Falta un puente visible entre el contenido y la oferta." });
    }
    if (data.hookRate > 0.70 && data.watchTime > 0.65 && data.ctr < 0.015) {
        hypotheses.push({ category: "Atención (Hook)", headline: "El contenido conecta pero no moviliza", details: "Hook alto, retención alta, pero CTR crítico. La audiencia consume el contenido completo pero no actúa. La promesa inicial genera interés genuino, pero el llamado a la acción es débil, tardío o inexistente." });
    }

    /* ===== 2. RETENCIÓN ===== */
    if (data.watchTime < 0.40) {
        hypotheses.push({ category: "Retención", headline: "La narrativa pierde fuerza después del hook", details: "Watch Time por debajo de 40%: la audiencia abandona masivamente después de los primeros segundos. El contenido no cumple la expectativa generada por el hook. Posibles causas: ritmo lento, falta de estructura narrativa, o desconexión entre la promesa inicial y el desarrollo." });
    } else if (data.watchTime < 0.55) {
        hypotheses.push({ category: "Retención", headline: "Ritmo narrativo con margen de mejora", details: "Watch Time entre 40-55%: la retención es moderada. El contenido mantiene interés parcial pero pierde audiencia en segmentos específicos. Identificar los puntos de caída en la curva puede revelar problemas de pacing o densidad informativa." });
    }
    if (data.completionRate > 0.45 && data.rewatchRate > 0.15) {
        hypotheses.push({ category: "Retención", headline: "El contenido genera alto valor percibido y repetición", details: "Completion Rate mayor a 45% y Rewatch Rate mayor a 15%: la audiencia no solo termina el video sino que lo repite. Esto es consistente con contenido de alta densidad informativa o valor utilitario. Hay una recompensa emocional o educativa que justifica el consumo completo y la repetición." });
    }
    if (data.hookRate > 0.70 && data.completionRate < 0.15) {
        hypotheses.push({ category: "Retención", headline: "Expectativa alta insatisfecha", details: "Hook fuerte (mayor a 70%) pero Completion Rate crítico (menor a 15%). El creativo genera una promesa inicial poderosa pero el desarrollo no la cumple. La audiencia se siente engañada o decepcionada y abandona antes del final." });
    }
    if (data.watchTime > 0.60 && data.completionRate < 0.20) {
        hypotheses.push({ category: "Retención", headline: "Contenido largo con abandono tardío", details: "Watch Time alto pero Completion bajo: la audiencia consume más de la mitad del video pero no llega al final. El cierre o CTA se pierde. Sugiere que el contenido es valioso pero la estructura no conduce a un payoff claro." });
    }

    /* ===== 3. ENGAGEMENT ===== */
    if (data.engagementRate < 0.03) {
        hypotheses.push({ category: "Engagement", headline: "El creativo no genera conexión perceptual", details: "Engagement Rate por debajo de 3%: la audiencia no reacciona al contenido. No hay likes, comentarios, shares ni saves significativos. El contenido pasa desapercibido emocionalmente. Revisar relevancia para la audiencia objetivo y tono del mensaje." });
    }
    if (data.shares > data.saves) {
        hypotheses.push({ category: "Engagement", headline: "Predomina la emoción sobre el valor práctico", details: "Shares superan a Saves: la reacción emocional (identificación, humor, controversia) domina sobre la utilidad práctica. El contenido se comparte por impulso social más que por valor informativo." });
    }
    if (data.saves > 0.05 && data.shares < 0.01) {
        hypotheses.push({ category: "Engagement", headline: "Contenido útil pero poco emocional", details: "Saves altos (mayor a 5%) con Shares bajos (menor a 1%): la audiencia encuentra valor práctico en el contenido y lo guarda para consulta futura, pero no siente el impulso de compartirlo. Falta un componente emocional o social que active la viralidad." });
    }
    if (data.saves > 0.03 && data.shares > 0.02) {
        hypotheses.push({ category: "Engagement", headline: "Valor práctico Y emocional simultáneo", details: "Tanto Saves como Shares están en rangos saludables. El contenido logra el equilibrio difícil: es útil y emocionante al mismo tiempo. Perfil de contenido premium con alta probabilidad de éxito sostenido." });
    }
    if (data.rewatchRate > 0.20 && data.shares > 0.02) {
        hypotheses.push({ category: "Engagement", headline: "Intensidad emocional con repetición y viralidad", details: "Rewatch alto combinado con Shares altos: segmentos específicos del contenido generan una respuesta emocional tan intensa que la audiencia quiere repetirla y compartirla. Hay un momento clímax poderoso." });
    }
    if (data.engagementRate >= 0.03 && data.engagementRate < 0.06 && (data.saves < 0.01 && data.shares < 0.01)) {
        hypotheses.push({ category: "Engagement", headline: "Reacción superficial sin profundidad", details: "Engagement Rate bajo-moderado pero sin Saves ni Shares significativos. La audiencia interactúa mínimamente pero no valora el contenido lo suficiente para guardarlo o compartirlo. Falta un gancho de valor más profundo." });
    }

    /* ===== 4. PERFORMANCE / BUSINESS ===== */
    if (data.ctr > 0.04 && data.conversionRate < 0.02) {
        hypotheses.push({ category: "Performance", headline: "El creativo genera intención pero la conversión falla", details: "CTR mayor a 4% con Conversión menor a 2%: el anuncio atrae clics pero el embudo de conversión no cierra. El problema no es el creativo sino la landing page, el precio, la oferta o el proceso de checkout. Revisar la experiencia post-clic." });
    }
    if (data.roas > 4.0 && data.cpm > 25) {
        hypotheses.push({ category: "Performance", headline: "Sistema rentable pese a alto costo de alcance", details: "ROAS mayor a 4x con CPM superior a 25: el negocio es rentable a pesar del alto costo de llegar a la audiencia. Esto sugiere que la oferta y el producto son muy sólidos, pero hay oportunidad de mejorar eficiencia de segmentación para escalar." });
    }
    if (data.cpc < 0.20 && data.roas < 1.5) {
        hypotheses.push({ category: "Performance", headline: "Tráfico barato pero de baja intención", details: "CPC bajo (menor a 0.20) con ROAS bajo (menor a 1.5x): el clic es económico pero no se traduce en compra. La segmentación atrae volumen pero no calidad. El público que hace clic no tiene intención real de compra." });
    }
    if (data.cpa > 30 && data.conversionRate < 0.03) {
        hypotheses.push({ category: "Performance", headline: "Cada adquisición cuesta demasiado", details: "CPA superior a 30 combinado con tasa de conversión menor a 3%: el costo de adquirir un cliente es alto y la conversión es baja. El modelo de negocio puede no ser sostenible con esta estructura de costos. Revisar segmentación, oferta y proceso de conversión." });
    }
    if (data.roas < 2.0) {
        hypotheses.push({ category: "Performance", headline: "ROAS por debajo del umbral de escalabilidad", details: "ROAS menor a 2.0x significa que la campaña no es escalable de manera rentable. Revisa costos, precios o segmentación." });
    }

    /* ===== 5. OBJETIVO vs REALIDAD ===== */
    if (objective === "sales" && data.roas < 1.5) {
        hypotheses.push({ category: "Objetivo vs Realidad", headline: "Campaña de ventas con ROAS insuficiente", details: "El objetivo es ventas pero el ROAS está por debajo de 1.5x. La campaña está perdiendo dinero. Revisar urgentemente la configuración." });
    }
    if (objective === "branding" && data.engagementRate < 0.06) {
        hypotheses.push({ category: "Objetivo vs Realidad", headline: "Campaña de branding sin engagement", details: "El objetivo es branding pero el Engagement Rate está por debajo de 6%. El contenido no está generando la conexión esperada." });
    }
    if (objective === "viral" && data.shares < 0.01) {
        hypotheses.push({ category: "Objetivo vs Realidad", headline: "Campaña viral sin shares", details: "El objetivo es viralidad pero los Shares están por debajo de 1%. El contenido no está generando el impulse de compartir." });
    }
    if (objective === "leads" && data.ctr < 0.02) {
        hypotheses.push({ category: "Objetivo vs Realidad", headline: "Campaña de leads con CTR bajo", details: "El objetivo es generación de leads pero el CTR está por debajo de 2%. El contenido no invita a la acción deseada." });
    }

    /* ===== 6. VALOR E IDEAL ===== */
    if (data.rewatchRate > 0.20 && data.saves > 0.03) {
        hypotheses.push({ category: "Valor", headline: "Contenido con alta repetición y valor percibido", details: "Rewatch alto + Saves altos = Contenido de alto valor. La audiencia vuelve y guarda. Considera expandir este formato." });
    }
    if (data.shares > 0.03 && data.roas > 3.0) {
        hypotheses.push({ category: "Ideal", headline: "Patrón de creativo completo: vende y emociona", details: "Shares altos + ROAS alto = El contenido genera viralidad Y rentabilidad simultáneamente. Perfil de Winning Ad." });
    }

    var recommendations = [];

    /* ==========================================================================
       CONTENIDO — ¿Qué parte del video falla? ¿Qué emoción falta?
       ¿La narrativa sostiene interés? ¿Dónde cae la audiencia? ¿Qué cambiar visualmente?
       ========================================================================== */
    if (data.hookRate < 0.40) {
        recommendations.push({ category: "CONTENIDO", headline: "Reemplazar los primeros 3 segundos por completo", details: "El hook actual no logra interrupción perceptual. La audiencia no llega a procesar el mensaje. Prueba 3 aperturas diferentes: (1) beneficio directo en texto superpuesto, (2) imagen sorprendente o contraste visual fuerte, (3) pregunta que active curiosidad inmediata. Elimina cualquier intro corporativa o logo al inicio." });
    } else if (data.hookRate < 0.55) {
        recommendations.push({ category: "CONTENIDO", headline: "Fortalecer la tensión visual en la apertura", details: "El hook funciona parcialmente pero le falta intensidad. El problema suele ser que la audiencia no entiende rápido el mensaje o no siente relevancia inmediata. Acelera la entrega del beneficio principal: muéstralo en los primeros 0.5 segundos. Usa texto en pantalla, movimiento brusco o cambio de plano para crear micro-interrupciones." });
    }
    if (data.thumbstopRate > 0.35 && data.watchTime < 0.40) {
        recommendations.push({ category: "CONTENIDO", headline: "Alinear miniatura con el contenido real", details: "La miniatura o primer frame genera alta curiosidad visual (Thumbstop > 35%), pero el contenido no cumple la promesa (Watch Time < 40%). Hay una desconexión entre el empaque visual y el desarrollo narrativo. Revisa: ¿el primer frame refleja exactamente lo que la audiencia va a ver? Ajusta el inicio para que coincida con la expectativa creada." });
    }
    if (data.watchTime < 0.40) {
        recommendations.push({ category: "CONTENIDO", headline: "Reducir duración y aumentar ritmo narrativo", details: "La audiencia abandona antes de consumir la mitad del video. El ritmo es demasiado lento para el formato publicitario. Reduce la duración total un 40%: elimina transiciones, pausas, repeticiones y relleno. Cada segundo debe aportar información nueva o emoción. Usa cortes rápidos cada 2-3 segundos para mantener la atención visual." });
    } else if (data.watchTime < 0.55 && data.hookRate > 0.55) {
        recommendations.push({ category: "CONTENIDO", headline: "Reestructurar el cuerpo del video", details: "El hook funciona pero la retención cae en el cuerpo. La transición hook-contenido es el punto más crítico. Identifica el segmento exacto donde cae la audiencia (segundo 5-10 típicamente) y reformula esa sección: introduce un micro-gancho visual, cambia de plano, o entrega un dato inesperado que renueve el interés." });
    }
    if (data.hookRate > 0.70 && data.completionRate < 0.15) {
        recommendations.push({ category: "CONTENIDO", headline: "Cumplir la promesa del hook en el desarrollo", details: "El gancho inicial genera alta expectativa (Hook > 70%) pero el cierre es crítico (Completion < 15%). La audiencia siente que el contenido no cumple lo prometido. Reescribe el video para que el beneficio principal se entregue en los primeros 5 segundos, no al final. Si el payoff es el mensaje clave, muévelo al inicio." });
    }
    if (data.engagementRate < 0.03) {
        recommendations.push({ category: "CONTENIDO", headline: "Agregar un disparador emocional claro", details: "El contenido no genera reacción emocional medible (Engagement < 3%). La audiencia consume pero no siente. Agrega elementos diseñados para activar emoción: (1) un giro inesperado, (2) un dato que sorprenda, (3) una historia personal que genere identificación, (4) un contraste emocional (serio → divertido, tensión → alivio)." });
    }
    if (data.shares < 0.005 && data.saves < 0.005 && data.engagementRate < 0.03) {
        recommendations.push({ category: "CONTENIDO", headline: "Rediseñar el enfoque creativo desde cero", details: "Todas las señales de engagement son críticas: no hay viralidad (Shares), no hay valor percibido (Saves), no hay interacción. El contenido no conecta en ninguna dimensión. Prueba un formato completamente diferente: testimonial, demostración, comparativa, storytelling personal, o contenido generado por usuario. Cambia ángulo, tono y estructura." });
    }
    if (data.shares > 0.03 && data.saves < 0.01) {
        recommendations.push({ category: "CONTENIDO", headline: "Agregar capa de utilidad práctica al contenido emocional", details: "El contenido genera viralidad emocional (Shares altos) pero bajo valor práctico (Saves bajos). La audiencia comparte por impulso pero no encuentra razón para guardar. Agrega información accionable: datos concretos, pasos específicos, tips aplicables. El contenido que emociona Y educa tiene mayor vida útil." });
    }
    if (data.saves > 0.05 && data.shares < 0.01) {
        recommendations.push({ category: "CONTENIDO", headline: "Agregar emoción compartible al contenido útil", details: "El contenido tiene alto valor práctico (Saves > 5%) pero no genera viralidad (Shares < 1%). La audiencia lo guarda pero no lo comparte. Agrega elementos diseñados para activar deseo de compartir: un dato sorprendente, una opinión controversial, un momento emotivo, o un giro narrativo inesperado." });
    }
    if (data.rewatchRate > 0.20) {
        recommendations.push({ category: "CONTENIDO", headline: "Identificar y capitalizar el momento de repetición", details: "El Rewatch Rate alto indica que hay un segmento específico que la audiencia quiere volver a ver. Identifica ese momento en la curva de retención y conviértelo en el centro del contenido: muévelo al inicio, hazlo el foco del thumbnail, o crea una variación que expanda ese momento." });
    }

    /* ==========================================================================
       COPY — ¿La oferta es clara? ¿El CTA es débil? ¿Falta urgencia?
       ¿Falta deseo? ¿El mensaje genera confianza?
       ========================================================================== */
    if (data.ctr < 0.015) {
        recommendations.push({ category: "COPY", headline: "Rediseñar el CTA: debe ser específico, urgente y visible", details: "El CTR crítico indica que el contenido no genera intención de clic. Problemas típicos: (1) el CTA aparece demasiado tarde en el video, (2) el texto no comunica beneficio claro, (3) no hay urgencia, (4) el botón visual se pierde en el diseño. Regla: CTA visible antes del segundo 10, texto imperativo con beneficio ('Consigue tu descuento AHORA' vs 'Click aquí'), y contraste visual fuerte." });
    } else if (data.ctr < 0.025) {
        recommendations.push({ category: "COPY", headline: "Fortalecer el puente entre contenido y oferta", details: "CTR por debajo de 2.5%: el contenido genera interés pero no logra traducirlo en acción. El problema suele ser que el mensaje comercial no está integrado orgánicamente en la narrativa. Prueba: (1) mencionar el beneficio comercial en los primeros 5 segundos, (2) usar el principio de reciprocidad (entregar valor antes de pedir el clic), (3) reducir la fricción prometiendo algo inmediato." });
    }
    if (data.ctr > 0.04 && data.conversionRate < 0.02) {
        recommendations.push({ category: "COPY", headline: "Revisar la promesa post-clic: hay desconexión entre anuncio y landing", details: "El CTR es excelente (> 4%) pero la conversión es crítica (< 2%). El anuncio genera deseo de clic pero la página de destino no cumple lo prometido. Causas comunes: (1) el mensaje del anuncio no coincide con el titular de la landing, (2) la oferta no es clara inmediatamente, (3) el proceso de conversión tiene fricción. Haz una auditoría de consistencia anuncio → landing → checkout." });
    }
    if (data.roas > 0 && data.roas < 1.5 && data.ctr > 0.02) {
        recommendations.push({ category: "COPY", headline: "La oferta necesita más urgencia y valor percibido", details: "El CTR es aceptable pero el ROAS no cubre la inversión. El problema está en la oferta: precio, propuesta de valor o falta de urgencia. Prueba: (1) agregar escasez ('Solo 10 unidades disponibles'), (2) tiempo limitado ('Oferta válida hasta...'), (3) garantía ('Devuelve tu dinero si...') para reducir el riesgo percibido, (4) bonus por acción inmediata." });
    }
    if (data.conversionRate < 0.02 && data.roas < 1.5) {
        recommendations.push({ category: "COPY", headline: "Revisar el mensaje de confianza y credibilidad", details: "La conversión y el ROAS son bajos simultáneamente. El mercado no confía en la oferta o no percibe suficiente valor. Agrega elementos de prueba social: testimonios, casos de éxito, estadísticas de uso, sellos de garantía. Asegúrate de que el beneficio principal sea la primera cosa que la audiencia lea o escuche." });
    }
    if (data.cpa > 30) {
        recommendations.push({ category: "COPY", headline: "Reducir CPA optimizando el mensaje de calificación", details: "El CPA elevado sugiere que el mensaje atrae tráfico no calificado o que la oferta no convence a quienes llegan. Refina el copy para que filtre mejor la audiencia: sé más específico sobre a quién va dirigido el producto, usa lenguaje que refleje el dolor o deseo exacto de tu comprador ideal, y elimina ambigüedades." });
    }

    /* ==========================================================================
       ESTRATEGIA — ¿Qué corregir primero? ¿Qué tendría mayor impacto?
       ¿Qué hipótesis probar? ¿Qué formato replicar?
       ========================================================================== */
    if (data.engagementRate > 0.12 && data.roas > 3.0) {
        recommendations.push({ category: "ESTRATEGIA", headline: "Escalar presupuesto +20% cada 48h", details: "Engagement alto (> 12%) + ROAS alto (> 3x) = señales de creativo ganador. Escala gradualmente: incrementa presupuesto 20% cada 48 horas mientras monitoreas CPM. Si CPM sube más de 15%, pausa y rota. Crea 3 variaciones del mismo formato para extender vida útil antes de que sature." });
    }
    if (data.shares > 0.03 && data.roas > 3.0) {
        recommendations.push({ category: "ESTRATEGIA", headline: "Documentar y replicar el formato ganador", details: "Viralidad + Rentabilidad simultánea es el perfil de Winning Ad más difícil de lograr. Documenta la estructura exacta: duración, tipo de hook, transiciones, tono, CTA. Replica el mismo patrón narrativo con diferentes ángulos de mensaje para crear una familia de creativos ganadores." });
    }
    if ((states.cpm.status === 'critical' || states.cpm.status === 'bad') && data.roas < 2.0) {
        recommendations.push({ category: "ESTRATEGIA", headline: "Pausar y refrescar: fatiga de audiencia detectada", details: "CPM alto + ROAS bajo = la audiencia actual está sobreexpuesta al creativo. Pausa la campaña por 48-72h o renueva segmentación. Antes de volver a escalar, prueba: (1) nueva audiencia lookalike, (2) rotación de 3 variantes del creativo, (3) ajuste de frecuencia máxima a 1-2 por usuario." });
    }
    if (data.roas < 1.5 && data.hookRate > 0.60 && data.watchTime > 0.55) {
        recommendations.push({ category: "ESTRATEGIA", headline: "El contenido es bueno pero la oferta no convence — cambiar el mensaje comercial", details: "Las métricas de contenido son saludables (Hook > 60%, Watch Time > 55%) pero el ROAS es bajo. El producto no es el problema, el mensaje comercial sí. Hipótesis: (1) probar un descuento o promoción en el mismo video, (2) cambiar el CTA de 'Comprar' a 'Probar' o 'Descargar', (3) reposicionar el beneficio principal." });
    }
    hypotheses.sort(function(a, b) {
        var catOrder = { "Objetivo vs Realidad": 0, "Atención (Hook)": 1, "Retención": 2, "Engagement": 3, "Performance": 4, "Valor": 5, "Ideal": 6, "Escalabilidad": 7 };
        return (catOrder[a.category] || 99) - (catOrder[b.category] || 99);
    });

    const intelligentViz = generateIntelligentVisualization(data, states, contradictions, hypotheses, recommendations);

    /* --- NUEVOS MÓDULOS --- */
    var creativeScore = calculateCreativeScore(data, objective);
    var confidence = calculateConfidence(data);
    var priorities = calculatePriorities(data, states, objective);
    var funnelStage = detectFunnelStage(data, states);
    var psychMatrix = calculatePsychologicalMatrix(data, states);
    var fakeRoas = detectFakeRoas(data, states);
    var hiddenWinner = detectHiddenWinner(data, states);
    var scalability = predictScalability(data, states);

    if (fakeRoas && fakeRoas.detected) {
        recommendations.push({ category: "ESTRATEGIA", headline: "Verificar calidad del tráfico antes de escalar", details: "Se detectó posible Falso ROAS: el retorno parece alto pero las métricas creativas no lo respaldan. Sugiere que el ROAS está inflado por audiencia caliente o remarketing. Antes de escalar, segmenta por audiencia nueva vs. retargeting y compara ROAS por separado. Si el ROAS en audiencia fría es bajo, el creativo no es scalable." });
    }
    if (scalability && scalability.label === "Baja") {
        recommendations.push({ category: "ESTRATEGIA", headline: "No escalar — priorizar correcciones fundamentales primero", details: "La predicción de escalabilidad es baja. Escalar ahora multiplicaría las pérdidas. Las 2-3 métricas con peor estado en el Priority System son las que deben corregirse antes de cualquier incremento de presupuesto. Usa la sección de Prioridades para saber exactamente qué atacar primero." });
    }

    var topPriority = funnelStage.collapsedStage;
    if (topPriority === "Awareness") {
        recommendations.push({ category: "ESTRATEGIA", headline: "Prioridad #1: arreglar el hook antes de tocar cualquier otra cosa", details: "El funnel colapsa en Awareness. Ninguna optimización de copy o conversión importa si la audiencia no pasa del primer frame. Hipótesis a probar: (1) cambiar el ángulo del beneficio, (2) probar 3 aperturas diferentes en 72h, (3) testear thumbnail vs primer frame como gancho visual. No inviertas más presupuesto hasta que Hook Rate supere 55%." });
    } else if (topPriority === "Interest") {
        recommendations.push({ category: "ESTRATEGIA", headline: "Prioridad #1: reestructurar el cuerpo del video", details: "El funnel colapsa en Interest. La atención inicial se pierde en el desarrollo. Hipótesis a probar: (1) reducir duración total a la mitad, (2) introducir micro-ganchos cada 5 segundos (texto, cambio de plano, dato), (3) mover el beneficio principal a los primeros 3 segundos. La mayor palanca es ritmo narrativo." });
    } else if (topPriority === "Desire") {
        recommendations.push({ category: "ESTRATEGIA", headline: "Prioridad #1: conectar el contenido con la oferta", details: "El funnel colapsa en Desire. La audiencia consume el contenido pero no siente deseo de actuar. Hipótesis a probar: (1) integrar el CTA en la narrativa (no al final), (2) agregar prueba social dentro del video, (3) reformular el beneficio en términos de 'qué pierde si no actúa'. El problema no es atención, es motivación." });
    } else if (topPriority === "Action") {
        recommendations.push({ category: "ESTRATEGIA", headline: "Prioridad #1: optimizar el embudo de conversión (fuera del video)", details: "El funnel colapsa en Action. El creativo funciona en toda la cadena hasta la conversión. El problema está fuera del video: landing page, precio, proceso de pago. Hipótesis a probar: (1) simplificar el formulario, (2) agregar método de pago alternativo, (3) mostrar el precio más temprano. No cambiar el creativo, cambiar el embudo." });
    }

    var objectiveLabels = {
        sales: "Ventas y Performance",
        branding: "Branding y Recordación",
        viral: "Viralidad y Distribución",
        leads: "Generación de Leads",
        retencion: "Retención y Loyalty",
        awareness: "Awareness y Alcance"
    };

    var md = "";
    md += `# 📊 INFORME DE ANÁLISIS CAUSAL-PERCEPTUAL\n\n`;
    md += `**Campaña:** ${metrics.campaignName || "Sin Nombre"}  \n`;
    md += `**Empresa:** ${metrics.companyName || "Sin Empresa"}  \n`;
    md += `**Objetivo:** ${objectiveLabels[objective] || objective}  \n`;
    md += `**Fecha:** ${new Date().toLocaleDateString('es-ES')}  \n`;
    md += `**Motor:** Innova Motor Engine v2.1 — Arquitectura de 5 Capas\n\n`;
    md += `---\n\n`;

    md += `## 🏆 STRATEGIC CREATIVE SCORE: ${creativeScore.score}/100 — ${creativeScore.label}\n\n`;
    md += `${creativeScore.description}\n\n`;
    md += `**Confianza del diagnóstico:** ${confidence.label} (${confidence.score}%)\n\n`;
    md += `---\n\n`;

    if (priorities.length > 0) {
        md += `## 🎯 PRIORIDAD DE ACCIÓN\n\n`;
        md += `| # | Problema | Impacto |\n|---|---|---|\n`;
        priorities.forEach(function(p, idx) {
            md += `| ${idx + 1} | ${p.issue} | ${p.impact}/100 |\n`;
        });
        md += `\n**Top Priority:** ${priorities[0].issue} (impacto: ${priorities[0].impact}/100). ${priorities[0].description}\n\n`;
        md += `---\n\n`;
    }

    md += `## 🔻 FUNNEL PERCEPTUAL (AIDA)\n\n`;
    md += `**Diagnóstico del funnel:** ${funnelStage.diagnosis}\n\n`;
    funnelStage.stages.forEach(function(s) {
        var icon = s.active ? "✅" : "❌";
        md += `- ${icon} **${s.stage}:** ${s.label} (${s.value.toFixed(0)}%) — ${s.description}\n`;
    });
    md += `\n---\n\n`;

    md += `## 🧠 MATRIZ PSICOLÓGICA\n\n`;
    md += `${psychMatrix.diagnosis}\n\n`;
    psychMatrix.dimensions.forEach(function(d) {
        md += `- **${d.name}:** ${d.value}/100 (${d.level.label})\n`;
    });
    md += `\n---\n\n`;

    md += `## 📈 PREDICCIÓN DE ESCALABILIDAD\n\n`;
    md += `**Probabilidad de escalado rentable:** ${scalability.label} (${scalability.score}%)\n\n`;
    if (scalability.details.length > 0) {
        md += `Señales positivas: ${scalability.details.join(", ")}\n\n`;
    }
    md += `${scalability.recommendation}\n\n`;
    md += `---\n\n`;

    if (fakeRoas.detected) {
        md += `## ⚠️ ALERTA DE FALSO ROAS\n\n`;
        md += `${fakeRoas.detail}\n\n`;
        md += `---\n\n`;
    }

    if (hiddenWinner.detected) {
        md += `## 💎 GANADOR OCULTO DETECTADO\n\n`;
        md += `${hiddenWinner.detail}\n\n`;
        md += `**Acción recomendada:** ${hiddenWinner.action}\n\n`;
        md += `---\n\n`;
    }

    if (contradictions.length > 0) {
        md += `## ⚡ TENSIONES Y CONTRADICCIONES DETECTADAS\n\n`;
        contradictions.forEach(function(c) { md += `- ⚡ ${c}\n`; });
        md += `\n---\n\n`;
    }

    md += `## 📈 RESUMEN DE MÉTRICAS vs BENCHMARKS\n\n`;
    md += `| Métrica | Valor | Estado |\n|---|---|---|\n`;
    for (const key in BENCHMARKS) {
        const state = states[key];
        if (!state) continue;
        const rawValue = data[key];
        var displayVal = "";
        if (key === "cpm" || key === "cpc" || key === "cpa") {
            displayVal = rawValue.toFixed(2) + " BS";
        } else if (key === "roas") {
            displayVal = rawValue.toFixed(2) + "x";
        } else {
            displayVal = (rawValue * 100).toFixed(1) + "%";
        }
        md += `| ${BENCHMARKS[key].name} | ${displayVal} | ${state.label} |\n`;
    }
    md += `\n---\n\n`;

    md += `## 🔍 HIPÓTESIS PRINCIPALES\n\n`;
    hypotheses.forEach(function(h, idx) {
        md += `${idx + 1}. **[${h.category}] ${h.headline}**\n   ${h.details}\n\n`;
    });
    md += `---\n\n`;

    md += `## 🛠️ PLAN DE ACCIÓN RECOMENDADO\n\n`;
    recommendations.forEach(function(r, idx) {
        md += `${idx + 1}. **[${r.category}] ${r.headline}**\n   *Acción:* ${r.details}\n\n`;
    });
    md += `*Principio Rector Innova Motor: Las métricas no representan verdades absolutas, sino comportamientos perceptuales probabilísticos corporizados.*`;

    return {
        objective: objectiveLabels[objective] || objective,
        data: data,
        metricStates: states,
        contradictions: contradictions,
        hypotheses: hypotheses,
        recommendations: recommendations,
        intelligentViz: intelligentViz,
        rawAnalysisText: md,
        /* --- NUEVOS CAMPOS --- */
        creativeScore: creativeScore,
        confidence: confidence,
        priorities: priorities,
        funnelStage: funnelStage,
        psychMatrix: psychMatrix,
        fakeRoas: fakeRoas,
        hiddenWinner: hiddenWinner,
        scalability: scalability
    };
}
