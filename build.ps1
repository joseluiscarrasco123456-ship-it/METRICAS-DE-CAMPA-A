$src = "C:\Users\JOSE LUIS CARRASCO\.gemini\antigravity\scratch\marketing-metrics-dashboard"

# Ordered files with their local exports (names to expose on Innova) and import mappings
$files = @(
    @{
        path = "src/engine/benchmarks.js"
        exports = @("BENCHMARKS", "getMetricStatus")
        imports = @{}
    }
    @{
        path = "src/engine/patterns.js"
        exports = @("detectPatterns", "detectBottleneck", "generateRetentionCurve", "generateStrategicAlerts", "getPerceptualReadings", "generatePerceptualIntelligence", "generateAttentionAnalysis", "generateIntelligentVisualization", "getActionForPattern")
        imports = @{ "BENCHMARKS" = "BENCHMARKS"; "getMetricStatus" = "getMetricStatus" }
    }
    @{
        path = "src/engine/analyzer.js"
        exports = @("analyzeCampaignMetrics")
        imports = @{ "BENCHMARKS" = "BENCHMARKS"; "getMetricStatus" = "getMetricStatus";
                     "detectPatterns" = "detectPatterns"; "detectBottleneck" = "detectBottleneck";
                     "generateRetentionCurve" = "generateRetentionCurve"; "generateStrategicAlerts" = "generateStrategicAlerts";
                     "getPerceptualReadings" = "getPerceptualReadings"; "generatePerceptualIntelligence" = "generatePerceptualIntelligence";
                     "generateAttentionAnalysis" = "generateAttentionAnalysis"; "generateIntelligentVisualization" = "generateIntelligentVisualization" }
    }
    @{
        path = "src/ui/app.js"
        exports = @("INPUT_CONFIG", "DEFAULT_CAMPAIGNS", "formatNum", "parseFormattedNum", "escapeHtml",
                    "recalcBusinessMetrics", "recalcEngagementMetrics", "recalcAttentionMetrics",
                    "recalcRetentionMetrics", "classifyRewatch", "getFormMetrics", "validateInput",
                    "sanitizeInputs", "setupTabs", "setupMobileViewSelector", "setupSidebarToggle")
        imports = @{ "BENCHMARKS" = "BENCHMARKS"; "animateTabSwitch" = "animateTabSwitch" }
    }
    @{
        path = "src/ui/animations.js"
        exports = @("initGSAP", "animatePanelStagger", "animateSVGDraw", "animateScaleIn", "animateFadeUp",
                    "animateFadeLeft", "animateBarGrow", "animateRingDraw", "animateRingDrawSVG",
                    "animateStaggeredChildren", "animateCountUp", "animateCountUpText",
                    "animateTabSwitch", "animateTimeline",
                    "animateCausalFlow", "animateHeatmap", "animateRetentionCurve", "animateStorytellingCurve",
                    "animateIntentionMap", "animateViralityProfit", "animatePerceptualRadar",
                    "animateEmotionalIntensity", "animateCreativeFatigue", "animateAlgorithmEfficiency",
                    "animateCreativeScore", "animateScalability", "animatePriorities",
                    "animatePsychMatrix", "animateFunnelAida", "animateFauxRoas",
                    "animateBottleneck", "animateAlerts", "animateReadings", "animatePatterns",
                    "animateHypotheses", "animateRecommendations", "animatePerceptualIntelligence",
                    "animateAttentionAnalysis", "animateContradictions",
                    "animateSummaryRibbonValue", "animateResultsCard", "animateCampaignList",
                    "animateOverlay", "animateOverlayHide", "animateExportModal")
        imports = @{}
    }
    @{
        path = "src/ui/charts.js"
        exports = @("getCurrentAnalysisResult", "setCurrentAnalysisResult", "resetCurrentAnalysisResult",
                    "updateSummaryRibbon", "recalculateDashboard", "setupLiveCalculation")
        imports = @{ "BENCHMARKS" = "BENCHMARKS"; "getActionForPattern" = "getActionForPattern";
                     "analyzeCampaignMetrics" = "analyzeCampaignMetrics";
                     "getFormMetrics" = "getFormMetrics"; "formatNum" = "formatNum";
                     "parseFormattedNum" = "parseFormattedNum"; "sanitizeInputs" = "sanitizeInputs";
                     "recalcBusinessMetrics" = "recalcBusinessMetrics"; "recalcAttentionMetrics" = "recalcAttentionMetrics";
                     "recalcRetentionMetrics" = "recalcRetentionMetrics"; "recalcEngagementMetrics" = "recalcEngagementMetrics";
                     "initGSAP" = "initGSAP"; "animateCausalFlow" = "animateCausalFlow";
                     "animateHeatmap" = "animateHeatmap"; "animateRetentionCurve" = "animateRetentionCurve";
                     "animateStorytellingCurve" = "animateStorytellingCurve"; "animateIntentionMap" = "animateIntentionMap";
                     "animateViralityProfit" = "animateViralityProfit"; "animatePerceptualRadar" = "animatePerceptualRadar";
                     "animateEmotionalIntensity" = "animateEmotionalIntensity";
                     "animateCreativeFatigue" = "animateCreativeFatigue";
                     "animateAlgorithmEfficiency" = "animateAlgorithmEfficiency";
                     "animateCreativeScore" = "animateCreativeScore"; "animateScalability" = "animateScalability";
                     "animatePriorities" = "animatePriorities"; "animatePsychMatrix" = "animatePsychMatrix";
                     "animateFunnelAida" = "animateFunnelAida"; "animateFauxRoas" = "animateFauxRoas";
                     "animateBottleneck" = "animateBottleneck"; "animateAlerts" = "animateAlerts";
                     "animateReadings" = "animateReadings"; "animatePatterns" = "animatePatterns";
                     "animateHypotheses" = "animateHypotheses"; "animateRecommendations" = "animateRecommendations";
                     "animatePerceptualIntelligence" = "animatePerceptualIntelligence";
                     "animateAttentionAnalysis" = "animateAttentionAnalysis";
                     "animateContradictions" = "animateContradictions";
                     "animateSummaryRibbonValue" = "animateSummaryRibbonValue"; "animateResultsCard" = "animateResultsCard";
                     "animateCampaignList" = "animateCampaignList"; "animateOverlay" = "animateOverlay";
                     "animateOverlayHide" = "animateOverlayHide"; "animateExportModal" = "animateExportModal" }
    }
    @{
        path = "src/ui/storage.js"
        exports = @("getSavedCampaigns", "saveCampaign", "deleteCampaign", "escapeHtml",
                    "renderSavedCampaignList", "loadCampaignByName", "loadCampaignData", "setupStorage")
        imports = @{ "DEFAULT_CAMPAIGNS" = "DEFAULT_CAMPAIGNS"; "getFormMetrics" = "getFormMetrics";
                     "formatNum" = "formatNum"; "recalcBusinessMetrics" = "recalcBusinessMetrics";
                     "recalcAttentionMetrics" = "recalcAttentionMetrics"; "recalcRetentionMetrics" = "recalcRetentionMetrics";
                     "recalcEngagementMetrics" = "recalcEngagementMetrics"; "INPUT_CONFIG" = "INPUT_CONFIG";
                     "recalculateDashboard" = "recalculateDashboard";
                     "animateCampaignList" = "animateCampaignList" }
    }
    @{
        path = "src/exports/excel.js"
        exports = @("exportCampaignToExcel")
        imports = @{ "BENCHMARKS" = "BENCHMARKS" }
    }
    @{
        path = "src/exports/pptx.js"
        exports = @("exportToPowerPoint")
        imports = @{ "BENCHMARKS" = "BENCHMARKS" }
    }
    @{
        path = "src/ui/actions.js"
        exports = @("setupActionButtons")
        imports = @{ "recalculateDashboard" = "recalculateDashboard"; "getCurrentAnalysisResult" = "getCurrentAnalysisResult";
                     "resetCurrentAnalysisResult" = "resetCurrentAnalysisResult"; "saveCampaign" = "saveCampaign";
                     "getFormMetrics" = "getFormMetrics"; "formatNum" = "formatNum";
                     "sanitizeInputs" = "sanitizeInputs"; "recalcBusinessMetrics" = "recalcBusinessMetrics";
                     "recalcEngagementMetrics" = "recalcEngagementMetrics"; "INPUT_CONFIG" = "INPUT_CONFIG";
                     "BENCHMARKS" = "BENCHMARKS"; "exportCampaignToExcel" = "exportCampaignToExcel";
                     "exportToPowerPoint" = "exportToPowerPoint";
                     "initGSAP" = "initGSAP"; "animateOverlay" = "animateOverlay";
                     "animateOverlayHide" = "animateOverlayHide"; "animateExportModal" = "animateExportModal" }
    }
    @{
        path = "src/main.js"
        exports = @()
        imports = @{ "setupTabs" = "setupTabs"; "setupMobileViewSelector" = "setupMobileViewSelector";
                     "setupSidebarToggle" = "setupSidebarToggle";
                     "sanitizeInputs" = "sanitizeInputs"; "DEFAULT_CAMPAIGNS" = "DEFAULT_CAMPAIGNS";
                     "setupStorage" = "setupStorage"; "loadCampaignData" = "loadCampaignData";
                     "loadCampaignByName" = "loadCampaignByName"; "setupActionButtons" = "setupActionButtons";
                     "setupLiveCalculation" = "setupLiveCalculation";
                     "initGSAP" = "initGSAP" }
    }
)

