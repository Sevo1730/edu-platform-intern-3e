export function NurturaBackground() {
  return (
    <>
      <div
        className="wash"
        style={{
          top: -100,
          right: -100,
          width: 500,
          height: 500,
          background: "radial-gradient(circle, var(--sage) 0%, transparent 70%)",
          opacity: 0.25,
        }}
      />
      <div
        className="wash"
        style={{
          top: 200,
          left: -100,
          width: 400,
          height: 400,
          background: "radial-gradient(circle, var(--sky) 0%, transparent 70%)",
          opacity: 0.25,
        }}
      />
    </>
  );
}
