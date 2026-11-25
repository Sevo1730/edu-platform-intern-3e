/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React from "react";

export function TweakSection({ label, children }: any) {
  return (
    <>
      <div className="twk-sect">{label}</div>
      {children}
    </>
  );
}

export function TweakRow({ label, value, children, inline = false }: any) {
  return (
    <div className={inline ? "twk-row twk-row-h" : "twk-row"}>
      <div className="twk-lbl">
        <span>{label}</span>
        {value != null && <span className="twk-val">{value}</span>}
      </div>
      {children}
    </div>
  );
}

export function TweakSlider({ label, value, min = 0, max = 100, step = 1, unit = "", onChange }: any) {
  return (
    <TweakRow label={label} value={`${value}${unit}`}>
      <input
        type="range"
        className="twk-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </TweakRow>
  );
}

export function TweakToggle({ label, value, onChange }: any) {
  return (
    <div className="twk-row twk-row-h">
      <div className="twk-lbl">
        <span>{label}</span>
      </div>
      <button
        type="button"
        className="twk-toggle"
        data-on={value ? "1" : "0"}
        role="switch"
        aria-checked={!!value}
        onClick={() => onChange(!value)}
      >
        <i />
      </button>
    </div>
  );
}

export function TweakRadio({ label, value, options, onChange }: any) {
  const trackRef = React.useRef(null);
  const [dragging, setDragging] = React.useState(false);
  const opts = options.map((option) => (typeof option === "object" ? option : { value: option, label: option }));
  const index = Math.max(0, opts.findIndex((option) => option.value === value));
  const count = opts.length;
  const valueRef = React.useRef(value);

  React.useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const segmentAt = (clientX: number) => {
    const rect = trackRef.current.getBoundingClientRect();
    const inner = rect.width - 4;
    const currentIndex = Math.floor(((clientX - rect.left - 2) / inner) * count);

    return opts[Math.max(0, Math.min(count - 1, currentIndex))].value;
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    const initialValue = segmentAt(event.clientX);

    if (initialValue !== valueRef.current) onChange(initialValue);

    const move = (nextEvent: PointerEvent) => {
      if (!trackRef.current) return;

      const nextValue = segmentAt(nextEvent.clientX);

      if (nextValue !== valueRef.current) onChange(nextValue);
    };

    const up = () => {
      setDragging(false);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <TweakRow label={label}>
      <div
        ref={trackRef}
        role="radiogroup"
        onPointerDown={handlePointerDown}
        className={dragging ? "twk-seg dragging" : "twk-seg"}
      >
        <div
          className="twk-seg-thumb"
          style={{
            left: `calc(2px + ${index} * (100% - 4px) / ${count})`,
            width: `calc((100% - 4px) / ${count})`,
          }}
        />
        {opts.map((option) => (
          <button key={option.value} type="button" role="radio" aria-checked={option.value === value}>
            {option.label}
          </button>
        ))}
      </div>
    </TweakRow>
  );
}

export function TweakSelect({ label, value, options, onChange }: any) {
  return (
    <TweakRow label={label}>
      <select className="twk-field" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => {
          const valueToUse = typeof option === "object" ? option.value : option;
          const labelToUse = typeof option === "object" ? option.label : option;

          return (
            <option key={valueToUse} value={valueToUse}>
              {labelToUse}
            </option>
          );
        })}
      </select>
    </TweakRow>
  );
}

export function TweakText({ label, value, placeholder, onChange }: any) {
  return (
    <TweakRow label={label}>
      <input
        className="twk-field"
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </TweakRow>
  );
}

export function TweakNumber({ label, value, min, max, step = 1, unit = "", onChange }: any) {
  const startRef = React.useRef({ x: 0, val: 0 });

  const clamp = (next: number) => {
    if (min != null && next < min) return min;
    if (max != null && next > max) return max;
    return next;
  };

  const handleScrubStart = (event: React.PointerEvent<HTMLSpanElement>) => {
    event.preventDefault();
    startRef.current = { x: event.clientX, val: value };

    const decimals = (String(step).split(".")[1] || "").length;

    const move = (nextEvent: PointerEvent) => {
      const deltaX = nextEvent.clientX - startRef.current.x;
      const raw = startRef.current.val + deltaX * step;
      const snapped = Math.round(raw / step) * step;
      onChange(clamp(Number(snapped.toFixed(decimals))));
    };

    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <div className="twk-num">
      <span className="twk-num-lbl" onPointerDown={handleScrubStart}>
        {label}
      </span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(clamp(Number(event.target.value)))}
      />
      {unit && <span className="twk-num-unit">{unit}</span>}
    </div>
  );
}

export function TweakColor({ label, value, onChange }: any) {
  return (
    <div className="twk-row twk-row-h">
      <div className="twk-lbl">
        <span>{label}</span>
      </div>
      <input type="color" className="twk-swatch" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

export function TweakButton({ label, onClick, secondary = false }: any) {
  return (
    <button type="button" className={secondary ? "twk-btn secondary" : "twk-btn"} onClick={onClick}>
      {label}
    </button>
  );
}
