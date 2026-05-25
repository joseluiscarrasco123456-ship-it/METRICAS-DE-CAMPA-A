// ════════════════════════════════════════════════════════════════════════════
// MAPA DE INTENCIÓN — Configuración completa
// Indícame qué cambiar con: "cambia X a Y" y lo aplico al instante
// ════════════════════════════════════════════════════════════════════════════

class MapaDeIntencion {

    // ══════════════════════════════════════════════════════════════════════
    // 1. CONTENEDOR  (.intention-map-container)
    //    style.css ~línea 2169
    // ══════════════════════════════════════════════════════════════════════
    static class Container {
        static String display        = "flex";
        static String flexDirection  = "column";
        static String gap            = "12px";
    }

    // ══════════════════════════════════════════════════════════════════════
    // 2. LÁMINA SVG  (renderIntentionMap en charts.js ~línea 604)
    // ══════════════════════════════════════════════════════════════════════
    static class Chart {
        static int    width         = 360;    // fallback
        static int    height        = 240;
        static class Padding {
            static int top    = 25;
            static int right  = 25;
            static int bottom = 35;
            static int left   = 45;
        }
        // Ejes: emoción (vertical) y comercio (horizontal), 0–100
        // Fondo: rect rgba(255,255,255,0.02) rx=4
    }

    // ══════════════════════════════════════════════════════════════════════
    // 3. CUADRANTES  (2×2 matrix)
    //    charts.js ~línea 662
    // ══════════════════════════════════════════════════════════════════════
    static class Quadrants {
        // Líneas divisorias: stroke-dasharray 3,3, color rgba(255,255,255,0.07)
        // Vertical en X = midpoint (pad.left + cw/2)
        // Horizontal en Y = midpoint (pad.top + ch/2)

        static class Labels {
            // Superior izquierdo — EMOCIÓN (sin comercio)
            static class Emocion {
                static String x       = "1/4 del chart width";
                static String y       = "1/4 del chart height - 4";
                static String color   = "#FC00EA";
                static String size    = "9px";
                static String weight  = "700";
                static String sub     = "sin comercio";
                static String subSize = "7px";
            }
            // Superior derecho — IDEAL (emo + comercio)
            static class Ideal {
                static String x       = "3/4 del chart width";
                static String y       = "1/4 del chart height - 4";
                static String color   = "#741DEF";
                static String size    = "9px";
                static String weight  = "700";
                static String sub     = "emo + comercio";
                static String subSize = "7px";
            }
            // Inferior izquierdo — DÉBIL (bajo en ambos)
            static class Debil {
                static String x       = "1/4 del chart width";
                static String y       = "3/4 del chart height + 4";
                static String color   = "#EA4844";
                static String size    = "9px";
                static String weight  = "700";
                static String sub     = "bajo en ambos";
                static String subSize = "7px";
            }
            // Inferior derecho — OFERTA (comercio sin emo)
            static class Oferta {
                static String x       = "3/4 del chart width";
                static String y       = "3/4 del chart height + 4";
                static String color   = "#EFCA2F";
                static String size    = "9px";
                static String weight  = "700";
                static String sub     = "comercio sin emo";
                static String subSize = "7px";
            }
        }

        // Todos los textos usan font-family Outfit, text-anchor middle
        // Animación: fadeInUp escalonada (0.2s → 0.37s)
    }

    // ══════════════════════════════════════════════════════════════════════
    // 4. ETIQUETAS DE EJES
    //    charts.js ~línea 674
    // ══════════════════════════════════════════════════════════════════════
    static class AxisLabels {
        // Eje X (inferior)
        static class X {
            static String text      = "INTENCIÓN COMERCIAL →";
            static String y         = "height - 6";
            static String fill      = "#9ca3af";
            static String size      = "9px";
            static String font      = "Outfit";
        }
        // Eje Y (izquierdo, rotado -90°)
        static class Y {
            static String text      = "EMOCIÓN COMPARTIBLE →";
            static String fill      = "#9ca3af";
            static String size      = "9px";
            static String font      = "Outfit";
        }
    }

