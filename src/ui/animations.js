function initGSAP() {
    if (typeof gsap === "undefined") return;
    var plugins = [];
    if (typeof ScrollTrigger !== "undefined") plugins.push(ScrollTrigger);
    if (typeof DrawSVGPlugin !== "undefined") plugins.push(DrawSVGPlugin);
    if (typeof MorphSVGPlugin !== "undefined") plugins.push(MorphSVGPlugin);
    if (typeof TextPlugin !== "undefined") plugins.push(TextPlugin);
    if (typeof Flip !== "undefined") plugins.push(Flip);
    if (typeof MotionPathPlugin !== "undefined") plugins.push(MotionPathPlugin);
    if (typeof CustomEase !== "undefined") plugins.push(CustomEase);
    if (typeof EasePack !== "undefined") plugins.push(EasePack);
    if (plugins.length) gsap.registerPlugin.apply(gsap, plugins);
}

function animatePanelStagger(panels, delay) {
    if (typeof gsap === "undefined") return;
    gsap.fromTo(panels,
        { opacity: 0, y: 30, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: delay || 0.08, ease: "power3.out", overwrite: "auto" }
    );
}

function animateSVGDraw(svg, selector, duration) {
    if (!svg || typeof gsap === "undefined") return;
    if (typeof DrawSVGPlugin !== "undefined") {
        const paths = svg.querySelectorAll(selector || "path");
        gsap.fromTo(paths, { drawSVG: "0%" }, { drawSVG: "100%", duration: duration || 1.2, ease: "power2.inOut" });
    } else {
        const paths = svg.querySelectorAll(selector || "path");
        paths.forEach(p => {
            const len = p.getTotalLength ? p.getTotalLength() : 0;
            if (!len) return;
            gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
            gsap.to(p, { strokeDashoffset: 0, duration: (duration || 1.2), ease: "power2.inOut" });
        });
    }
}

function animateScaleIn(el, delay) {
    if (!el || typeof gsap === "undefined") return;
    gsap.fromTo(el, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, delay: delay || 0, ease: "back.out(2)" });
}

function animateFadeUp(el, delay, duration) {
    if (!el || typeof gsap === "undefined") return;
    gsap.fromTo(el, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: duration || 0.4, delay: delay || 0, ease: "power3.out" });
}

function animateFadeLeft(el, delay) {
    if (!el || typeof gsap === "undefined") return;
    gsap.fromTo(el, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, delay: delay || 0, ease: "power3.out" });
}

function animateBarGrow(el, widthPct, delay, duration) {
    if (!el || typeof gsap === "undefined") return;
    gsap.fromTo(el, { width: "0%" }, { width: widthPct + "%", duration: duration || 0.6, delay: delay || 0, ease: "expo.out" });
}

function animateRingDraw(circle, score) {
    if (!circle || typeof gsap === "undefined") return;
    const circ = parseFloat(circle.getAttribute("data-circ") || circle.getAttribute("data-circ2"));
    if (!circ) return;
    const offset = circ - (score / 100) * circ;
    gsap.set(circle, { strokeDashoffset: circ });
    gsap.to(circle, { strokeDashoffset: offset, duration: 1, ease: "back.out(2)", delay: 0.1 });
}

function animateRingDrawSVG(circle, score) {
    if (!circle || typeof gsap === "undefined") return;
    if (typeof DrawSVGPlugin !== "undefined") {
        gsap.fromTo(circle, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.2, ease: "back.out(2)", delay: 0.1 });
    } else {
        animateRingDraw(circle, score);
    }
}

function animateStaggeredChildren(parent, childSelector, fromVars, toVars) {
    if (!parent || typeof gsap === "undefined") return;
    const children = parent.querySelectorAll(childSelector);
    if (!children.length) return;
    gsap.fromTo(children,
        fromVars || { opacity: 0, y: 15 },
        toVars || { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: "power3.out" }
    );
}

