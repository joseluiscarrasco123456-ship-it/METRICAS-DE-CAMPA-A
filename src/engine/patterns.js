import { BENCHMARKS, getMetricStatus } from "./benchmarks.js";

export function detectPatterns(data, states) {
    const patterns = [];

    if ((states.hookRate.status === 'excellent' || states.hookRate.status === 'good') &&
        (states.watchTime.status === 'critical' || states.watchTime.status === 'bad')) {
        patterns.push({
            name: "Clickbait Perceptual",
            metrics: ["Hook Rate", "Watch Time"],
            description: "Hook alto + Retención baja = El inicio promete pero el contenido no cumple. Expectativa rota.",
            severity: "critical"
        });
    }

    if (states.thumbstopRate.status === 'excellent' &&
        (states.ctr.status === 'critical' || states.ctr.status === 'bad')) {
        patterns.push({
            name: "Visual Atractivo pero Oferta Débil",
            metrics: ["Thumbstop Rate", "CTR"],
            description: "Thumbstop alto + CTR bajo = El visual detiene pero no genera intención comercial.",
            severity: "warning"
        });
    }

    if ((states.ctr.status === 'excellent' || states.ctr.status === 'good') &&
        states.conversionRate.status === 'critical') {
        patterns.push({
            name: "Oferta Defectuosa",
            metrics: ["CTR", "Conversion Rate"],
            description: "CTR alto + Conversión baja = El creativo atrae pero la oferta o el embudo de conversión falla.",
            severity: "critical"
        });
    }

    if (states.shares.status === 'excellent' &&
        (states.saves.status === 'critical' || states.saves.status === 'bad')) {
        patterns.push({
            name: "Emoción Alta pero Poco Valor Práctico",
            metrics: ["Shares", "Saves"],
            description: "Shares altos + Saves bajos = Contenido emocional pero sin utilidad práctica percibida.",
            severity: "warning"
        });
    }

    if (states.hookRate.status === 'critical' &&
        (states.watchTime.status === 'excellent' || states.watchTime.status === 'good')) {
        patterns.push({
            name: "Diamante Oculto",
            metrics: ["Hook Rate", "Watch Time"],
            description: "Hook bajo + Retención alta = Gran contenido desperdiciado por un inicio débil.",
            severity: "warning"
        });
    }

    if (states.saves.status === 'excellent' && data.rewatchRate >= 0.15) {
        patterns.push({
            name: "Valor Profundo Detectado",
            metrics: ["Saves", "Rewatch Rate"],
            description: "Saves altos + Rewatch alto = Contenido de valor profundo que se consume repetidamente.",
            severity: "excellent"
        });
    }

    if ((states.hookRate.status === 'excellent' || states.hookRate.status === 'good') &&
        states.cpm.status === 'excellent') {
        patterns.push({
            name: "Algoritmo Favorece Creativo",
            metrics: ["Hook Rate", "CPM"],
            description: "Hook alto + CPM bajo = El algoritmo está distribuyendo el creativo eficientemente.",
            severity: "excellent"
        });
    }

    if (states.hookRate.status === 'critical' && states.roas.status === 'excellent') {
        patterns.push({
            name: "Audiencia Caliente Compensa",
            metrics: ["Hook Rate", "ROAS"],
            description: "Hook bajo + ROAS alto = Audiencia muy segmentada compensa un inicio débil.",
            severity: "good"
        });
    }

    if ((states.ctr.status === 'excellent' || states.ctr.status === 'good') &&
        (states.shares.status === 'critical' || states.shares.status === 'bad')) {
        patterns.push({
            name: "Oferta Agresiva sin Viralidad",
            metrics: ["CTR", "Shares"],
            description: "CTR alto + Shares bajos = Oferta comercial fuerte pero sin activación emocional.",
            severity: "good"
        });
    }

    var ctrHigh = states.ctr.status === 'excellent' || states.ctr.status === 'good';
    var sharesHigh = states.shares.status === 'excellent' || states.shares.status === 'good';
    var savesHigh = states.saves.status === 'excellent' || states.saves.status === 'good';

    if (ctrHigh && sharesHigh && savesHigh) {
        patterns.push({
            name: "Contenido Premium Completo",
            metrics: ["CTR", "Shares", "Saves"],
            description: "CTR, Shares y Saves saludables simultáneamente. Perfil de creativo que vende, emociona y educa.",
            severity: "excellent"
        });
    }

    if (ctrHigh && !sharesHigh && !savesHigh) {
        patterns.push({
            name: "Vende pero No Impacta",
            metrics: ["CTR", "Shares", "Saves"],
            description: "CTR alto pero Shares y Saves bajos. Contenido transaccional sin conexión emocional ni valor duradero.",
            severity: "warning"
        });
    }

    if (!ctrHigh && sharesHigh && !savesHigh) {
        patterns.push({
            name: "Entretenimiento Viral sin Comercio",
            metrics: ["CTR", "Shares", "Saves"],
            description: "Shares altos pero CTR y Saves bajos. Entretenimiento puro sin intención de compra ni valor práctico.",
            severity: "warning"
        });
    }

    if (!ctrHigh && !sharesHigh && savesHigh) {
        patterns.push({
            name: "Valor Oculto Mal Empaquetado",
            metrics: ["CTR", "Shares", "Saves"],
            description: "Saves altos pero CTR y Shares bajos. Contenido útil que no logra atraer clics ni compartirse.",
            severity: "warning"
        });
    }

    if (!ctrHigh && !sharesHigh && !savesHigh) {
        patterns.push({
            name: "Creativo Débil — Sin Conexión",
            metrics: ["CTR", "Shares", "Saves"],
            description: "CTR, Shares y Saves bajos. El contenido no conecta en ninguna dimensión: comercial, emocional ni práctica.",
            severity: "critical"
        });
    }

    if (ctrHigh && sharesHigh && !savesHigh) {
        patterns.push({
            name: "Viral Comercial sin Valor Duradero",
            metrics: ["CTR", "Shares", "Saves"],
            description: "CTR y Shares altos pero Saves bajos. Viralidad comercial inmediata sin valor para guardar.",
            severity: "good"
        });
    }

    if (ctrHigh && !sharesHigh && savesHigh) {
        patterns.push({
            name: "Contenido Racional-Educativo",
            metrics: ["CTR", "Shares", "Saves"],
            description: "CTR y Saves altos pero Shares moderados. Contenido útil para decisiones de compra, no para compartir.",
            severity: "excellent"
        });
    }

    if (!ctrHigh && sharesHigh && savesHigh) {
        patterns.push({
            name: "Buen Contenido, Mal Hook",
            metrics: ["CTR", "Shares", "Saves"],
            description: "Shares y Saves altos pero CTR bajo. Gran contenido desperdiciado por un hook inefectivo.",
            severity: "warning"
        });
    }

    if (sharesHigh && !savesHigh) {
        patterns.push({
            name: "Engagement Emocional Predominante",
            metrics: ["Shares", "Saves"],
            description: "Shares > Saves. El contenido activa emoción social: identificación, humor o controversia.",
            severity: "good"
        });
    }
    if (savesHigh && !sharesHigh) {
        patterns.push({
            name: "Valor Práctico Predominante",
            metrics: ["Saves", "Shares"],
            description: "Saves > Shares. Contenido con alta densidad informativa: útil para consulta futura.",
            severity: "excellent"
        });
    }

    return patterns;
}

