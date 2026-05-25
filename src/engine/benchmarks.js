export const BENCHMARKS = {
    hookRate: {
        name: "Hook Rate",
        excellent: 0.70,
        good: [0.55, 0.70],
        bad: [0.40, 0.55],
        critical: 0.40,
        type: "percentage",
        meaning: "Si es bajo, el inicio del video falla. Capacidad de atrapar la atención en los primeros 3 segundos."
    },
    thumbstopRate: {
        name: "Thumbstop Rate",
        excellent: 0.35,
        good: [0.25, 0.35],
        bad: [0.15, 0.25],
        critical: 0.15,
        type: "percentage",
        meaning: "Mide impacto visual inmediato. Capacidad visual de frenar el scroll."
    },
    views3sRate: {
        name: "3s Views Rate",
        excellent: 0.65,
        good: [0.50, 0.65],
        bad: [0.35, 0.50],
        critical: 0.35,
        type: "percentage",
        meaning: "Supervivencia mínima. Detecta si el gancho retiene la atención inicial."
    },
    holdRate: {
        name: "Hold Rate",
        excellent: 0.60,
        good: [0.45, 0.60],
        bad: [0.30, 0.45],
        critical: 0.30,
        type: "percentage",
        meaning: "Detecta caída post-hook. Mantención de la audiencia tras los primeros segundos."
    },
    watchTime: {
        name: "Average Watch Time",
        excellent: 0.70,
        good: [0.50, 0.70],
        bad: [0.30, 0.50],
        critical: 0.30,
        type: "percentage",
        meaning: "Tiempo promedio visto. Mide la calidad global del ritmo del contenido."
    },
    completionRate: {
        name: "Completion Rate",
        excellent: 0.45,
        good: [0.30, 0.45],
        bad: [0.15, 0.30],
        critical: 0.15,
        type: "percentage",
        meaning: "Personas que terminan el video. Storytelling sólido y gancho final."
    },
    rewatchRate: {
        name: "Rewatch Rate",
        excellent: 0.20,
        good: [0.10, 0.20],
        bad: [0.05, 0.10],
        critical: 0.05,
        type: "percentage",
        meaning: "Personas que vuelven a verlo. Contenido adictivo, dinámico o muy informativo."
    },
    ctr: {
        name: "CTR",
        excellent: 0.04,
        good: [0.02, 0.04],
        bad: [0.01, 0.02],
        critical: 0.01,
        type: "percentage",
        meaning: "Capacidad de generar clics. Interés comercial directo e intención."
    },
    saves: {
        name: "Saves",
        excellent: 0.05,
        good: [0.03, 0.05],
        bad: [0.01, 0.03],
        critical: 0.01,
        type: "percentage",
        meaning: "Valor percibido alto. Utilidad práctica, guardado para consulta futura."
    },
    shares: {
        name: "Shares",
        excellent: 0.03,
        good: [0.01, 0.03],
        bad: [0.005, 0.01],
        critical: 0.005,
        type: "percentage",
        meaning: "Viralidad y activación emocional. Deseo de que otros vean el contenido."
    },
    engagementRate: {
        name: "Engagement Rate",
        excellent: 0.12,
        good: [0.06, 0.12],
        bad: [0.03, 0.06],
        critical: 0.03,
        type: "percentage",
        meaning: "Interacción total consolidada (likes + comments + shares + saves) / reproducciones."
    },
    cpm: {
        name: "CPM",
        excellent: 5.0,
        good: [5.0, 12.0],
        bad: [12.0, 25.0],
        critical: 25.0,
        type: "currency",
        inverse: true,
        meaning: "Costo por mil impresiones. Refleja saturación de audiencia, puja o relevancia del creativo."
    },
    cpc: {
        name: "CPC",
        excellent: 0.15,
        good: [0.15, 0.40],
        bad: [0.40, 1.00],
        critical: 1.00,
        type: "currency",
        inverse: true,
        meaning: "Costo por click. Combinación directa de CTR y CPM."
    },
    cpa: {
        name: "CPA",
        excellent: 5.0,
        good: [5.0, 15.0],
        bad: [15.0, 30.0],
        critical: 30.0,
        type: "currency",
        inverse: true,
        meaning: "Costo por adquisición. Sostenibilidad financiera de la conversión."
    },
    roas: {
        name: "ROAS",
        excellent: 4.0,
        good: [2.0, 4.0],
        bad: [1.0, 2.0],
        critical: 1.0,
        type: "numeric",
        meaning: "Retorno de inversión publicitaria. Escalabilidad del negocio."
    },
    conversionRate: {
        name: "Tasa Conversión",
        excellent: 0.10,
        good: [0.05, 0.10],
        bad: [0.02, 0.05],
        critical: 0.02,
        type: "percentage",
        meaning: "Conversión final de clics a ventas/leads. Calidad de la oferta y embudo de conversión."
    }
};

export function getMetricStatus(id, val) {
    const config = BENCHMARKS[id];
    if (!config || val === undefined || val === null || isNaN(val) || val === 0 || val === "0") {
        return { status: "unknown", color: "--text-muted", label: "Sin Datos" };
    }

    const isInverse = config.inverse === true;

    if (isInverse) {
        if (val <= config.excellent) {
            return { status: "excellent", color: "--color-excellent", label: "Excelente" };
        } else if (val > config.excellent && val <= config.good[1]) {
            return { status: "good", color: "--color-good", label: "Bueno" };
        } else if (val > config.good[1] && val <= config.bad[1]) {
            return { status: "bad", color: "--color-bad", label: "Malo" };
        } else {
            return { status: "critical", color: "--color-critical", label: "Crítico" };
        }
    } else {
        if (val >= config.excellent) {
            return { status: "excellent", color: "--color-excellent", label: "Excelente" };
        } else if (val >= config.good[0] && val < config.excellent) {
            return { status: "good", color: "--color-good", label: "Bueno" };
        } else if (val >= config.bad[0] && val < config.bad[1]) {
            return { status: "bad", color: "--color-bad", label: "Malo" };
        } else {
            return { status: "critical", color: "--color-critical", label: "Crítico" };
        }
    }
}
