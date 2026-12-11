#include <metal_stdlib>
using namespace metal;

struct PulseUniforms {
  float time;
  float2 resolution;
  float pulseCount;
  float _pad;
  float4 pulses[8];
};

struct VertexOut {
  float4 position [[position]];
  float2 uv;
};

vertex VertexOut pulse_vertex(uint vid [[vertex_id]]) {
  // Full-screen triangle
  float2 positions[3] = { float2(-1.0, -1.0), float2(3.0, -1.0), float2(-1.0, 3.0) };
  VertexOut out;
  out.position = float4(positions[vid], 0.0, 1.0);
  out.uv = positions[vid] * 0.5 + 0.5;
  return out;
}

fragment float4 pulse_fragment(VertexOut in [[stage_in]],
                               constant PulseUniforms &u [[buffer(0)]]) {
  float2 frag = float2(in.position.x, u.resolution.y - in.position.y);
  float2 uv = frag / u.resolution;
  float2 p = (uv - 0.5) * float2(u.resolution.x / u.resolution.y, 1.0);

  float field = 0.0;
  for (int i = 0; i < 8; i++) {
    if (float(i) >= u.pulseCount) break;
    float2 origin = (u.pulses[i].xy / u.resolution - 0.5)
                    * float2(u.resolution.x / u.resolution.y, 1.0);
    // Flip Y to match UIKit top-left
    origin.y = -origin.y;
    float age = max(u.time - u.pulses[i].z, 0.0);
    float radius = age * 0.55;
    float d = abs(length(p - origin) - radius);
    float ring = smoothstep(0.04, 0.0, d) * exp(-age * 0.7);
    field += ring;
  }

  float glow = exp(-dot(p, p) * 1.8) * 0.35;
  float wave = 0.5 + 0.5 * sin(u.time * 1.2 + length(p) * 8.0);
  float3 base = float3(0.02, 0.05, 0.10) + float3(0.05, 0.12, 0.22) * wave * glow;
  float3 accent = float3(0.15, 0.85, 0.95) * field
                + float3(0.95, 0.35, 0.55) * field * field;
  float3 color = base + accent;
  color += float3(0.02, 0.03, 0.05) * (1.0 - smoothstep(0.0, 1.2, length(p)));
  return float4(color, 1.0);
}