export function detectBottleneck(data, states) {
    const stages = [
        { name: "Atención (Hook)", metrics: ["hookRate", "thumbstopRate"], weight: 0 },
        { name: "Retención", metrics: ["watchTime", "completionRate", "holdRate"], weight: 0 },
        { name: "Engagement (CTR)", metrics: ["ctr", "engagementRate"], weight: 0 },
        { name: "Conversión", metrics: ["conversionRate"], weight: 0 },
        { name: "Performance (ROAS)", metrics: ["roas", "cpa"], weight: 0 }
    ];

    let worstStage = null;
    let worstScore = Infinity;

    stages.forEach(stage => {
        let stageScore = 0;
        let metricCount = 0;

        stage.metrics.forEach(mKey => {
            const state = states[mKey];
            if (state.status === 'unknown') return;

            let score = 0;
            if (state.status === 'excellent') score = 4;
            else if (state.status === 'good') score = 3;
            else if (state.status === 'bad') score = 2;
            else if (state.status === 'critical') score = 1;

            stageScore += score;
            metricCount++;
        });

        stage.weight = metricCount > 0 ? stageScore / metricCount : 0;

        if (stage.weight < worstScore && metricCount > 0) {
            worstScore = stage.weight;
            worstStage = stage;
        }
    });

    const diagnosis = generateBottleneckDiagnosis(worstStage, data, states);

    return {
        bottleneck: worstStage,
        allStages: stages,
        diagnosis: diagnosis
    };
}

