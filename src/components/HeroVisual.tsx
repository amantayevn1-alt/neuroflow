"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";

// 3D загружается лениво и только в браузере
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false, loading: () => null });

type Mode = "static" | "webgl";

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// Детерминированные позиции узлов для статичной версии (округлены, чтобы не было hydration mismatch)
const STATIC_NODES = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  const radius = i % 2 === 0 ? 44 : 36;
  return {
    left: `${(50 + Math.cos(angle) * radius).toFixed(2)}%`,
    top: `${(50 + Math.sin(angle) * radius).toFixed(2)}%`,
  };
});

function StaticCore({ dimmed }: { dimmed: boolean }) {
  return (
    <div className="core-fallback" style={{ opacity: dimmed ? 0 : 1, transition: "opacity 0.8s ease" }}>
      <div className="core-fallback__ring" style={{ width: "88%", aspectRatio: "1" }} />
      <div className="core-fallback__ring" style={{ width: "64%", aspectRatio: "1", borderColor: "rgb(139 92 246 / 0.22)" }} />
      <div className="core-fallback__spin">
        {STATIC_NODES.map((n, i) => (
          <span key={i} className="core-fallback__node" style={{ left: n.left, top: n.top }} />
        ))}
      </div>
      <div className="core-fallback__orb" />
    </div>
  );
}

export function HeroVisual() {
  const [mode, setMode] = useState<Mode>("static");
  const [lite, setLite] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !hasWebGL()) return;
    const small = window.matchMedia("(max-width: 767px)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    setLite(small || coarse);
    setMode("webgl");
  }, []);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[340px] sm:max-w-[460px] lg:max-w-[580px]" aria-hidden="true">
      <div className="core-fallback__glow left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
      <StaticCore dimmed={mode === "webgl" && ready} />
      {mode === "webgl" ? (
        <div className="absolute inset-0" style={{ opacity: ready ? 1 : 0, transition: "opacity 1s ease" }}>
          <SceneBoundary onError={() => setMode("static")}>
            <HeroScene lite={lite} onReady={() => setReady(true)} />
          </SceneBoundary>
        </div>
      ) : null}
    </div>
  );
}
