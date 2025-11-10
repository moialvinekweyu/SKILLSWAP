// Simple Jitsi room URL generator for MVP
// In production, consider server-side signed tokens or room naming rules.
export function generateJitsiRoomUrl() {
  const room = 'skillswap-' + Math.random().toString(36).slice(2, 10)
  return `https://meet.jit.si/${room}`
}