function generateBottleneckDiagnosis(stage, data, states) {
    if (!stage) return "Sin datos suficientes para determinar el cuello de botella.";

    switch (stage.name) {
        case "Atención (Hook)":
            return "EL PROBLEMA PRINCIPAL OCURRE EN LOS PRIMEROS 2 SEGUNDOS. El creativo no logra detener el scroll. No sirve de nada tener buen contenido si nadie lo ve.";
        case "Retención":
            return "EL CONTENIDO PIERDE INTERÉS DESPUÉS DEL HOOK. El gancho funciona pero el ritmo narrativo o la estructura del cuerpo del video no mantiene la atención.";
        case "Engagement (CTR)":
            return "EL CONTENIDO SE CONSUME PERO NO GENERA ACCIÓN. Falta un puente claro entre el valor del contenido y la oferta comercial.";
        case "Conversión":
            return "EL CREATIVO FUNCIONA PERFECTAMENTE. LA OFERTA O EMBUDO DE CONVERSIÓN FALLA. El problema es externo al video: precio, propuesta de valor, segmentación o discrepancia de mensaje.";
        case "Performance (ROAS)":
            return "EL SISTEMA NO ES RENTABLE CON LA CONFIGURACIÓN ACTUAL. Puede ser costo de adquisición alto, precio bajo o conversión insuficiente para sostener la pauta.";
        default:
            return "Análisis inconcluso. Se necesitan más datos.";
    }
}

export function generateRetentionCurve(data) {
    const points = [];

    const thumbstop = data.thumbstopRate * 100;
    const hook = data.hookRate * 100;
    const views3s = data.views3sRate * 100;
    const hold = data.holdRate * 100;
    const watchTime = data.watchTime * 100;
    const completion = data.completionRate * 100;

    points.push({ time: "0s", value: 100, label: "Impresión" });
    points.push({ time: "1s", value: Math.min(100, thumbstop + 10), label: "Thumbstop" });
    points.push({ time: "3s", value: views3s, label: "3s Views" });
    points.push({ time: "25%", value: Math.min(views3s, hold), label: "Hold Rate" });
    points.push({ time: "50%", value: watchTime * 0.85, label: "Mid Point" });
    points.push({ time: "75%", value: watchTime * 0.65, label: "3/4 Video" });
    points.push({ time: "100%", value: completion, label: "Completión" });

    const curveType = analyzeRetentionCurveShape(data);

    return { points, curveType };
}

function analyzeRetentionCurveShape(data) {
    if (data.hookRate < 0.40 && data.watchTime > 0.60) {
        return { type: "caida-inmediata", label: "Caída Inmediata", meaning: "Hook falso o engañoso. La audiencia abandona en los primeros segundos." };
    }
    if (data.hookRate > 0.60 && data.holdRate < 0.40) {
        return { type: "caida-lenta", label: "Caída Progresiva", meaning: "Ritmo narrativo débil. El hook funciona pero el contenido pierde fuerza gradualmente." };
    }
    if (data.watchTime > 0.65 && data.completionRate > 0.40) {
        return { type: "retencion-fuerte", label: "Retención Fuerte", meaning: "Storytelling sólido. El contenido mantiene interés hasta el cierre." };
    }
    if (data.rewatchRate > 0.15) {
        return { type: "pico-replay", label: "Pico de Replay", meaning: "Momento emocional o valor alto que genera repetición." };
    }
    return { type: "estandar", label: "Curva Estándar", meaning: "Comportamiento normal sin anomalías destacadas." };
}

