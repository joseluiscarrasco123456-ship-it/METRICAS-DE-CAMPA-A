import { BENCHMARKS } from "../engine/benchmarks.js";

export async function exportToPowerPoint(mode, metrics, analysis, campaignName, companyName, objective, date) {
    if (typeof PptxGenJS === "undefined") {
        throw new Error("PptxGenJS no está disponible. Verifica tu conexión a internet.");
    }

    if (!metrics) {
        throw new Error("No hay metricas disponibles.");
    }

    var m = {
        hookRate: Number(metrics.hookRate) || 0,
        thumbstopRate: Number(metrics.thumbstopRate) || 0,
        views3sRate: Number(metrics.views3sRate) || 0,
        holdRate: Number(metrics.holdRate) || 0,
        watchTime: Number(metrics.watchTime) || 0,
        completionRate: Number(metrics.completionRate) || 0,
        rewatchRate: Number(metrics.rewatchRate) || 0,
        ctr: Number(metrics.ctr) || 0,
        saves: Number(metrics.saves) || 0,
        shares: Number(metrics.shares) || 0,
        engagementRate: Number(metrics.engagementRate) || 0,
        cpm: Number(metrics.cpm) || 0,
        cpc: Number(metrics.cpc) || 0,
        cpa: Number(metrics.cpa) || 0,
        roas: Number(metrics.roas) || 0,
        conversionRate: Number(metrics.conversionRate) || 0
    };

    var pptx = new PptxGenJS();
    pptx.defineLayout({ name: "CUSTOM", width: 10, height: 5.625 });
    pptx.layout = "CUSTOM";

    var C = {
        bg: "07090E", panel: "0D111C", accent: "6366F1", purple: "A855F7",
        green: "10B981", cyan: "06B6D4", amber: "F59E0B", red: "EF4444",
        white: "FFFFFF", gray: "9CA3AF", muted: "6B7280"
    };

    function state(key) {
        if (!analysis || !analysis.metricStates || !analysis.metricStates[key]) return "unknown";
        return analysis.metricStates[key].status || "unknown";
    }

    function stateLabel(s) {
        var map = { excellent: "Excelente", good: "Bueno", bad: "Malo", critical: "Critico", unknown: "Sin Datos" };
        return map[s] || "N/A";
    }

    function stateColor(s) {
        var map = { excellent: C.green, good: C.cyan, bad: C.amber, critical: C.red, unknown: C.muted };
        return map[s] || C.muted;
    }

    function addSlide() {
        var s = pptx.addSlide();
        s.background = { color: C.bg };
        return s;
    }

    function addTitle(slide, text) {
        slide.addText(text, {
            x: 0.5, y: 0.2, w: 9, h: 0.5,
            fontSize: 18, color: C.white, bold: true, fontFace: "Arial"
        });
        slide.addShape(pptx.ShapeType.rect, {
            x: 0.5, y: 0.65, w: 9, h: 0.03, fill: { color: C.accent }
        });
    }

    function addFooter(slide) {
        slide.addText("Innova Motor v2.1", {
            x: 0.5, y: 5.1, w: 9, h: 0.3,
            fontSize: 8, color: C.muted, fontFace: "Arial", align: "center"
        });
    }

    function getBenchmark(key) {
        if (BENCHMARKS && BENCHMARKS[key]) {
            var b = BENCHMARKS[key];
            return b.type === "percentage" ? b.excellent * 100 : b.excellent;
        }
        var fallbacks = { hookRate: 70, thumbstopRate: 35, views3sRate: 65, holdRate: 60, ctr: 4, saves: 5, shares: 3, engagementRate: 12 };
        return fallbacks[key] || 0;
    }

    var cover = pptx.addSlide();
    cover.background = { color: C.bg };
    cover.addShape(pptx.ShapeType.rect, { x: 0.5, y: 2.2, w: 3, h: 0.04, fill: { color: C.accent } });
    cover.addText("INNOVA MOTOR", { x: 0.5, y: 1.5, w: 9, h: 0.8, fontSize: 36, color: C.white, bold: true, fontFace: "Arial" });
    cover.addText("ANALISIS DE METRICAS PUBLICITARIAS", { x: 0.5, y: 2.4, w: 9, h: 0.5, fontSize: 16, color: C.accent, fontFace: "Arial" });
    cover.addText((campaignName || "Campaña") + " - " + (companyName || "Empresa"), { x: 0.5, y: 3.2, w: 9, h: 0.4, fontSize: 14, color: C.gray, fontFace: "Arial" });
    cover.addText("Objetivo: " + (objective || "General") + "  |  " + (date || ""), { x: 0.5, y: 3.7, w: 9, h: 0.3, fontSize: 11, color: C.muted, fontFace: "Arial" });

    var slide2 = addSlide();
    addTitle(slide2, "RESUMEN DE KPIs");
    addFooter(slide2);

    var kpis = [
        { label: "Hook Rate", value: m.hookRate + "%", s: state("hookRate") },
        { label: "Thumbstop", value: m.thumbstopRate + "%", s: state("thumbstopRate") },
        { label: "Watch Time", value: m.watchTime + "%", s: state("watchTime") },
        { label: "Completion", value: m.completionRate + "%", s: state("completionRate") },
        { label: "CTR", value: m.ctr.toFixed(2) + "%", s: state("ctr") },
        { label: "Engagement", value: m.engagementRate + "%", s: state("engagementRate") },
        { label: "CPM", value: m.cpm + " BS", s: state("cpm") },
        { label: "ROAS", value: m.roas.toFixed(2) + "x", s: state("roas") }
    ];

    kpis.forEach(function(k, i) {
        var col = i % 4, row = Math.floor(i / 4);
        var x = 0.5 + col * 2.35, y = 1.0 + row * 1.9;
        var color = stateColor(k.s);

        slide2.addShape(pptx.ShapeType.roundRect, { x: x, y: y, w: 2.15, h: 1.6, fill: { color: C.panel }, line: { color: color, width: 1.5 } });
        slide2.addText(k.label, { x: x, y: y + 0.15, w: 2.15, h: 0.3, fontSize: 10, color: C.gray, fontFace: "Arial", align: "center", bold: true });
        slide2.addText(k.value, { x: x, y: y + 0.55, w: 2.15, h: 0.55, fontSize: 24, color: color, fontFace: "Arial", align: "center", bold: true });
        slide2.addText(stateLabel(k.s), { x: x, y: y + 1.15, w: 2.15, h: 0.25, fontSize: 9, color: color, fontFace: "Arial", align: "center", bold: true });
    });

    if (mode === "full" || mode === "charts" || mode === "funnel") {
        var slide3 = addSlide();
        addTitle(slide3, "METRICAS DE ATENCION");
        addFooter(slide3);

        slide3.addChart(pptx.ChartType.bar, [
            {
                name: "Valor",
                labels: ["Thumbstop", "Hook Rate", "3s Views", "Hold Rate"],
                values: [m.thumbstopRate, m.hookRate, m.views3sRate, m.holdRate]
            },
            {
                name: "Benchmark",
                labels: ["Thumbstop", "Hook Rate", "3s Views", "Hold Rate"],
                values: [getBenchmark("thumbstopRate"), getBenchmark("hookRate"), getBenchmark("views3sRate"), getBenchmark("holdRate")]
            }
        ], {
            x: 0.5, y: 0.9, w: 9, h: 4.2,
            chartColors: [C.accent, C.cyan],
            showValue: true,
            barDir: "col",
            legendPos: "b",
            legendColor: C.gray
        });
    }

    if (mode === "full" || mode === "charts" || mode === "funnel") {
        var slide4 = addSlide();
        addTitle(slide4, "CURVA DE RETENCION");
        addFooter(slide4);

        var retLabels = ["Inicio", "1s", "3s", "25%", "50%", "75%", "100%"];
        var retValues = [
            100,
            Math.min(100, m.thumbstopRate + 10),
            m.views3sRate,
            Math.min(m.views3sRate, m.holdRate),
            Math.round(m.watchTime * 0.85),
            Math.round(m.watchTime * 0.65),
            m.completionRate
        ];

        slide4.addChart(pptx.ChartType.line, [{
            name: "Retencion %",
            labels: retLabels,
            values: retValues,
            color: C.accent
        }], {
            x: 0.5, y: 0.9, w: 9, h: 4.2,
            showValue: true,
            valAxisMaxVal: 100,
            valAxisMinVal: 0,
            legendPos: "b",
            legendColor: C.gray
        });
    }

    if (mode === "full" || mode === "charts") {
        var slide5 = addSlide();
        addTitle(slide5, "ENGAGEMENT");
        addFooter(slide5);

        slide5.addChart(pptx.ChartType.bar, [
            {
                name: "Valor",
                labels: ["CTR", "Saves", "Shares", "Engagement"],
                values: [m.ctr, m.saves, m.shares, m.engagementRate]
            },
            {
                name: "Benchmark",
                labels: ["CTR", "Saves", "Shares", "Engagement"],
                values: [getBenchmark("ctr"), getBenchmark("saves"), getBenchmark("shares"), getBenchmark("engagementRate")]
            }
        ], {
            x: 0.5, y: 0.9, w: 9, h: 4.2,
            chartColors: [C.accent, C.cyan],
            showValue: true,
            barDir: "col",
            legendPos: "b",
            legendColor: C.gray
        });
    }

    if (mode === "full" || mode === "kpi" || mode === "funnel") {
        var slide6 = addSlide();
        addTitle(slide6, "PERFORMANCE FINANCIERO");
        addFooter(slide6);

        var headerRow = [
            { text: "Metrica", options: { bold: true, color: C.white, fill: { color: C.accent } } },
            { text: "Valor", options: { bold: true, color: C.white, fill: { color: C.accent } } },
            { text: "Estado", options: { bold: true, color: C.white, fill: { color: C.accent } } }
        ];
        var dataRows = [
            ["CPM", m.cpm + " BS", stateLabel(state("cpm"))],
            ["CPC", m.cpc + " BS", stateLabel(state("cpc"))],
            ["CPA", m.cpa + " BS", stateLabel(state("cpa"))],
            ["ROAS", m.roas + "x", stateLabel(state("roas"))],
            ["Conversion", m.conversionRate + "%", stateLabel(state("conversionRate"))]
        ];

        var tableRows = [headerRow].concat(dataRows.map(function(row) {
            return row.map(function(cell) {
                return { text: cell };
            });
        }));

        slide6.addTable(tableRows, {
            x: 1.5, y: 1.2, w: 7,
            fontSize: 11, color: C.gray, fontFace: "Arial",
            border: { type: "solid", pt: 0.5, color: C.muted },
            rowH: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4],
            colW: [2.3, 2.3, 2.4]
        });
    }

    if (mode === "full" || mode === "charts") {
        var slide7 = addSlide();
        addTitle(slide7, "RADAR PERCEPTUAL");
        addFooter(slide7);

        var radLabels = ["Atencion", "Emocion", "Valor", "Viralidad", "Intencion", "Conversion", "Escalabilidad"];
        var radValues = [
            Math.min(100, Math.round((m.hookRate / getBenchmark("hookRate")) * 100)),
            Math.min(100, Math.round(((m.shares / getBenchmark("shares") + m.engagementRate / getBenchmark("engagementRate")) / 2) * 100)),
            Math.min(100, Math.round((m.saves / getBenchmark("saves")) * 100)),
            Math.min(100, Math.round(((m.shares / getBenchmark("shares") + m.rewatchRate / 20) / 2) * 100)),
            Math.min(100, Math.round((m.ctr / getBenchmark("ctr")) * 100)),
            Math.min(100, Math.round((m.conversionRate / 10) * 100)),
            Math.min(100, Math.round((m.roas / 4) * 100))
        ];

        slide7.addChart(pptx.ChartType.radar, [{
            name: "Score",
            labels: radLabels,
            values: radValues,
            color: C.accent
        }], {
            x: 1.5, y: 0.9, w: 7, h: 4.3,
            valAxisMaxVal: 100,
            valAxisMinVal: 0,
            legendPos: "b",
            legendColor: C.gray
        });
    }

    if (mode === "full" || mode === "kpi" || mode === "funnel") {
        var slide8 = addSlide();
        addTitle(slide8, "DIAGNOSTICO");
        addFooter(slide8);

        var hyps = (analysis && Array.isArray(analysis.hypotheses)) ? analysis.hypotheses : [];
        var recs = (analysis && Array.isArray(analysis.recommendations)) ? analysis.recommendations : [];

        var yPos = 0.9;

        if (analysis && analysis.intelligentViz && analysis.intelligentViz.bottleneck && analysis.intelligentViz.bottleneck.bottleneck) {
            var bn = analysis.intelligentViz.bottleneck;
            slide8.addShape(pptx.ShapeType.rect, { x: 0.5, y: yPos, w: 9, h: 0.7, fill: { color: C.red }, line: { color: C.red, width: 1 } });
            slide8.addText("CUELLO DE BOTELLA: " + bn.bottleneck.name, { x: 0.7, y: yPos + 0.05, w: 8.6, h: 0.25, fontSize: 12, color: C.white, fontFace: "Arial", bold: true });
            slide8.addText(bn.diagnosis || "", { x: 0.7, y: yPos + 0.35, w: 8.6, h: 0.3, fontSize: 9, color: C.white, fontFace: "Arial" });
            yPos += 1.0;
        }

        slide8.addText("HIPOTESIS (" + hyps.length + ")", { x: 0.5, y: yPos, w: 9, h: 0.3, fontSize: 12, color: C.accent, fontFace: "Arial", bold: true });
        yPos += 0.35;

        var maxH = Math.min(hyps.length, 4);
        for (var hi = 0; hi < maxH; hi++) {
            var h = hyps[hi];
            var hColor = h.type === "excellent" ? C.green : h.type === "critical" ? C.red : C.amber;
            var hText = (h.text || "").length > 150 ? (h.text || "").substring(0, 150) + "..." : (h.text || "");

            slide8.addShape(pptx.ShapeType.rect, { x: 0.5, y: yPos, w: 9, h: 0.6, fill: { color: C.panel }, line: { color: hColor, width: 0.75 } });
            slide8.addText((h.title || "") + " (" + (h.confidence || "") + ")", { x: 0.7, y: yPos + 0.02, w: 8.6, h: 0.22, fontSize: 10, color: hColor, fontFace: "Arial", bold: true });
            slide8.addText(hText, { x: 0.7, y: yPos + 0.28, w: 8.6, h: 0.28, fontSize: 8, color: C.gray, fontFace: "Arial" });
            yPos += 0.65;
        }

        yPos += 0.15;
        slide8.addText("RECOMENDACIONES (" + recs.length + ")", { x: 0.5, y: yPos, w: 9, h: 0.3, fontSize: 12, color: C.green, fontFace: "Arial", bold: true });
        yPos += 0.35;

        var maxR = Math.min(recs.length, 3);
        for (var ri = 0; ri < maxR; ri++) {
            var r = recs[ri];
            var rText = (r.details || "").length > 120 ? (r.details || "").substring(0, 120) : (r.details || "");

            slide8.addShape(pptx.ShapeType.rect, { x: 0.5, y: yPos, w: 9, h: 0.5, fill: { color: C.panel }, line: { color: C.green, width: 0.5 } });
            slide8.addText((ri + 1) + ". " + (r.headline || ""), { x: 0.7, y: yPos + 0.02, w: 8.6, h: 0.2, fontSize: 10, color: C.green, fontFace: "Arial", bold: true });
            slide8.addText(rText, { x: 0.7, y: yPos + 0.25, w: 8.6, h: 0.22, fontSize: 8, color: C.gray, fontFace: "Arial" });
            yPos += 0.55;
        }
    }

    var cleanedName = (campaignName || "Campaña").replace(/[^a-zA-Z0-9]/g, "_");
    await pptx.writeFile({ fileName: cleanedName + "_Analisis_InnovaMotor.pptx" });
}
