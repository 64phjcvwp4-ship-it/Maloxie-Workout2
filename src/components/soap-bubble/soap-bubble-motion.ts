export type SoapBubbleSpring = { value: number; velocity: number };

type ContactBox = { x: number; y: number; width: number; height: number; radius: number };

/** Eligibility is measured before pressing, so distant buttons never reach. */
export function soapBubbleContactStrength(a: ContactBox, b: ContactBox) {
  const radius =
    Math.min(a.radius, a.width / 2, a.height / 2) + Math.min(b.radius, b.width / 2, b.height / 2);
  // Distance to the Minkowski sum includes diagonal gaps and pill ends.
  const x = Math.abs(a.x - b.x) - (a.width + b.width) / 2 + radius;
  const y = Math.abs(a.y - b.y) - (a.height + b.height) / 2 + radius;
  const gap = Math.max(
    0,
    Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(Math.max(x, y), 0) - radius,
  );
  const diameter = Math.min(a.width, a.height, b.width, b.height);
  const t = Math.min(1, Math.max(0, (gap / diameter - 0.25) / 0.07));
  return 1 - t * t * (3 - 2 * t);
}

export function stepSoapBubblePress(spring: SoapBubbleSpring, pressed: boolean, dt: number) {
  const stiffness = pressed ? 1250 : 420;
  const damping = pressed ? 40 : 16;
  const steps = Math.max(1, Math.ceil(dt * 240));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    spring.velocity +=
      ((Number(pressed) - spring.value) * stiffness - spring.velocity * damping) * h;
    spring.value += spring.velocity * h;
  }
  if (Math.abs(Number(pressed) - spring.value) + Math.abs(spring.velocity) < 0.001) {
    spring.value = Number(pressed);
    spring.velocity = 0;
  }
}