export function generateStrategicAlerts(data, states, patterns, bottleneck) {
    const alerts = [];

    if ((states.thumbstopRate.status === 'excellent' || states.thumbstopRate.status === 'good') &&
        (states.ctr.status === 'critical' || states.ctr.status === 'bad')) {
        alerts.push({
            icon: "⚠️",
            type: "warning",
            text: "El video detiene el scroll pero no genera intención de clic. Falta puente hacia la oferta."
        });
    }

    if ((states.ctr.status === 'excellent' || states.ctr.status === 'good') &&
        states.conversionRate.status === 'critical') {
        alerts.push({
            icon: "⚠️",
            type: "critical",
            text: "La oferta convierte mal pese a un CTR saludable. Revisa precio, oferta o proceso de conversión."
        });
    }

    if (states.cpm.status === 'critical' || states.cpm.status === 'bad') {
        alerts.push({
            icon: "⚠️",
            type: "warning",
            text: `Alto CPM detectado (${data.cpm} BS): fatiga creativa o segmentación deficiente.`
        });
    }

    if (states.roas.status === 'critical' && data.roas > 0) {
        alerts.push({
            icon: "🚨",
            type: "critical",
            text: `ROAS de ${data.roas}x: El sistema está perdiendo dinero. Revisar urgently CPA y conversión.`
        });
    }

    if (states.hookRate.status === 'critical') {
        alerts.push({
            icon: "⚠️",
            type: "warning",
            text: "El hook no funciona. El 70%+ de la audiencia nunca ve el contenido real."
        });
    }

    if (states.shares.status === 'excellent' && states.roas.status === 'critical') {
        alerts.push({
            icon: "⚠️",
            type: "warning",
            text: "Viralidad sin monetización. El contenido entretiene pero no vende."
        });
    }

    if (bottleneck && bottleneck.name === "Conversión") {
        alerts.push({
            icon: "🎯",
            type: "info",
            text: "El creativo funciona bien. El problema está fuera del video: revisa oferta, precio y embudo de conversión."
        });
    }

    return alerts;
}