    // ══════════════════════════════════════════════════════════════════════
    // 5. PUNTO DE INTENCIÓN  (.intention-point)
    //    charts.js ~línea 676
    // ══════════════════════════════════════════════════════════════════════
    static class IntentionPoint {
        // Posición: (px, py) donde:
        //   px = pad.left + (commScore/100) * chartW
        //   py = pad.top + chartH - (emoScore/100) * chartH
        // con:
        //   emoScore  = min(100, ((shares/5)+(saves/8))/2 * 100)
        //   commScore = min(100, ((ctr/8)+(conversionRate/20))/2 * 100)

        // Círculo exterior
        static class Outer {
            static int    r         = 9;
            static String fill      = "var(--qColor, #a78bfa)";
            static double finalR    = 9;    // animate r from 0 → 9
            static String animDur   = "0.5s";
            static String animDelay = "0.5s";
        }
        // Círculo interior (blanco)
        static class Inner {
            static int    r         = 4;
            static String fill      = "#fff";
            static double finalR    = 4;    // animate r from 0 → 4
            static String animDur   = "0.35s";
            static String animDelay = "0.65s";
        }

        // Glow classes: .intention-point.glow-{0..3}
        //   .intention-point { cursor: pointer; }
        //   .glow-0 → --qColor: #f87171   (rojo)
        //   .glow-1 → --qColor: #a78bfa   (púrpura)
        //   .glow-2 → --qColor: #f472b6   (rosa)
        //   .glow-3 → --qColor: #fb923c   (naranja)
        //   :hover → animation: pointPulse 1.5s ease-in-out infinite
        //     (drop-shadow oscila usando --qColor)

        static class Hover {
            static String animation      = "pointPulse 1.5s ease-in-out infinite";
            static boolean tooltipEnabled = true;
            static String tooltipTitle   = "Intención del Público";
            static String tooltipFormat  = "Emoción: {emo}% · Comercio: {comm}%";
        }
    }

    // ══════════════════════════════════════════════════════════════════════
    // 6. TIPOS DE INTENCIÓN  (clasificación)
    //    charts.js ~línea 613
    // ══════════════════════════════════════════════════════════════════════
    static class IntentionTypes {
        // Reglas (orden de evaluación):
        //   1. CTR ≥ 4% && Shares < 3%
        //      → "Oferta Agresiva" — #EFCA2F
        //      → "CTR alto pero sin shares..."
        //   2. Shares ≥ 3% && CTR < 4%
        //      → "Entretenimiento" — #FC00EA
        //      → "Shares altos pero CTR bajo..."
        //   3. Saves ≥ 5% && Conversion ≥ 10%
        //      → "Confianza Fuerte" — #32EAB4
        //      → "Saves altos + conversión alta..."
        //   4. CTR ≥ 4% && Shares ≥ 3%
        //      → "Creativo Ideal" — #741DEF
        //      → "CTR alto + shares altos..."
        //   5. default
        //      → "Creativo Débil" — #EA4844
        //      → "Ninguna métrica de intención destaca..."

        static class Colors {
            static String ofertaAgresiva  = "#EFCA2F";
            static String entretenimiento = "#FC00EA";
            static String confianzaFuerte = "#32EAB4";
            static String creativoIdeal   = "#741DEF";
            static String creativoDebil   = "#EA4844";
        }

        static class CSSClasses {
            static String ofertaAgresiva  = "intention-type-oferta-agresiva";
            static String entretenimiento = "intention-type-entretenimiento";
            static String confianzaFuerte = "intention-type-confianza-fuerte";
            static String creativoIdeal   = "intention-type-creativo-ideal";
            static String creativoDebil   = "intention-type-creativo-debil";
        }
    }

