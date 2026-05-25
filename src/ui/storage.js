import { DEFAULT_CAMPAIGNS, getFormMetrics, formatNum, recalcBusinessMetrics, recalcAttentionMetrics, recalcRetentionMetrics, recalcEngagementMetrics } from "./app.js";
import { recalculateDashboard } from "./charts.js";
import { INPUT_CONFIG } from "./app.js";
import { animateCampaignList } from "./animations.js";

export function getSavedCampaigns() {
    try {
        const list = localStorage.getItem("innova_saved_campaigns");
        return list ? JSON.parse(list) : [];
    } catch (e) {
        console.error("Error al acceder a LocalStorage:", e);
        return [];
    }
}

export function saveCampaign(camp) {
    const list = getSavedCampaigns();
    const idx = list.findIndex(c => c.campaignName === camp.campaignName && c.companyName === camp.companyName);
    if (idx >= 0) {
        list[idx] = camp;
    } else {
        list.push(camp);
    }
    localStorage.setItem("innova_saved_campaigns", JSON.stringify(list));
    renderSavedCampaignList();
}

export function deleteCampaign(campName, compName) {
    let list = getSavedCampaigns();
    list = list.filter(c => !(c.campaignName === campName && c.companyName === compName));
    localStorage.setItem("innova_saved_campaigns", JSON.stringify(list));
    renderSavedCampaignList();
}

export function escapeHtml(str) {
    var div = document.createElement("div");
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}

export function renderSavedCampaignList() {
    const container = document.getElementById("campaignList");
    container.innerHTML = "";

    const saved = getSavedCampaigns();
    const allCampaigns = [...DEFAULT_CAMPAIGNS, ...saved];

    const uniqueCampaigns = [];
    const seen = new Set();
    allCampaigns.forEach(c => {
        const key = `${c.companyName}::${c.campaignName}`;
        if (!seen.has(key)) {
            seen.add(key);
            uniqueCampaigns.push(c);
        }
    });

    const fragment = document.createDocumentFragment();
    uniqueCampaigns.forEach(c => {
        const item = document.createElement("div");
        item.className = "campaign-item";
        const isDefault = DEFAULT_CAMPAIGNS.some(dc => dc.campaignName === c.campaignName && dc.companyName === c.companyName);

        const infoDiv = document.createElement("div");
        infoDiv.className = "campaign-item-info";
        infoDiv.dataset.campaignName = c.campaignName;
        infoDiv.dataset.companyName = c.companyName;
        infoDiv.innerHTML = `
            <div class="campaign-item-name">${escapeHtml(c.campaignName)}</div>
            <div class="campaign-item-meta">${escapeHtml(c.companyName)} | ${isDefault ? 'Fila Sistema' : 'Guardado Local'}</div>
        `;
        item.appendChild(infoDiv);

        if (!isDefault) {
            const deleteBtn = document.createElement("button");
            deleteBtn.className = "campaign-item-delete";
            deleteBtn.dataset.campaignName = c.campaignName;
            deleteBtn.dataset.companyName = c.companyName;
            deleteBtn.textContent = "🗑️";
            deleteBtn.setAttribute("aria-label", `Eliminar campaña ${c.campaignName}`);
            item.appendChild(deleteBtn);
        }

        fragment.appendChild(item);
    });
    container.appendChild(fragment);
    animateCampaignList(container);
}

export function loadCampaignByName(campName, compName) {
    const saved = getSavedCampaigns();
    const allCampaigns = [...DEFAULT_CAMPAIGNS, ...saved];
    const camp = allCampaigns.find(c => c.campaignName === campName && c.companyName === compName);
    if (camp) loadCampaignData(camp, true);
}



export function loadCampaignData(camp, runAnalysis = false) {
    document.getElementById("campaignName").value = camp.campaignName;
    document.getElementById("companyName").value = camp.companyName;
    document.getElementById("executionDate").value = camp.executionDate || new Date().toISOString().split('T')[0];
    document.getElementById("campaignObjective").value = camp.objective || "sales";

    var hasRawInputs = false;
    var rawKeys = ["gasto", "clicks", "conversiones", "ingresos", "impresiones"];
    var engRawKeys = ["likesCount", "commentsCount", "savesCount", "sharesCount", "viewsCount"];
    var retRawKeys = ["videoDurationSeconds", "avgWatchSeconds", "totalViews", "completedViews", "totalWatchTimeSeconds"];
    var attRawKeys = ["views3s", "plays"];
    for (const key in camp.metrics) {
        const input = document.getElementById(`input_${key}`);
        if (input) {
            var cfg = INPUT_CONFIG[key];
            var dec = cfg && cfg.step && cfg.step < 1 ? String(cfg.step).split('.')[1].length : 0;
            input.value = formatNum(camp.metrics[key], dec);
        }
        if (key === "gasto") hasRawInputs = true;
    }

    function setDefault(key) {
        var input = document.getElementById("input_" + key);
        if (!input) return;
        var cfg = INPUT_CONFIG[key];
        var dec = cfg && cfg.step && cfg.step < 1 ? String(cfg.step).split('.')[1].length : 0;
        if (camp.metrics[key] === undefined || camp.metrics[key] === null) {
            input.value = cfg ? formatNum(cfg.default, dec) : "0";
        }
    }

    if (hasRawInputs) {
        rawKeys.forEach(setDefault);
        engRawKeys.forEach(setDefault);
        retRawKeys.forEach(setDefault);
        attRawKeys.forEach(setDefault);
        recalcBusinessMetrics();
        recalcAttentionMetrics();
        recalcRetentionMetrics();
        recalcEngagementMetrics();
    } else {
        rawKeys.forEach(function(k) {
            var input = document.getElementById("input_" + k);
            if (input) input.value = "0";
        });
        engRawKeys.forEach(setDefault);
        retRawKeys.forEach(setDefault);
        attRawKeys.forEach(setDefault);
        recalcAttentionMetrics();
        recalcRetentionMetrics();
    }

    const campaignName = document.getElementById("campaignName").value || "Sin Nombre";
    const companyName = document.getElementById("companyName").value || "Sin Empresa";
    document.getElementById("headerDisplayCampaign").innerText = `ANÁLISIS DE CAMPAÑA: ${campaignName} (${companyName})`;

    if (runAnalysis) recalculateDashboard();
}

export function setupStorage() {
    renderSavedCampaignList();

    const container = document.getElementById("campaignList");
    container.addEventListener("click", (e) => {
        const infoDiv = e.target.closest(".campaign-item-info");
        if (infoDiv) {
            const name = infoDiv.dataset.campaignName;
            const company = infoDiv.dataset.companyName;
            loadCampaignByName(name, company);
            return;
        }
        const deleteBtn = e.target.closest(".campaign-item-delete");
        if (deleteBtn) {
            const name = deleteBtn.dataset.campaignName;
            const company = deleteBtn.dataset.companyName;
            if (confirm(`¿Estás seguro de eliminar la campaña "${name}" de ${company}?`)) {
                deleteCampaign(name, company);
            }
        }
    });
}