export function getPerceptualReadings(data, states) {
    const readings = [];

    if (states.hookRate.status === 'critical' || states.hookRate.status === 'bad') {
        readings.push({ metric: "Hook Rate", value: data.hookRate, status: states.hookRate.status, perceptual: "El inicio no genera interrupción en el scroll. El gancho no detiene a la audiencia." });
    } else if (states.hookRate.status === 'excellent' || states.hookRate.status === 'good') {
        readings.push({ metric: "Hook Rate", value: data.hookRate, status: states.hookRate.status, perceptual: "El gancho inicial logra capturar atención efectivamente en los primeros segundos." });
    }

    if (states.thumbstopRate.status === 'excellent') {
        readings.push({ metric: "Thumbstop Rate", value: data.thumbstopRate, status: states.thumbstopRate.status, perceptual: "El visual sí detiene. Impacto estético fuerte que frena el scroll." });
    } else if (states.thumbstopRate.status === 'critical') {
        readings.push({ metric: "Thumbstop Rate", value: data.thumbstopRate, status: states.thumbstopRate.status, perceptual: "El impacto visual es débil. No hay elemento que frene la mirada." });
    }

    if (states.watchTime.status === 'critical' || states.watchTime.status === 'bad') {
        readings.push({ metric: "Watch Time", value: data.watchTime, status: states.watchTime.status, perceptual: "El contenido no cumple la expectativa generada por el hook. Ritmo narrativo deficiente." });
    } else if (states.watchTime.status === 'excellent') {
        readings.push({ metric: "Watch Time", value: data.watchTime, status: states.watchTime.status, perceptual: "El ritmo narrativo mantiene a la audiencia enganchada de principio a fin. Consumo consistente." });
    }

    if (states.completionRate.status === 'excellent') {
        readings.push({ metric: "Completion Rate", value: data.completionRate, status: states.completionRate.status, perceptual: "Estructura narrativa sólida. La audiencia llega al final del contenido de forma consistente." });
    } else if (states.completionRate.status === 'critical') {
        readings.push({ metric: "Completion Rate", value: data.completionRate, status: states.completionRate.status, perceptual: "Estructura narrativa débil. La audiencia abandona antes del final. Revisiones necesarias." });
    }

    if (states.ctr.status === 'excellent' || states.ctr.status === 'good') {
        readings.push({ metric: "CTR", value: data.ctr, status: states.ctr.status, perceptual: "La promesa comercial funciona. Hay intención clara de acción." });
    }

    if (states.shares.status === 'excellent') {
        readings.push({ metric: "Shares", value: data.shares, status: states.shares.status, perceptual: "Emoción fuerte activada. El contenido genera deseo de compartir." });
    } else if (states.shares.status === 'critical') {
        readings.push({ metric: "Shares", value: data.shares, status: states.shares.status, perceptual: "Sin impulso social. El contenido no activa el deseo de compartir." });
    }

    if (states.saves.status === 'excellent') {
        readings.push({ metric: "Saves", value: data.saves, status: states.saves.status, perceptual: "Valor percibido alto. Contenido útil que se guarda para consulta futura." });
    } else if (states.saves.status === 'critical') {
        readings.push({ metric: "Saves", value: data.saves, status: states.saves.status, perceptual: "Baja percepción de valor real. El contenido no merece ser revisitado." });
    }

    if (states.shares.status !== 'unknown' && states.saves.status !== 'unknown') {
        var sv = (data.saves * 100).toFixed(1);
        var sh = (data.shares * 100).toFixed(1);
        if (data.shares > data.saves && (states.shares.status === 'excellent' || states.shares.status === 'good')) {
            readings.push({ metric: "Shares vs Saves", value: data.shares, status: states.shares.status, perceptual: `Shares (${sh}%) > Saves (${sv}%). Engagement emocional predominante. La audiencia comparte por identificación o impulso.` });
        } else if (data.saves > data.shares && (states.saves.status === 'excellent' || states.saves.status === 'good')) {
            readings.push({ metric: "Saves vs Shares", value: data.saves, status: states.saves.status, perceptual: `Saves (${sv}%) > Shares (${sh}%). Valor práctico predominante. La audiencia guarda para consulta futura.` });
        }
    }

    if (states.roas.status === 'excellent') {
        readings.push({ metric: "ROAS", value: data.roas, status: states.roas.status, perceptual: "Creativo alineado a intención comercial. Sistema rentable y escalable." });
    } else if (states.roas.status === 'critical') {
        readings.push({ metric: "ROAS", value: data.roas, status: states.roas.status, perceptual: "El retorno no cubre la inversión. El creativo no está generando negocio sostenible." });
    }

    return readings;
}

export function generatePerceptualIntelligence(data, states, patterns) {
    const insights = [];

    patterns.forEach(p => {
        insights.push({
            pattern: p.name,
            interpretation: p.description,
            action: getActionForPattern(p.name)
        });
    });

    if (states.hookRate.status === 'excellent' && states.thumbstopRate.status === 'excellent' &&
        states.watchTime.status === 'excellent' && states.ctr.status === 'excellent') {
        insights.push({
            pattern: "Armonía Causal Total",
            interpretation: "El creativo funciona en todos los niveles del embudo. Es un Winning Ad comprobado.",
            action: "Escalar presupuesto y crear variaciones para extender vida útil."
        });
    }

    if (data.roas >= 4.0 && states.cpa.status === 'excellent') {
        insights.push({
            pattern: "Máquina de Performance",
            interpretation: "Sistema rentable y escalable. Cada BS invertido retorna más de 4x.",
            action: "Escalar agresivamente mientras se mantengan los KPIs."
        });
    }

    return insights;
}