function animateCountUp(el, target, suffix, duration) {
    if (!el || typeof gsap === "undefined") return;
    const isPct = suffix === "%";
    const obj = { val: 0 };
    gsap.to(obj, {
        val: target, duration: duration || 0.8, ease: "power2.out",
        onUpdate: function () {
            const v = isPct ? obj.val.toFixed(1) : (typeof target === "number" ? obj.val.toFixed(0) : Math.round(obj.val));
            el.innerText = v + (suffix || "");
        }
    });
}

function animateCountUpText(el, targetText, duration) {
    if (!el || typeof gsap === "undefined") return;
    if (typeof TextPlugin !== "undefined") {
        gsap.to(el, { text: targetText, duration: duration || 0.8, ease: "power2.out" });
    } else {
        el.innerText = targetText;
    }
}

function animateTabSwitch(oldTab, newTab) {
    if (typeof gsap === "undefined") return;
    if (oldTab) gsap.to(oldTab, { opacity: 0, x: -20, duration: 0.15, ease: "power2.in" });
    if (newTab) gsap.fromTo(newTab, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.3, delay: 0.12, ease: "power3.out" });
}

function animateTimeline(steps) {
    if (typeof gsap === "undefined") return null;
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    steps.forEach(step => {
        if (step.from && step.to) tl.fromTo(step.target, step.from, step.to, step.position);
        else if (step.from) tl.from(step.target, step.from, step.position);
        else if (step.to) tl.to(step.target, step.to, step.position);
    });
    return tl;
}

// ============================================================
// COMPONENT-SPECIFIC ANIMATION ORCHESTRATORS
// Called AFTER the render function fills the container HTML
// ============================================================

function animateCausalFlow(container) {
    if (!container || typeof gsap === "undefined") return;
    const tl = gsap.timeline();
    const stages = container.querySelectorAll(".flow-stage");
    tl.fromTo(stages,
        { opacity: 0, y: 16, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.07, ease: "back.out(1.4)" }
    );
    const arrows = container.querySelectorAll(".flow-stage-arrow");
    tl.fromTo(arrows, { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 0.3, stagger: 0.07, ease: "power2.out" }, "-=0.35");
    const drops = container.querySelectorAll(".flow-stage-drop");
    tl.fromTo(drops, { opacity: 0, x: 8 }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.06 }, "-=0.4");
    const bars = container.querySelectorAll(".flow-stage-bar-fill");
    tl.fromTo(bars, { width: "0%" }, { width: function(i, el) { return el.getAttribute("data-width") + "%"; }, duration: 0.65, stagger: 0.08, ease: "power3.out" }, "-=0.5");
}

function animateHeatmap(container) {
    if (!container || typeof gsap === "undefined") return;
    const blocks = container.querySelectorAll(".heatmap-block");
    gsap.fromTo(blocks,
        { opacity: 0, scale: 0.96, y: 24 },
        { opacity: 1, scale: 1, y: 0, duration: 0.70, stagger: 0.10, ease: "expo.out", onComplete: () => {
            blocks.forEach(b => {
                b.classList.add("animating");
                setTimeout(() => b.classList.remove("animating"), 700);
            });
        } }
    );
}

function animateRetentionCurve(container, svg) {
    if (!container || typeof gsap === "undefined") return;
    if (svg) animateSVGDraw(svg, "path.chart-svg-path", 1.8);
    const circles = container.querySelectorAll("circle.chart-svg-point");
    if (circles.length) {
        gsap.fromTo(circles,
            { scale: 0, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.50, stagger: 0.12, ease: "elastic.out(1, 0.75)" }
        );
    }
    const labels = container.querySelectorAll("text.chart-svg-label, text[font-size='11'], text[font-size='10']");
    gsap.fromTo(labels,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.60, stagger: 0.08, ease: "power3.out" }
    );
}