function Process-File($fileObj) {
    $fullPath = Join-Path $src $fileObj.path.Replace("/", "\")
    $content = Get-Content $fullPath -Raw

    # Remove all import lines (multiline mode)
    $content = $content -replace '(?m)^import\s+.*?;\r?\n?', ''
    $content = $content -replace '(?m)^import\s+.*?;\r?\n?', ''

    # Build IIFE wrapper
    $importLines = @()
    foreach ($key in $fileObj.imports.Keys) {
        $importLines += "    var $key = Innova.$($fileObj.imports[$key]);"
    }

    # Replace "export function name" with "function name"
    $content = $content -replace '\bexport\s+function\s+', 'function '
    # Replace "export const name" with "const name"
    $content = $content -replace '\bexport\s+const\s+', ''
    $content = $content -replace '\bexport\s+let\s+', ''
    $content = $content -replace '\bexport\s+var\s+', ''
    $content = $content -replace '\bexport\s+async\s+function\s+', 'async function '
    $content = $content -replace '\bexport\s+default\s+', ''

    # Remove window assignments (they'll be done via exports)
    $content = $content -replace '(?m)^window\.\w+\s*=.*', ''

    $content = $content.Trim()

    $exportLines = @()
    if ($fileObj.exports.Count -gt 0) {
        foreach ($e in $fileObj.exports) {
            $exportLines += "    Innova.$e = $e;"
        }
    }

    # Remove any trailing semicolons on export lines
    $output = @"
(function() {
    var Innova = window.Innova || {};
$($importLines -join "`r`n")
$content

$($exportLines -join "`r`n")
    window.Innova = Innova;
})();
"@
    return $output
}

$parts = @(
    "// Innova Motor Engine v2.1 - Bundle",
    "// (c) Innova Studio - Generated by build.ps1",
    ""
)

foreach ($f in $files) {
    $parts += "// ========== $($f.path) =========="
    $parts += ""
    $parts += Process-File $f
    $parts += ""
}

$output = $parts -join "`r`n"

$outPath = Join-Path $src "bundle.js"
Set-Content -Path $outPath -Value $output -Encoding UTF8
Write-Host "Bundle created: $outPath" -ForegroundColor Green
Write-Host "Size: $($output.Length) bytes" -ForegroundColor Green