export function generateAttentionAnalysis(watchTime, completionRate, rewatchRate) {
    var watchLevel = watchTime >= 70 ? "Excelente" : watchTime >= 50 ? "Bueno" : "Bajo";
    var completionLevel = completionRate >= 45 ? "Excelente" : completionRate >= 30 ? "Bueno" : "Bajo";
    var rewatchLevel = rewatchRate >= 40 ? "Viral" : rewatchRate >= 20 ? "Excelente" : rewatchRate >= 10 ? "Bueno" : rewatchRate >= 0 ? "Normal" : "Bajo";

    var observation = "";
    var interpretation = "";
    var hypothesis = "";
    var businessImpact = "";
    var recommendation = "";
    var experiment = "";

    if (watchTime >= 70 && completionRate >= 45 && rewatchRate >= 20) {
        observation = "El Average Watch Time (" + watchTime.toFixed(0) + "%), Completion Rate (" + completionRate.toFixed(0) + "%) y Rewatch Rate (" + rewatchRate.toFixed(0) + "%) muestran señales de retención sostenida y repetición voluntaria. La combinación es consistente con contenido que captura y mantiene atención, y además genera visitas recurrentes.";
        interpretation = "El patrón observado sugiere que el contenido no solo sostiene el interés durante la reproducción, sino que genera una razón para volver a verlo. Esto podría relacionarse con densidad informativa o valor utilitario que justifica múltiples reproducciones.";
        hypothesis = "La audiencia podría estar encontrando suficiente valor en el contenido para consumirlo más de una vez, lo que amplifica el impacto efectivo de la impresión original. La repetición voluntaria sugiere que el mensaje publicitario tiene oportunidades adicionales de ser procesado.";
        businessImpact = "Si el patrón se mantiene, cada impresión inicial tiene el potencial de generar múltiples exposiciones al mensaje comercial sin costo adicional de pauta, incrementando la eficiencia del presupuesto.";
        recommendation = "Documentar los elementos que podrían estar contribuyendo a la repetición: densidad de información, estructura de loop narrativo, o valor utilitario del contenido. Considerar replicar estos patrones en futuros anuncios.";
        experiment = "Mantener la misma estructura narrativa y probar variantes de ángulo de mensaje o llamado a la acción. Monitorear si el patrón de rewatch se sostiene al cambiar el contenido promocional.";
    } else if (watchTime >= 70 && completionRate >= 45 && rewatchRate < 20) {
        observation = "El Average Watch Time (" + watchTime.toFixed(0) + "%) y Completion Rate (" + completionRate.toFixed(0) + "%) muestran retención sostenida. La audiencia consume el contenido de principio a fin de manera consistente.";
        interpretation = "El patrón es consistente con una narrativa que mantiene interés durante toda la reproducción. La estructura hook-cuerpo-cierre parece estar alineada con las expectativas de la audiencia.";
        hypothesis = "La progresión narrativa podría estar generando suficiente valor en cada segmento para retener a la audiencia hasta el final. El ritmo y la entrega de información parecen estar calibrados correctamente para el segmento objetivo.";
        businessImpact = "Si el patrón se confirma, el mensaje comercial completo tiene alta probabilidad de ser consumido en su totalidad, maximizando la efectividad de cada impresión.";
        recommendation = "Documentar la estructura narrativa, pacing y elementos de retención utilizados. Evaluar si este patrón se replica en otros creativos antes de escalar presupuesto.";
        experiment = "Crear variantes manteniendo la estructura narrativa pero modificando el ángulo del mensaje o la propuesta visual. Monitorear si la retención completa se mantiene.";
    } else if (watchTime >= 70 && completionRate < 45 && rewatchRate >= 10) {
        observation = "El Average Watch Time (" + watchTime.toFixed(0) + "%) es bueno, pero el Completion Rate (" + completionRate.toFixed(0) + "%) sugiere abandono antes del cierre. El Rewatch Rate (" + rewatchRate.toFixed(0) + "%) indica que parte de la audiencia regresa al contenido.";
        interpretation = "El patrón podría indicar que el contenido mantiene interés parcial pero no logra retener hasta el final. La repetición observada sugiere que ciertos segmentos tienen valor suficiente para ser revisitados, aunque el cierre no se consume mayoritariamente.";
        hypothesis = "La audiencia podría estar consumiendo el contenido en múltiples sesiones o revisitando segmentos específicos. Esto podría relacionarse con contenido informativo denso o con estructura que permite consumo fragmentado.";
        businessImpact = "El mensaje de cierre o el CTA podrían no estar llegando a una porción significativa de la audiencia. Sin embargo, las repeticiones voluntarias amplifican el alcance efectivo del contenido.";
        recommendation = "Evaluar la estructura narrativa hacia el cierre. Considerar si el payoff o llamado a la acción podría moverse a un punto anterior del video. Revisar si la duración total es adecuada para el formato publicitario.";
        experiment = "Testear una versión más corta que entregue el mensaje principal antes, o introducir micro-ganchos visuales en los segundos finales para mejorar el completion rate.";
    } else if (watchTime >= 50 && watchTime < 70 && completionRate < 45) {
        observation = "El Average Watch Time (" + watchTime.toFixed(0) + "%) y Completion Rate (" + completionRate.toFixed(0) + "%) están por debajo de rangos óptimos. Ni la retención media ni la finalización alcanzan niveles deseables.";
        interpretation = "El patrón es consistente con contenido que genera interés inicial moderado pero no logra sostenerlo. La audiencia podría estar encontrando que el valor entregado no justifica el tiempo de visualización completo.";
        hypothesis = "Podría existir una desconexión entre la promesa inicial del hook y el desarrollo del contenido. Alternativamente, el ritmo narrativo o la densidad de información podrían no estar alineados con las expectativas de la audiencia publicitaria.";
        businessImpact = "Una porción significativa de la inversión en pauta se destina a reproducciones que no completan el mensaje. La eficiencia del gasto publicitario se reduce proporcionalmente al abandono temprano.";
        recommendation = "Revisar la transición hook-cuerpo-cierre. Evaluar si el contenido tiene una estructura narrativa clara o si pierde dirección después de los primeros segundos. Considerar reducir la duración total del anuncio.";
        experiment = "Testear una versión significativamente más corta (50% de la duración actual) que entregue el mensaje principal en los primeros segundos. Comparar retención y conversión.";
    } else if (watchTime < 50) {
        observation = "El Average Watch Time (" + watchTime.toFixed(0) + "%) está significativamente por debajo del rango deseable. El contenido no logra mantener la atención más allá del inicio.";
        interpretation = "El patrón sugiere que el hook genera una expectativa que el contenido no cumple. La audiencia abandona tempranamente porque el valor percibido no justifica continuar viendo.";
        hypothesis = "Podría existir una desconexión crítica entre el gancho inicial y el desarrollo del mensaje. La promesa del hook no se materializa en el contenido, generando abandono masivo en los primeros segundos posteriores al gancho.";
        businessImpact = "La mayoría de las impresiones pagadas no logran transmitir el mensaje comercial. La inversión en alcance se pierde antes de que la audiencia pueda procesar la propuesta de valor.";
        recommendation = "Priorizar la revisión del hook y la transición al contenido principal. Evaluar si el video empieza con el beneficio más fuerte o si hay elementos de relleno en los primeros segundos que diluyen el impacto.";
        experiment = "Rediseñar el hook para que comunique el beneficio principal en los primeros 2 segundos. Eliminar cualquier elemento que no agregue valor directo en los segundos 1-5. Medir mejora en watch time.";
    }

    if (rewatchRate >= 40) {
        hypothesis += " El Rewatch Rate (" + rewatchRate.toFixed(0) + "%) se clasifica como Viral, consistente con comportamiento de repetición intensa. Este nivel sugiere que el contenido podría tener cualidades de loop informativo o entretenimiento rejugable que genera visitas recurrentes. Es un patrón poco común en contenido publicitario.";
        if (businessImpact.length > 0) businessImpact += " Adicionalmente, el nivel viral de rewatch multiplica las exposiciones al mensaje sin incrementar el costo de pauta.";
    } else if (rewatchRate >= 20) {
        hypothesis += " El Rewatch Rate (" + rewatchRate.toFixed(0) + "%) se clasifica como Excelente, consistente con comportamiento de repetición voluntaria. Esto podría relacionarse con contenido que ofrece valor en cada reproducción, como datos numéricos detallados, demostraciones visuales o narrativas con densidad informativa.";
    }

    if (completionRate < 30 && rewatchRate < 10) {
        recommendation = "Se sugiere priorizar la revisión estructural del contenido. Considerar reformular el hook, reducir la duración total y fortalecer la progresión narrativa. Si el patrón persiste, evaluar si el formato publicitario actual es el adecuado para la audiencia target.";
        experiment = "Probar un formato completamente diferente (testimonial, demostración, comparativa) manteniendo la misma propuesta de valor. Medir si el cambio de estructura mejora la retención.";
    }

    return {
        watchTime: watchTime,
        completionRate: completionRate,
        rewatchRate: rewatchRate,
        watchLevel: watchLevel,
        completionLevel: completionLevel,
        rewatchLevel: rewatchLevel,
        sections: {
            observation: observation,
            interpretation: interpretation,
            hypothesis: hypothesis,
            businessImpact: businessImpact,
            recommendation: recommendation,
            experiment: experiment
        }
    };
}