function animateStorytellingCurve(container, svg) {
    if (!container || typeof gsap === "undefined") return;
    if (svg) animateSVGDraw(svg, "path.chart-svg-path", 1.8);
    const circles = container.querySelectorAll("circle.chart-svg-point");
    if (circles.length) {
        gsap.fromTo(circles,
            { scale: 0, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.50, stagger: 0.12, ease: "elastic.out(1, 0.75)" }
        );
    }
    const annotations = container.querySelectorAll(".story-annotation, text.story-annotation");
    gsap.fromTo(annotations,
        { opacity: 0, y: 10, scale: 0.8 },
        { opacity: 1, y: 0, scale: 1, duration: 0.50, stagger: 0.08, ease: "power3.out" }
    );
}

function animateIntentionMap(container, svg) {
    if (!container || typeof gsap === "undefined") return;
    const point = container.querySelector(".intention-point, .vp-point");
    if (point) {
        gsap.fromTo(point,
            { scale: 0, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.6, ease: "elastic.out(1, 0.4)", delay: 0.3 }
        );
    }
    const innerDot = container.querySelector("circle[fill='#fff']");
    if (innerDot) {
        gsap.fromTo(innerDot,
            { scale: 0, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.4, delay: 0.6, ease: "back.out(3)" }
        );
    }
    const labels = container.querySelectorAll("text");
    gsap.fromTo(labels,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.25, stagger: 0.03, ease: "power2.out" }
    );
    const labelDiv = container.querySelector('[class*="chart-entrance"]');
    if (labelDiv) animateScaleIn(labelDiv, 0.7);
}

function animateViralityProfit(container, svg) {
    if (!container || typeof gsap === "undefined") return;
    const point = container.querySelector(".vp-dot, .vp-point");
    if (point) {
        gsap.fromTo(point,
            { scale: 0, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.6, ease: "elastic.out(1, 0.4)", delay: 0.3 }
        );
    }
    const outerRing = container.querySelector("circle[fill='none']");
    if (outerRing) {
        gsap.fromTo(outerRing,
            { scale: 0, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.5, delay: 0.5, ease: "back.out(3)" }
        );
    }
    const labels = container.querySelectorAll("text");
    gsap.fromTo(labels,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.25, stagger: 0.03, ease: "power2.out" }
    );
    const dashLine = container.querySelector("line[stroke-dasharray]");
    if (dashLine) {
        gsap.fromTo(dashLine,
            { strokeDashoffset: function() { return dashLine.getTotalLength ? dashLine.getTotalLength() : 500; }, opacity: 0 },
            { strokeDashoffset: 0, opacity: 1, duration: 0.6, delay: 0.2, ease: "power2.inOut" }
        );
    }
    const labelDiv = container.querySelector('[class*="chart-entrance"]');
    if (labelDiv) animateScaleIn(labelDiv, 0.7);
}

