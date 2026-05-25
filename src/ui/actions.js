import { recalculateDashboard, getCurrentAnalysisResult, resetCurrentAnalysisResult } from "./charts.js";
import { saveCampaign } from "./storage.js";
import { getFormMetrics, formatNum, sanitizeInputs, recalcBusinessMetrics, recalcEngagementMetrics, INPUT_CONFIG } from "./app.js";
import { BENCHMARKS } from "../engine/benchmarks.js";
import { exportCampaignToExcel } from "../exports/excel.js";
import { exportToPowerPoint } from "../exports/pptx.js";
import { initGSAP, animateOverlay, animateOverlayHide, animateExportModal } from "./animations.js";

export function setupActionButtons() {
    document.getElementById("btnGenerateAnalysis").addEventListener("click", async () => {
        const validationErrors = sanitizeInputs();
        if (validationErrors.length > 0) {
            alert("Se corrigieron los siguientes valores:\n\n" + validationErrors.join("\n"));
        }

        const btn = document.getElementById("btnGenerateAnalysis");
        const overlay = document.getElementById("analysisOverlay");
        const overlayText = document.getElementById("analysisOverlayText");
        const overlaySub = document.getElementById("analysisOverlaySub");
        const progressFill = document.getElementById("analysisProgressFill");

        btn.classList.add("processing");
        btn.innerText = "⏳ Analizando...";

        overlay.style.display = "flex";
        animateOverlay(overlay);
        requestAnimationFrame(() => progressFill.classList.add("active"));

        const steps = [
            { text: "Validando métricas de entrada...", sub: "Verificando integridad de datos", progress: 15, delay: 300 },
            { text: "Ejecutando motor causal-perceptual...", sub: "Aplicando 20 reglas de comportamiento", progress: 35, delay: 500 },
            { text: "Calculando embudo de caída...", sub: "Detectando cuellos de botella", progress: 50, delay: 400 },
            { text: "Generando visualizaciones inteligentes...", sub: "12 capas de análisis visual", progress: 70, delay: 500 },
            { text: "Procesando hipótesis probabilísticas...", sub: "Correlacionando métricas cruzadas", progress: 85, delay: 400 },
            { text: "Compilando plan de acción...", sub: "Generando recomendaciones accionables", progress: 100, delay: 300 }
        ];

        for (const step of steps) {
            await new Promise(resolve => setTimeout(resolve, step.delay));
            overlayText.textContent = step.text;
            overlaySub.textContent = step.sub;
            progressFill.style.width = step.progress + "%";
        }

        await new Promise(resolve => setTimeout(resolve, 200));
        try {
            recalculateDashboard();
        } catch (e) {
            console.error("Error en recalculateDashboard:", e);
        }

        await new Promise(resolve => setTimeout(resolve, 300));
        animateOverlayHide(overlay);
        setTimeout(() => {
            progressFill.style.width = "0%";
            progressFill.classList.remove("active");
            btn.classList.remove("processing");
            btn.innerText = "GENERAR ANÁLISIS";

            const firstPanel = document.querySelector(".intelligent-viz-panel");
            if (firstPanel) firstPanel.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 200);
    });

    document.getElementById("btnSaveCampaign").addEventListener("click", () => {
        const campaignName = document.getElementById("campaignName").value.trim();
        const companyName = document.getElementById("companyName").value.trim();

        if (!campaignName || !companyName) {
            alert("Por favor, ingresa el Nombre de la Campaña y de la Empresa para guardar.");
            return;
        }

        const camp = {
            campaignName, companyName,
            executionDate: document.getElementById("executionDate").value,
            objective: document.getElementById("campaignObjective").value,
            metrics: getFormMetrics()
        };

        saveCampaign(camp);
        alert(`Campaña "${campaignName}" guardada con éxito en tu navegador.`);
    });

    document.getElementById("btnClearForm").addEventListener("click", () => {
        if (confirm("¿Estás seguro de limpiar todos los datos del formulario?")) {
            document.getElementById("campaignName").value = "";
            document.getElementById("companyName").value = "";
            document.getElementById("executionDate").value = new Date().toISOString().split('T')[0];
            document.getElementById("campaignObjective").value = "sales";

            for (const [key, config] of Object.entries(INPUT_CONFIG)) {
                const input = document.getElementById(`input_${key}`);
                if (input) {
                    var dec = config.step && config.step < 1 ? String(config.step).split('.')[1].length : 0;
                    input.value = formatNum(config.default, dec);
                }
            }
            recalcBusinessMetrics();
            recalcEngagementMetrics();

            const noAnalysisState = document.getElementById("noAnalysisState");
            if (noAnalysisState) noAnalysisState.style.display = "block";

            document.querySelectorAll(".intelligent-viz-panel").forEach(panel => panel.classList.remove("visible"));
            document.getElementById("headerDisplayCampaign").innerText = "ANÁLISIS DE CAMPAÑA: Sin Nombre (Sin Empresa)";
            document.getElementById("ribbonHookRate").innerText = "0.0%";
            document.getElementById("ribbonWatchTime").innerText = "0.0%";
            document.getElementById("ribbonCTR").innerText = "0.00%";
            document.getElementById("ribbonROAS").innerText = "0.00%";
            ["ribbonHookStatus", "ribbonWatchStatus", "ribbonCTRStatus", "ribbonROASStatus"].forEach(id => {
                const el = document.getElementById(id);
                el.innerText = "—";
                el.className = "summary-card-status";
            });

            for (const key in BENCHMARKS) {
                const badge = document.getElementById(`badge_${key}`);
                if (badge) {
                    badge.innerText = "Sin Datos";
                    badge.className = "metric-card-badge metric-badge-bad";
                }
            }

        var copyEl = document.getElementById("txtCopyableReport");
        if (copyEl) copyEl.value = "";
        resetCurrentAnalysisResult();
        }
    });

    var btnCopy = document.getElementById("btnCopyReport");
    if (btnCopy) {
        btnCopy.addEventListener("click", async () => {
            const textarea = document.getElementById("txtCopyableReport");
            if (!textarea) return;
            textarea.select();
            textarea.setSelectionRange(0, 99999);

            try {
                await navigator.clipboard.writeText(textarea.value);
                alert("¡Reporte copiado al portapapeles con éxito!");
            } catch (err) {
                document.execCommand("copy");
                alert("¡Reporte copiado al portapapeles con éxito (fallback)!");
            }
        });
    }

    document.getElementById("btnExportExcel").addEventListener("click", async () => {
        if (typeof ExcelJS === "undefined") {
            alert("La librería ExcelJS no se cargó. Verifica tu conexión a internet y recarga la página.");
            return;
        }

        const analysis = getCurrentAnalysisResult();
        if (!analysis) {
            alert("Primero genera un análisis con el botón 'Generar Análisis'.");
            return;
        }

        const campaignName = document.getElementById("campaignName").value || "Sin Nombre";
        const companyName = document.getElementById("companyName").value || "Sin Empresa";
        const executionDate = document.getElementById("executionDate").value || new Date().toLocaleDateString('es-ES');
        const objectiveLabel = analysis.objective;
        const metrics = getFormMetrics();

        const btn = document.getElementById("btnExportExcel");
        const originalText = btn.innerText;
        btn.innerText = "⏳ Generando...";
        btn.disabled = true;

        try {
            await exportCampaignToExcel(campaignName, companyName, executionDate, objectiveLabel, metrics, analysis);
        } catch (e) {
            console.error("Excel export error:", e);
            alert("Ocurrió un error al generar el archivo de Excel: " + e.message);
        } finally {
            btn.innerText = originalText;
            btn.disabled = false;
        }
    });

    document.getElementById("btnExportPPTX").addEventListener("click", () => {
        if (!getCurrentAnalysisResult()) {
            alert("Primero genera un análisis con el botón 'Generar Análisis'.");
            return;
        }
        const modal = document.getElementById("exportModal");
        modal.style.display = "flex";
        animateExportModal(modal);
    });

    document.getElementById("btnCloseExportModal").addEventListener("click", () => {
        const modal = document.getElementById("exportModal");
        modal.classList.remove("active");
        setTimeout(() => modal.style.display = "none", 300);
    });

    document.getElementById("exportModal").addEventListener("click", (e) => {
        if (e.target === document.getElementById("exportModal")) {
            document.getElementById("btnCloseExportModal").click();
        }
    });

    document.getElementById("btnExportFullPPTX").addEventListener("click", async () => { await generatePPTX("full"); });
    document.getElementById("btnExportChartsPPTX").addEventListener("click", async () => { await generatePPTX("charts"); });
    document.getElementById("btnExportKPIPPTX").addEventListener("click", async () => { await generatePPTX("kpi"); });
    document.getElementById("btnExportFunnelPPTX").addEventListener("click", async () => { await generatePPTX("funnel"); });
}

async function generatePPTX(mode) {
    if (typeof PptxGenJS === "undefined") {
        alert("La librería PptxGenJS no se cargó. Verifica tu conexión a internet y recarga la página.");
        return;
    }

    const analysis = getCurrentAnalysisResult();
    if (!analysis) {
        alert("Primero genera un análisis con el botón 'Generar Análisis'.");
        return;
    }

    const campaignName = document.getElementById("campaignName").value || "Campaña";
    const companyName = document.getElementById("companyName").value || "Empresa";
    const executionDate = document.getElementById("executionDate").value || new Date().toLocaleDateString('es-ES');
    const objective = document.getElementById("campaignObjective");
    const objectiveText = objective.options[objective.selectedIndex].text;
    const metrics = getFormMetrics();

    const modal = document.getElementById("exportModal");
    modal.classList.remove("active");
    setTimeout(() => modal.style.display = "none", 300);

    const overlay = document.getElementById("analysisOverlay");
    const overlayText = document.getElementById("analysisOverlayText");
    const overlaySub = document.getElementById("analysisOverlaySub");
    const progressFill = document.getElementById("analysisProgressFill");

    overlay.style.display = "flex";
    requestAnimationFrame(() => {
        overlay.classList.add("active");
        progressFill.classList.add("active");
    });
    overlayText.textContent = "Generando presentación PowerPoint...";
    overlaySub.textContent = "Creando gráficos nativos editables";
    progressFill.style.width = "50%";

    try {
        await exportToPowerPoint(mode, metrics, analysis, campaignName, companyName, objectiveText, executionDate);
        progressFill.style.width = "100%";
    } catch (err) {
        console.error("PowerPoint export error:", err);
        alert("Error al generar PowerPoint: " + err.message);
    }

    await new Promise(r => setTimeout(r, 500));
    overlay.classList.remove("active");
    setTimeout(() => {
        overlay.style.display = "none";
        progressFill.style.width = "0%";
        progressFill.classList.remove("active");
    }, 300);
}