export function generateIntelligentVisualization(data, states, contradictions, hypotheses, recommendations) {
    const readings = getPerceptualReadings(data, states);
    const patterns = detectPatterns(data, states);
    const bottleneck = detectBottleneck(data, states);
    const retentionCurve = generateRetentionCurve(data);
    const alerts = generateStrategicAlerts(data, states, patterns, bottleneck);
    const perceptualIntelligence = generatePerceptualIntelligence(data, states, patterns);
    const attentionAnalysis = generateAttentionAnalysis(data.watchTime * 100, data.completionRate * 100, data.rewatchRate * 100);

    return {
        readings,
        patterns,
        bottleneck,
        retentionCurve,
        alerts,
        perceptualIntelligence,
        attentionAnalysis
    };
}

export function getActionForPattern(patternName) {
    const actions = {
        "Clickbait Perceptual": "Sincronizar el hook con el cuerpo del video. Evitar promesas exageradas.",
        "Visual Atractivo pero Oferta Débil": "Inyectar CTAs claros y reforzar beneficio comercial.",
        "Oferta Defectuosa": "Optimizar la oferta: precio, propuesta de valor y coherencia del mensaje con el creativo.",
        "Emoción Alta pero Poco Valor Práctico": "Agregar datos concretos, tips o información accionable.",
        "Diamante Oculto": "Reemplazar solo los primeros 3 segundos. Mantener el cuerpo intacto.",
        "Valor Profundo Detectado": "Crear más contenido en este formato. Es altamente valioso.",
        "Algoritmo Favorece Creativo": "Aprovechar el momentum. Escalar mientras el CPM se mantenga bajo.",
        "Audiencia Caliente Compensa": "Mejorar el hook para aprovechar aún más la segmentación.",
        "Oferta Agresiva sin Viralidad": "Balancear con contenido emocional para generar shares.",
        "Contenido Premium Completo": "Escalar presupuesto gradualmente. Documentar estructura y replicar en futuros creativos.",
        "Vende pero No Impacta": "Agregar capa emocional o educativa al contenido transaccional. Storytelling, datos útiles u opinión.",
        "Entretenimiento Viral sin Comercio": "Integrar la oferta comercial de forma orgánica en el contenido entretenido. No perder la esencia viral.",
        "Valor Oculto Mal Empaquetado": "Rediseñar hook y thumbnail para reflejar el valor real del contenido. El contenido es bueno, la entrada no.",
        "Creativo Débil — Sin Conexión": "Rediseñar completamente el enfoque creativo. Probar nuevo ángulo, formato y segmentación.",
        "Viral Comercial sin Valor Duradero": "Agregar información práctica o educativa para extender la vida útil del contenido.",
        "Contenido Racional-Educativo": "Mantener enfoque educativo-comercial. Agregar elementos compartibles para generar alcance orgánico.",
        "Buen Contenido, Mal Hook": "Rediseñar thumbnail, título y primeros 2 segundos. El contenido funciona, el empaque no.",
        "Engagement Emocional Predominante": "Aprovechar la predisposición a compartir. Integrar el mensaje comercial en el contenido emocional.",
        "Valor Práctico Predominante": "Crear más contenido en formato tutorial/guía. Explorar derivados compartibles (infografías, resúmenes)."
    };
    return actions[patternName] || "Analizar contexto específico para determinar acción.";
}