function animatePerceptualRadar(container, svg) {
    if (!container || typeof gsap === "undefined") return;
    if (!svg) return;
    const rings = svg.querySelectorAll("path[fill='none']");
    if (rings.length) {
        gsap.fromTo(rings,
            { scale: 0, opacity: 0, transformOrigin: "50% 50%" },
            { scale: 1, opacity: 1, duration: 0.4, stagger: 0.08, ease: "back.out(2)" }
        );
    }
    const lines = svg.querySelectorAll("line");
    gsap.fromTo(lines,
        { opacity: 0 },
        { opacity: 1, duration: 0.3, stagger: 0.04, ease: "power2.out" }
    );
    const dataPoly = svg.querySelector("path[fill*='rgba(99, 102, 241']");
    if (dataPoly) {
        gsap.fromTo(dataPoly,
            { scale: 0.5, opacity: 0, transformOrigin: "50% 50%" },
            { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(2)", delay: 0.3 }
        );
    }
    const pts = svg.querySelectorAll("circle.chart-svg-point");
    if (pts.length) {
        gsap.fromTo(pts,
            { scale: 0, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.3, stagger: 0.05, ease: "back.out(3)", delay: 0.4 }
        );
    }
    const dimLabels = svg.querySelectorAll("text[font-size='10']");
    gsap.fromTo(dimLabels,
        { opacity: 0, y: 4 },
        { opacity: 1, y: 0, duration: 0.25, stagger: 0.04, ease: "power2.out", delay: 0.2 }
    );
    const overallLabel = container.querySelector('[class*="chart-entrance"]');
    if (overallLabel) animateFadeUp(overallLabel, 0.6);
}

function animateEmotionalIntensity(container) {
    if (!container || typeof gsap === "undefined") return;
    const rows = container.querySelectorAll(".emotion-bar-row");
    gsap.fromTo(rows,
        { opacity: 0, x: -20 },
        { opacity: 1, x: 0, duration: 0.4, stagger: 0.08, ease: "power3.out" }
    );
    const fills = container.querySelectorAll(".emotion-bar-fill");
    fills.forEach(fill => {
        const w = fill.style.width;
        fill.style.width = "0%";
        gsap.to(fill, { width: w, duration: 0.6, ease: "expo.out", delay: 0.2 });
    });
    const interp = container.querySelector(".emotion-interpretation");
    if (interp) animateFadeUp(interp, 0.5);
}

function animateCreativeFatigue(container) {
    if (!container || typeof gsap === "undefined") return;
    const indicators = container.querySelectorAll(".fatigue-indicator");
    gsap.fromTo(indicators,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.08, ease: "power3.out" }
    );
    const fills = container.querySelectorAll(".fatigue-indicator-fill");
    fills.forEach(fill => {
        const w = fill.style.width;
        fill.style.width = "0%";
        gsap.to(fill, { width: w, duration: 0.5, ease: "expo.out", delay: 0.15 });
    });
    const overall = container.querySelector(".fatigue-overall");
    if (overall) animateFadeUp(overall, 0.6);
}

function animateAlgorithmEfficiency(container) {
    if (!container || typeof gsap === "undefined") return;
    const rows = container.querySelectorAll(".algo-metric-row, .chart-entrance");
    gsap.fromTo(rows,
        { opacity: 0, x: -25 },
        { opacity: 1, x: 0, duration: 0.4, stagger: 0.07, ease: "power3.out" }
    );
    const diag = container.querySelector(".algo-diagnosis");
    if (diag) animateFadeUp(diag, 0.5);
}

function animateCreativeScore(container) {
    if (!container || typeof gsap === "undefined") return;
    const circle = container.querySelector("circle[data-circ]");
    const score = container.querySelector("text[font-size='22']");
    if (circle) {
        const circ = parseFloat(circle.getAttribute("data-circ"));
        const offset = parseFloat(circle.getAttribute("data-offset"));
        if (circ) {
            gsap.set(circle, { strokeDashoffset: circ });
            gsap.to(circle, { strokeDashoffset: offset, duration: 1.2, ease: "back.out(2)", delay: 0.15 });
        }
    }
    if (score && typeof TextPlugin !== "undefined") {
        const finalVal = score.textContent;
        score.textContent = "0";
        gsap.to(score, { text: finalVal, duration: 0.8, delay: 0.3, ease: "power2.out" });
    }
    const label = container.querySelector('[style*="border-radius:6px"][style*="font-weight:700"]');
    if (label) animateScaleIn(label, 0.4);
    const contribs = container.querySelectorAll('[style*="display:flex"][style*="align-items:center"][style*="gap:8px"]');
    if (contribs.length) {
        gsap.fromTo(contribs,
            { opacity: 0, x: -15 },
            { opacity: 1, x: 0, duration: 0.3, stagger: 0.05, ease: "power2.out", delay: 0.5 }
        );
    }
}

function animateScalability(container) {
    if (!container || typeof gsap === "undefined") return;
    const circle = container.querySelector("circle[data-circ2]");
    if (circle) {
        const circ = parseFloat(circle.getAttribute("data-circ2"));
        const offset = parseFloat(circle.getAttribute("data-offset2"));
        if (circ) {
            gsap.set(circle, { strokeDashoffset: circ });
            gsap.to(circle, { strokeDashoffset: offset, duration: 1.2, ease: "back.out(2)", delay: 0.15 });
        }
    }
    const signals = container.querySelectorAll("span[style*='border-radius:0'][style*='font-weight:600']");
    if (signals.length) {
        gsap.fromTo(signals,
            { scale: 0, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.35, stagger: 0.06, ease: "back.out(2.5)" }
        );
    }
}

