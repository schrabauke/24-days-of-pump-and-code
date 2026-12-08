
(() => {
  // Respect accessibility preferences
  if (window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches) return;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  canvas.id = "snowfall-canvas";

  Object.assign(canvas.style, {
    position: "fixed",
    top: "0",
    left: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "9999"
  });

  document.body.appendChild(canvas);

  let width;
  let height;
  let snowflakes = [];

  const snowflakeCount = 90;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createSnowflake() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 3 + 1,
      speed: Math.random() * 1.5 + 0.5,
      wind: Math.random() * 0.8 - 0.4,
      opacity: Math.random() * 0.6 + 0.3
    };
  }

  function initializeSnow() {
    snowflakes = [];

    for (let i = 0; i < snowflakeCount; i++) {
      snowflakes.push(createSnowflake());
    }
  }

  function animateSnow() {
    ctx.clearRect(0, 0, width, height);

    snowflakes.forEach((flake) => {
      ctx.beginPath();

      ctx.arc(
        flake.x,
        flake.y,
        flake.radius,
        0,
        Math.PI * 2
      );

      ctx.fillStyle = `rgba(255,255,255,${flake.opacity})`;
      ctx.fill();

      flake.y += flake.speed;
      flake.x += flake.wind;

      if (flake.y > height + 5) {
        flake.y = -5;
        flake.x = Math.random() * width;
      }

      if (flake.x > width + 5) flake.x = -5;
      if (flake.x < -5) flake.x = width + 5;
    });

    requestAnimationFrame(animateSnow);
  }

  resizeCanvas();
  initializeSnow();
  animateSnow();

  window.addEventListener("resize", resizeCanvas);
})();
