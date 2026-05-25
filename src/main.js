import { setupTabs, setupMobileViewSelector, setupSidebarToggle, sanitizeInputs, DEFAULT_CAMPAIGNS } from "./ui/app.js";
import { setupStorage, loadCampaignData, loadCampaignByName } from "./ui/storage.js";
import { setupActionButtons } from "./ui/actions.js";
import { setupLiveCalculation } from "./ui/charts.js";
import { initGSAP } from "./ui/animations.js";

document.addEventListener("DOMContentLoaded", () => {
    initGSAP();
    document.getElementById("executionDate").value = new Date().toISOString().split('T')[0];
    setupTabs();
    setupMobileViewSelector();
    setupSidebarToggle();
    setupStorage();
    setupLiveCalculation();
    setupActionButtons();
    loadCampaignData(DEFAULT_CAMPAIGNS[0]);
    sanitizeInputs();
    window.loadCampaignByName = loadCampaignByName;
});