    // ══════════════════════════════════════════════════════════════════════
    // 7. LABEL INFERIOR  (.chart-entrance)
    //    charts.js ~línea 701
    // ══════════════════════════════════════════════════════════════════════
    static class BottomLabel {
        static String cssClass   = "chart-entrance";
        static int    marginTop  = 8;
        static String padding    = "8px 12px";
        static String borderRadius = "6px";
        static int    fontSizePx = 11;
        static int    fontWeight = 600;
        static String textAlign  = "center";
        // background: {qColor}18 · border: 1px solid {qColor}30 · color: {qColor}
        // textContent: "{intentionType} — {intentionDesc}"
    }

    // ══════════════════════════════════════════════════════════════════════
    // 8. CSS — ESTILOS POR TIPO  (.intention-type-*)
    //    style.css ~línea 2209
    // ══════════════════════════════════════════════════════════════════════
    static class TypeStyles {
        // .intention-type-oferta-agresiva
        //   .intention-quadrant-title { color: #fb923c; }
        //   .intention-quadrant-badge { background: rgba(251,146,60,0.15); color: #fb923c; }
        //
        // .intention-type-entretenimiento
        //   .intention-quadrant-title { color: #f472b6; }
        //   .intention-quadrant-badge { background: rgba(244,114,182,0.15); color: #f472b6; }
        //
        // .intention-type-confianza-fuerte
        //   .intention-quadrant-title { color: #34d399; }
        //   .intention-quadrant-badge { background: rgba(52,211,153,0.15); color: #34d399; }
        //
        // .intention-type-creativo-ideal
        //   .intention-quadrant-title { color: #60a5fa; }
        //   .intention-quadrant-badge { background: rgba(96,165,250,0.15); color: #60a5fa; }
        //
        // .intention-type-creativo-debil
        //   .intention-quadrant-title { color: #f87171; }
        //   .intention-quadrant-badge { background: rgba(248,113,113,0.15); color: #f87171; }
    }

    // ══════════════════════════════════════════════════════════════════════
    // 9. KEYFRAMES
    // ══════════════════════════════════════════════════════════════════════
    static class Keyframes {
        // pointPulse 1.5s ease-in-out infinite
        //   0%/100% → filter: drop-shadow(0 0 4px var(--qColor, #a78bfa))
        //   50%     → filter: drop-shadow(0 0 12px var(--qColor)) drop-shadow(0 0 20px rgba(167,139,250,0.3))
        //
        // fadeInUp (usado inline en SVG)
        //   Usa animaciones CSS inline: animation: fadeInUp {dur} {ease} {delay} forwards
        //   Definido globalmente para fadeInUp
    }

    // ══════════════════════════════════════════════════════════════════════
    // 10. ANIMACIÓN  (animations.js ~línea 195)
    // ══════════════════════════════════════════════════════════════════════
    static class Animation {
        // Punto principal
        static class Point {
            static double fromScale  = 0;
            static double fromOpacity = 0;
            static double durationS  = 0.6;
            static double delayS     = 0.3;
            static String ease       = "elastic.out(1, 0.4)";
        }
        // Punto interior blanco
        static class InnerDot {
            static double fromScale  = 0;
            static double fromOpacity = 0;
            static double durationS  = 0.4;
            static double delayS     = 0.6;
            static String ease       = "back.out(3)";
        }
        // Todos los textos SVG
        static class Labels {
            static double fromY      = 8;
            static double fromOpacity = 0;
            static double durationS  = 0.25;
            static double staggerS   = 0.03;
            static String ease       = "power2.out";
        }
        // Label inferior (.chart-entrance)
        static class BottomLabel {
            static double delayS = 0.7;
            // Usa animateScaleIn: scale 0→1, back.out(2)
        }
    }

    // ══════════════════════════════════════════════════════════════════════
    // 11. HTML — Panel en index.html ~línea 679
    // ══════════════════════════════════════════════════════════════════════
    static class HtmlPanel {
        static String title           = "MAPA DE INTENCIÓN";
        static String titleColor      = "#fb923c";
        static String subtitle        = "Tipo de interés del usuario — No todo clic significa intención real";
        static String containerId     = "intentionMapChart";
        static String glassPanel      = "true";
        static String padding         = "20px";
    }
}
