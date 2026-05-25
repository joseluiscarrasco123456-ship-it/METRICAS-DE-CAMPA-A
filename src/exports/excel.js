import { BENCHMARKS } from "../engine/benchmarks.js";

export async function exportCampaignToExcel(campaignName, companyName, executionDate, objectiveLabel, inputMetrics, analysis) {
    if (typeof ExcelJS === "undefined") {
        alert("La librería ExcelJS no se ha cargado todavía. Por favor, revisa tu conexión a internet o recarga la página.");
        return;
    }

    const workbook = new ExcelJS.Workbook();

    workbook.creator = "Innova Motor Engine";
    workbook.lastModifiedBy = "Innova Motor";
    workbook.created = new Date();
    workbook.modified = new Date();

    const ws = workbook.addWorksheet("Dashboard & Métricas");
    ws.views = [{ showGridLines: true }];

    const colors = {
        primaryNavy: "1e293b",
        textWhite: "ffffff",
        excellent: "d1fae5",
        excellentText: "065f46",
        good: "dbeafe",
        goodText: "1e40af",
        bad: "fef3c7",
        badText: "92400e",
        critical: "fee2e2",
        criticalText: "991b1b",
        lightGray: "f8fafc",
        borderGray: "cbd5e1"
    };

    ws.mergeCells("A2:F2");
    const titleCell = ws.getCell("A2");
    titleCell.value = "INNOVA MOTOR — ANALIZADOR DE COMPORTAMIENTO CREATIVO";
    titleCell.font = { name: "Arial", size: 16, bold: true, color: { argb: colors.textWhite } };
    titleCell.alignment = { vertical: "middle", horizontal: "center" };
    titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: colors.primaryNavy } };
    ws.getRow(2).height = 40;

    ws.getCell("A4").value = "Empresa:";
    ws.getCell("B4").value = companyName;
    ws.getCell("A5").value = "Campaña:";
    ws.getCell("B5").value = campaignName;
    ws.getCell("A6").value = "Objetivo:";
    ws.getCell("B6").value = objectiveLabel;
    ws.getCell("D4").value = "Fecha de Ejecución:";
    ws.getCell("E4").value = executionDate;
    ws.getCell("D5").value = "Motor Analítico:";
    ws.getCell("E5").value = "Innova Motor v2.1 (Probabilístico)";

    ["A4", "A5", "A6", "D4", "D5"].forEach(ref => {
        const cell = ws.getCell(ref);
        cell.font = { name: "Arial", size: 10, bold: true, color: { argb: "475569" } };
        cell.alignment = { horizontal: "right" };
    });
    ["B4", "B5", "B6", "E4", "E5"].forEach(ref => {
        const cell = ws.getCell(ref);
        cell.font = { name: "Arial", size: 10, bold: false };
        cell.alignment = { horizontal: "left" };
    });

    ws.getRow(4).height = 20;
    ws.getRow(5).height = 20;
    ws.getRow(6).height = 20;

    const headers = ["Segmento", "Métrica", "Valor Ingresado", "Estado", "Significado / Comportamiento Humano", "Benchmarks Referenciales"];
    ws.getRow(8).values = headers;
    ws.getRow(8).height = 28;

    headers.forEach((h, idx) => {
        const cell = ws.getCell(8, idx + 1);
        cell.font = { name: "Arial", size: 10, bold: true, color: { argb: colors.textWhite } };
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "334155" } };
        cell.alignment = { vertical: "middle", horizontal: "center" };
    });

    const segmentsMapping = [
        { segment: "1. ATENCIÓN (HOOK)", keys: ["hookRate", "thumbstopRate", "views3sRate", "holdRate"] },
        { segment: "2. RETENCIÓN", keys: ["watchTime", "completionRate", "rewatchRate"] },
        { segment: "3. ENGAGEMENT", keys: ["ctr", "saves", "shares", "engagementRate"] },
        { segment: "4. PERFORMANCE", keys: ["cpm", "cpc", "cpa", "roas", "conversionRate"] }
    ];

    let currentRow = 9;

    segmentsMapping.forEach(seg => {
        seg.keys.forEach((key, keyIdx) => {
            const rowValues = [];
            const config = BENCHMARKS[key];
            const state = analysis.metricStates[key];
            const rawVal = inputMetrics[key];

            rowValues[1] = keyIdx === 0 ? seg.segment : "";
            rowValues[2] = config.name;

            let formattedVal = rawVal;
            if (config.type === "percentage") {
                formattedVal = rawVal / 100;
            } else {
                formattedVal = parseFloat(rawVal);
            }
            rowValues[3] = formattedVal;
            rowValues[4] = state.label;
            rowValues[5] = config.meaning;

            let refText = "";
            if (config.type === "percentage") {
                if (config.inverse) {
                    refText = `Exc: <= ${config.excellent*100}%, Bueno: ${(config.good[0]*100)}-${(config.good[1]*100)}%, Crítico: > ${(config.critical*100)}%`;
                } else {
                    refText = `Exc: >= ${(config.excellent*100)}%, Bueno: ${(config.good[0]*100)}-${(config.good[1]*100)}%, Crítico: < ${(config.critical*100)}%`;
                }
            } else if (config.type === "currency") {
                if (config.inverse) {
                    refText = `Exc: <= ${config.excellent}, Bueno: ${config.good[0]}-${config.good[1]}, Crítico: > ${config.critical}`;
                } else {
                    refText = `Exc: >= ${config.excellent}, Bueno: ${config.good[0]}-${config.good[1]}, Crítico: < ${config.critical}`;
                }
            } else {
                refText = `Exc: >= ${config.excellent}, Bueno: ${config.good[0]}-${config.good[1]}, Crítico: < ${config.critical}`;
            }
            rowValues[6] = refText;

            ws.getRow(currentRow).values = rowValues;
            ws.getRow(currentRow).height = 24;

            ws.getCell(`A${currentRow}`).font = { name: "Arial", size: 10, bold: true, color: { argb: "1e293b" } };
            ws.getCell(`A${currentRow}`).alignment = { vertical: "middle", horizontal: "left" };

            ws.getCell(`B${currentRow}`).font = { name: "Arial", size: 10, bold: true };
            ws.getCell(`B${currentRow}`).alignment = { vertical: "middle", horizontal: "left" };

            const valCell = ws.getCell(`C${currentRow}`);
            valCell.alignment = { vertical: "middle", horizontal: "right" };
            valCell.font = { name: "Arial", size: 10, bold: true };
            if (config.type === "percentage") {
                valCell.numberFormat = "0.0%";
            } else if (config.type === "currency") {
                valCell.numberFormat = "$#,##0.00";
            } else {
                valCell.numberFormat = "0.00";
            }

            const statusCell = ws.getCell(`D${currentRow}`);
            statusCell.alignment = { vertical: "middle", horizontal: "center" };

            let statusColors = { bg: "ffffff", txt: "000000" };
            if (state.status === "excellent") {
                statusColors = { bg: colors.excellent, txt: colors.excellentText };
            } else if (state.status === "good") {
                statusColors = { bg: colors.good, txt: colors.goodText };
            } else if (state.status === "bad") {
                statusColors = { bg: colors.bad, txt: colors.badText };
            } else if (state.status === "critical") {
                statusColors = { bg: colors.critical, txt: colors.criticalText };
            }

            statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: statusColors.bg } };
            statusCell.font = { name: "Arial", size: 10, bold: true, color: { argb: statusColors.txt } };

            ws.getCell(`E${currentRow}`).font = { name: "Arial", size: 9, italic: true, color: { argb: "475569" } };
            ws.getCell(`E${currentRow}`).alignment = { vertical: "middle", wrapText: true };
            ws.getCell(`F${currentRow}`).font = { name: "Arial", size: 8, color: { argb: "64748b" } };
            ws.getCell(`F${currentRow}`).alignment = { vertical: "middle", horizontal: "center" };

            for (let c = 1; c <= 6; c++) {
                ws.getCell(currentRow, c).border = {
                    bottom: { style: "thin", color: { argb: colors.borderGray } },
                    left: { style: "thin", color: { argb: colors.borderGray } },
                    right: { style: "thin", color: { argb: colors.borderGray } },
                    top: { style: "thin", color: { argb: colors.borderGray } }
                };
            }

            currentRow++;
        });

        ws.getRow(currentRow).height = 12;
        currentRow++;
    });

    ws.getColumn(1).width = 24;
    ws.getColumn(2).width = 22;
    ws.getColumn(3).width = 16;
    ws.getColumn(4).width = 14;
    ws.getColumn(5).width = 46;
    ws.getColumn(6).width = 30;

    const ws2 = workbook.addWorksheet("Diagnóstico & Plan de Acción");
    ws2.views = [{ showGridLines: true }];

    ws2.mergeCells("A2:D2");
    const titleCell2 = ws2.getCell("A2");
    titleCell2.value = "INFORME DE HIPÓTESIS PUBLICITARIAS Y RECOMENDACIONES";
    titleCell2.font = { name: "Arial", size: 14, bold: true, color: { argb: colors.textWhite } };
    titleCell2.alignment = { vertical: "middle", horizontal: "center" };
    titleCell2.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "0f172a" } };
    ws2.getRow(2).height = 36;

    ws2.getCell("A4").value = "Campaña:";
    ws2.getCell("B4").value = campaignName;
    ws2.getCell("A4").font = { name: "Arial", size: 10, bold: true };
    ws2.getCell("C4").value = "Objetivo Publicitario:";
    ws2.getCell("D4").value = objectiveLabel;
    ws2.getCell("C4").font = { name: "Arial", size: 10, bold: true };

    let currentAnalysRow = 6;

    if (analysis.contradictions.length > 0) {
        ws2.mergeCells(`A${currentAnalysRow}:D${currentAnalysRow}`);
        const cHeader = ws2.getCell(`A${currentAnalysRow}`);
        cHeader.value = "⚡ TENSIONES Y CONTRADICCIONES DETECTADAS";
        cHeader.font = { name: "Arial", size: 11, bold: true, color: { argb: "991b1b" } };
        cHeader.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "fee2e2" } };
        cHeader.alignment = { vertical: "middle" };
        ws2.getRow(currentAnalysRow).height = 24;
        currentAnalysRow += 2;

        analysis.contradictions.forEach(c => {
            ws2.getCell(`A${currentAnalysRow}`).value = c.title;
            ws2.getCell(`A${currentAnalysRow}`).font = { name: "Arial", size: 10, bold: true, color: { argb: "b91c1c" } };
            ws2.getCell(`D${currentAnalysRow}`).value = `Confianza: ${c.confidence}`;
            ws2.getCell(`D${currentAnalysRow}`).font = { name: "Arial", size: 9, bold: true, italic: true };
            ws2.getCell(`D${currentAnalysRow}`).alignment = { horizontal: "right" };
            currentAnalysRow++;

            ws2.mergeCells(`A${currentAnalysRow}:D${currentAnalysRow}`);
            const textCell = ws2.getCell(`A${currentAnalysRow}`);
            textCell.value = `Análisis: ${c.text}\nEvidencia: ${c.evidence}`;
            textCell.alignment = { wrapText: true, vertical: "top" };
            textCell.font = { name: "Arial", size: 9.5 };
            ws2.getRow(currentAnalysRow).height = 36;
            currentAnalysRow += 2;
        });
    }

    ws2.mergeCells(`A${currentAnalysRow}:D${currentAnalysRow}`);
    const hHeader = ws2.getCell(`A${currentAnalysRow}`);
    hHeader.value = "🧠 HIPÓTESIS PERCEPTUALES (REGLAS DE COMPORTAMIENTO HUMANO)";
    hHeader.font = { name: "Arial", size: 11, bold: true, color: { argb: "1e3a8a" } };
    hHeader.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "dbeafe" } };
    hHeader.alignment = { vertical: "middle" };
    ws2.getRow(currentAnalysRow).height = 24;
    currentAnalysRow += 2;

    analysis.hypotheses.forEach((h, idx) => {
        ws2.getCell(`A${currentAnalysRow}`).value = `Hipótesis #${idx + 1}: ${h.title}`;
        ws2.getCell(`A${currentAnalysRow}`).font = { name: "Arial", size: 10, bold: true, color: { argb: "1d4ed8" } };
        ws2.getCell(`D${currentAnalysRow}`).value = `Confianza: ${h.confidence || 'Media'}`;
        ws2.getCell(`D${currentAnalysRow}`).font = { name: "Arial", size: 9, bold: true };
        ws2.getCell(`D${currentAnalysRow}`).alignment = { horizontal: "right" };
        currentAnalysRow++;

        let perceptualText = `Señal: ${h.text}\nEvidencia: ${h.evidence}`;
        if (h.perception) perceptualText += `\n¿Qué percibió la audiencia?: ${h.perception}`;
        if (h.why) perceptualText += `\n¿Por qué reaccionó así?: ${h.why}`;
        if (h.businessImpact) perceptualText += `\n¿Cómo impacta el negocio?: ${h.businessImpact}`;
        if (h.whatToChange) perceptualText += `\n¿Qué debe cambiarse?: ${h.whatToChange}`;
        if (h.whatToExperiment) perceptualText += `\n¿Qué experimentar después?: ${h.whatToExperiment}`;

        ws2.mergeCells(`A${currentAnalysRow}:D${currentAnalysRow}`);
        const textCell = ws2.getCell(`A${currentAnalysRow}`);
        textCell.value = perceptualText;
        textCell.alignment = { wrapText: true, vertical: "top" };
        textCell.font = { name: "Arial", size: 9.5 };
        ws2.getRow(currentAnalysRow).height = 50;
        currentAnalysRow += 2;
    });

    ws2.mergeCells(`A${currentAnalysRow}:D${currentAnalysRow}`);
    const rHeader = ws2.getCell(`A${currentAnalysRow}`);
    rHeader.value = "🛠️ PLAN DE ACCIÓN RECOMENDADO (RECOMENDACIONES ACCIONABLES)";
    rHeader.font = { name: "Arial", size: 11, bold: true, color: { argb: "065f46" } };
    rHeader.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "d1fae5" } };
    rHeader.alignment = { vertical: "middle" };
    ws2.getRow(currentAnalysRow).height = 24;
    currentAnalysRow += 2;

    analysis.recommendations.forEach((r, idx) => {
        ws2.getCell(`A${currentAnalysRow}`).value = `${idx + 1}. [${r.category}] ${r.headline}`;
        ws2.getCell(`A${currentAnalysRow}`).font = { name: "Arial", size: 10, bold: true, color: { argb: "047857" } };
        currentAnalysRow++;

        ws2.mergeCells(`A${currentAnalysRow}:D${currentAnalysRow}`);
        const detailsCell = ws2.getCell(`A${currentAnalysRow}`);
        detailsCell.value = `Acción Concreta: ${r.details}`;
        detailsCell.alignment = { wrapText: true, vertical: "top" };
        detailsCell.font = { name: "Arial", size: 9.5, italic: true };
        ws2.getRow(currentAnalysRow).height = 28;
        currentAnalysRow += 2;
    });

    ws2.getColumn(1).width = 30;
    ws2.getColumn(2).width = 30;
    ws2.getColumn(3).width = 25;
    ws2.getColumn(4).width = 25;

    const buffer = await workbook.xlsx.writeBuffer();

    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);

    const cleanedCompany = companyName.replace(/[^a-zA-Z0-9]/g, "_");
    const cleanedCampaign = campaignName.replace(/[^a-zA-Z0-9]/g, "_");
    link.download = `${cleanedCompany}_${cleanedCampaign}_Reporte_Analisis.xlsx`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