function animatePriorities(container) {
    if (!container || typeof gsap === "undefined") return;
    const items = container.querySelectorAll('[class*="chart-entrance"]');
    gsap.fromTo(items,
        { opacity: 0, x: -20 },
        { opacity: 1, x: 0, duration: 0.35, stagger: 0.06, ease: "power3.out" }
    );
    const fills = container.querySelectorAll("[data-width]");
    fills.forEach(fill => {
        const w = fill.getAttribute("data-width");
        fill.style.width = "0%";
        gsap.to(fill, { width: w + "%", duration: 0.5, ease: "expo.out", delay: 0.15 });
    });
}

function animatePsychMatrix(container) {
    if (!container || typeof gsap === "undefined") return;
    const cards = container.querySelectorAll('[style*="grid-template-columns"] > div');
    if (cards.length) {
        gsap.fromTo(cards,
            { opacity: 0, rotationY: 90, transformPerspective: 600 },
            { opacity: 1, rotationY: 0, duration: 0.5, stagger: 0.08, ease: "back.out(2)" }
        );
    }
    const bars = container.querySelectorAll('[style*="height:6px"] > div');
    bars.forEach(bar => {
        const w = bar.style.width;
        bar.style.width = "0%";
        gsap.to(bar, { width: w, duration: 0.6, ease: "expo.out", delay: 0.2 });
    });
    const diag = container.querySelector("div[style*='font-size:10px;color:var(--text-secondary)'");
    if (diag) animateFadeUp(diag, 0.5);
}

function animateFunnelAida(container) {
    if (!container || typeof gsap === "undefined") return;
    const cards = container.querySelectorAll('[style*="flex:1"][style*="min-width"]');
    if (cards.length) {
        gsap.fromTo(cards,
            { opacity: 0, y: 30, scaleY: 0.7, transformOrigin: "bottom center" },
            { opacity: 1, y: 0, scaleY: 1, duration: 0.45, stagger: 0.08, ease: "back.out(1.7)" }
        );
    }
    const diag = container.querySelector("div[style*='font-size:11px;color:var(--text-secondary)'");
    if (diag) animateFadeUp(diag, 0.5);
}

function animateFauxRoas(container) {
    if (!container || typeof gsap === "undefined") return;
    const items = container.querySelectorAll('[style*="border-radius:8px"]');
    if (items.length) {
        gsap.fromTo(items,
            { opacity: 0, x: 40 },
            { opacity: 1, x: 0, duration: 0.45, stagger: 0.1, ease: "power3.out" }
        );
    }
}

function animateBottleneck(container) {
    if (!container || typeof gsap === "undefined") return;
    const title = container.querySelector(".bottleneck-title");
    if (title) animateFadeUp(title, 0);
    const diag = container.querySelector(".bottleneck-diagnosis");
    if (diag) animateFadeUp(diag, 0.15);
    const bars = container.querySelectorAll(".bottleneck-stage-bar");
    if (bars.length) {
        gsap.fromTo(bars,
            { opacity: 0, scaleX: 0, transformOrigin: "left center" },
            { opacity: 1, scaleX: 1, duration: 0.4, stagger: 0.06, ease: "expo.out" }
        );
    }
}

function animateAlerts(container) {
    if (!container || typeof gsap === "undefined") return;
    const items = container.querySelectorAll(".alert-item");
    if (items.length) {
        gsap.fromTo(items,
            { opacity: 0, x: 30 },
            { opacity: 1, x: 0, duration: 0.35, stagger: 0.08, ease: "power3.out" }
        );
    }
}

function animateReadings(container) {
    if (!container || typeof gsap === "undefined") return;
    const items = container.querySelectorAll(".reading-item");
    if (items.length) {
        gsap.fromTo(items,
            { opacity: 0, x: -20 },
            { opacity: 1, x: 0, duration: 0.3, stagger: 0.05, ease: "power3.out" }
        );
    }
}

function animatePatterns(container) {
    if (!container || typeof gsap === "undefined") return;
    const items = container.querySelectorAll(".pattern-item");
    if (items.length) {
        gsap.fromTo(items,
            { opacity: 0, scale: 0.85 },
            { opacity: 1, scale: 1, duration: 0.35, stagger: 0.07, ease: "back.out(2)" }
        );
    }
}

function animateHypotheses(container) {
    if (!container || typeof gsap === "undefined") return;
    const items = container.querySelectorAll(".hypothesis-box");
    if (items.length) {
        gsap.fromTo(items,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.35, stagger: 0.06, ease: "power3.out" }
        );
    }
}

function animateRecommendations(container) {
    if (!container || typeof gsap === "undefined") return;
    const items = container.querySelectorAll(".recommendation-item");
    if (items.length) {
        gsap.fromTo(items,
            { opacity: 0, x: 15 },
            { opacity: 1, x: 0, duration: 0.35, stagger: 0.05, ease: "power3.out" }
        );
    }
}

function animatePerceptualIntelligence(container) {
    if (!container || typeof gsap === "undefined") return;
    const items = container.querySelectorAll(".perceptual-insight");
    if (items.length) {
        gsap.fromTo(items,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.35, stagger: 0.06, ease: "power3.out" }
        );
    }
}

function animateAttentionAnalysis(container) {
    if (!container || typeof gsap === "undefined") return;
    const badges = container.querySelectorAll("span.badge");
    gsap.fromTo(badges,
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 0.3, stagger: 0.06, ease: "back.out(2)" }
    );
    const sections = container.querySelectorAll(".attention-section");
    if (sections.length) {
        gsap.fromTo(sections,
            { opacity: 0, y: 15 },
            { opacity: 1, y: 0, duration: 0.3, stagger: 0.05, ease: "power3.out" }
        );
    }
}

function animateContradictions(container) {
    if (!container || typeof gsap === "undefined") return;
    const items = container.querySelectorAll(".hypothesis-box");
    if (items.length) {
        gsap.fromTo(items,
            { opacity: 0, x: -15, scale: 0.95 },
            { opacity: 1, x: 0, scale: 1, duration: 0.35, stagger: 0.06, ease: "power3.out" }
        );
    }
}

function animateSummaryRibbonValue(el, value, suffix) {
    animateCountUp(el, value, suffix, 0.6);
}

function animateResultsCard(card) {
    if (!card || typeof gsap === "undefined") return;
    gsap.fromTo(card,
        { opacity: 0, x: 30 },
        { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }
    );
}

function animateCampaignList(container) {
    if (!container || typeof gsap === "undefined") return;
    const items = container.querySelectorAll(".campaign-item, .saved-campaign-entry");
    if (items.length) {
        gsap.fromTo(items,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.3, stagger: 0.04, ease: "power2.out" }
        );
    }
}

function animateOverlay(overlay) {
    if (!overlay || typeof gsap === "undefined") return;
    const tl = gsap.timeline();
    tl.fromTo(overlay, { opacity: 0, backdropFilter: "blur(0px)" }, { opacity: 1, backdropFilter: "blur(4px)", duration: 0.3 });
    tl.fromTo(overlay.querySelector(".analysis-overlay-content"), { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)" }, "-=0.15");
}

function animateOverlayHide(overlay) {
    if (!overlay || typeof gsap === "undefined") return;
    gsap.to(overlay, { opacity: 0, duration: 0.2, onComplete: function() { overlay.style.display = "none"; } });
}

function animateExportModal(modal) {
    if (!modal || typeof gsap === "undefined") return;
    gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    gsap.fromTo(modal.querySelector(".analysis-overlay-content"), { scale: 0.8, opacity: 0, y: 30 }, { scale: 1, opacity: 1, y: 0, duration: 0.4, ease: "back.out(2)" });
}
