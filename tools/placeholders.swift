// Generates clearly numbered placeholder PNGs.
// usage: swift placeholders.swift <outDir>
import Foundation
import CoreGraphics
import CoreText
import ImageIO
import UniformTypeIdentifiers

struct P {
  let file: String; let w: Int; let h: Int
  let num: String; let title: String; let sub: String
  let bg: (CGFloat, CGFloat, CGFloat); let fg: (CGFloat, CGFloat, CGFloat)
  var style: String = "card"   // card | gallery | corridor
}

let out = CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "."
let cs = CGColorSpace(name: CGColorSpace.sRGB)!

func text(_ ctx: CGContext, _ s: String, size: CGFloat, color: CGColor, cx: CGFloat, y: CGFloat, bold: Bool = true) {
  let font = CTFontCreateWithName((bold ? "Menlo-Bold" : "Menlo-Regular") as CFString, size, nil)
  let attr = NSAttributedString(string: s, attributes: [
    NSAttributedString.Key(kCTFontAttributeName as String): font,
    NSAttributedString.Key(kCTForegroundColorAttributeName as String): color,
  ])
  let line = CTLineCreateWithAttributedString(attr)
  let wdt = CTLineGetTypographicBounds(line, nil, nil, nil)
  ctx.textPosition = CGPoint(x: cx - CGFloat(wdt) / 2, y: y)
  CTLineDraw(line, ctx)
}

func render(_ p: P) {
  let ctx = CGContext(data: nil, width: p.w, height: p.h, bitsPerComponent: 8, bytesPerRow: 0, space: cs,
                      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  let W = CGFloat(p.w), H = CGFloat(p.h)
  let fg = CGColor(srgbRed: p.fg.0, green: p.fg.1, blue: p.fg.2, alpha: 1)
  func fgA(_ a: CGFloat) -> CGColor { CGColor(srgbRed: p.fg.0, green: p.fg.1, blue: p.fg.2, alpha: a) }
  ctx.setFillColor(CGColor(srgbRed: p.bg.0, green: p.bg.1, blue: p.bg.2, alpha: 1))
  ctx.fill(CGRect(x: 0, y: 0, width: W, height: H))

  // subtle grid
  ctx.setStrokeColor(fgA(p.style == "card" ? 0.08 : 0.06)); ctx.setLineWidth(1)
  let step = max(24, H / 18)
  var x: CGFloat = 0; while x < W { ctx.move(to: CGPoint(x: x, y: 0)); ctx.addLine(to: CGPoint(x: x, y: H)); x += step }
  var y: CGFloat = 0; while y < H { ctx.move(to: CGPoint(x: 0, y: y)); ctx.addLine(to: CGPoint(x: W, y: y)); y += step }
  ctx.strokePath()

  if p.style == "card" {
    // diagonals
    ctx.setStrokeColor(fgA(0.18)); ctx.setLineWidth(2)
    ctx.move(to: .zero); ctx.addLine(to: CGPoint(x: W, y: H)); ctx.move(to: CGPoint(x: 0, y: H)); ctx.addLine(to: CGPoint(x: W, y: 0))
    ctx.strokePath()
    // border
    let inset = max(8, H * 0.02)
    ctx.setStrokeColor(fgA(0.7)); ctx.setLineWidth(max(3, H * 0.006))
    ctx.stroke(CGRect(x: inset, y: inset, width: W - inset * 2, height: H - inset * 2))
    // centered label block
    let big = min(H * 0.26, W * 0.16)
    let blockH = big + H * 0.16
    let base = (H - blockH) / 2
    let plateW = min(W * 0.8, big * 4.2)
    ctx.setFillColor(CGColor(srgbRed: p.bg.0, green: p.bg.1, blue: p.bg.2, alpha: 0.85))
    ctx.fill(CGRect(x: (W - plateW) / 2, y: base - H * 0.03, width: plateW, height: blockH + H * 0.06))
    text(ctx, p.sub, size: H * 0.036, color: fgA(0.75), cx: W / 2, y: base, bold: false)
    text(ctx, p.title, size: H * 0.05, color: fg, cx: W / 2, y: base + H * 0.06)
    text(ctx, p.num, size: big, color: fg, cx: W / 2, y: base + H * 0.14)
    // corner tags
    text(ctx, p.num, size: H * 0.04, color: fg, cx: inset + H * 0.12, y: H - inset - H * 0.07)
    text(ctx, p.num, size: H * 0.04, color: fg, cx: W - inset - H * 0.12, y: inset + H * 0.03)
  } else {
    // Architectural perspective lines for background placeholders (keep foreground text readable)
    let cx = W / 2, cy = H * (p.style == "corridor" ? 0.54 : 0.48)
    ctx.setStrokeColor(fgA(0.16)); ctx.setLineWidth(2)
    for pt in [CGPoint(x: 0, y: 0), CGPoint(x: W, y: 0), CGPoint(x: 0, y: H), CGPoint(x: W, y: H),
               CGPoint(x: W * 0.25, y: 0), CGPoint(x: W * 0.75, y: 0), CGPoint(x: W * 0.25, y: H), CGPoint(x: W * 0.75, y: H)] {
      ctx.move(to: pt); ctx.addLine(to: CGPoint(x: cx, y: cy))
    }
    ctx.strokePath()
    if p.style == "gallery" {
      // vaulted ceiling arches
      ctx.setStrokeColor(fgA(0.22)); ctx.setLineWidth(2)
      for s in [0.18, 0.30, 0.44, 0.62] as [CGFloat] {
        ctx.addArc(center: CGPoint(x: cx, y: cy - H * 0.05), radius: W * s, startAngle: 0, endAngle: .pi, clockwise: false)
      }
      ctx.strokePath()
    } else {
      // neon corridor depth frames
      ctx.setStrokeColor(fgA(0.22)); ctx.setLineWidth(2)
      for s in [0.14, 0.26, 0.42, 0.62, 0.84] as [CGFloat] {
        let rw = W * s, rh = H * s * 0.85
        ctx.stroke(CGRect(x: cx - rw / 2, y: cy - rh / 2, width: rw, height: rh))
      }
    }
    // Crisp, clear badge placed in safe upper band (below top nav, well above center UI)
    let badgeW: CGFloat = W * 0.34, badgeH: CGFloat = H * 0.125
    let bx = (W - badgeW) / 2, by = H * 0.77
    ctx.setFillColor(CGColor(srgbRed: p.bg.0, green: p.bg.1, blue: p.bg.2, alpha: 0.78))
    ctx.fill(CGRect(x: bx, y: by, width: badgeW, height: badgeH))
    ctx.setStrokeColor(fgA(0.5)); ctx.setLineWidth(2)
    ctx.stroke(CGRect(x: bx, y: by, width: badgeW, height: badgeH))
    text(ctx, p.num, size: H * 0.055, color: fgA(0.92), cx: W / 2, y: by + H * 0.058)
    text(ctx, "\(p.title)  ·  \(p.sub)", size: H * 0.019, color: fgA(0.68), cx: W / 2, y: by + H * 0.02, bold: false)
  }

  let img = ctx.makeImage()!
  let url = URL(fileURLWithPath: out).appendingPathComponent(p.file)
  let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(dest, img, nil); CGImageDestinationFinalize(dest)
  print("wrote", p.file)
}

let lav: (CGFloat, CGFloat, CGFloat) = (0.86, 0.83, 0.92)
let ink: (CGFloat, CGFloat, CGFloat) = (0.16, 0.13, 0.24)
let dark: (CGFloat, CGFloat, CGFloat) = (0.09, 0.06, 0.14)
let light: (CGFloat, CGFloat, CGFloat) = (0.88, 0.84, 1.0)

var list: [P] = []
let projects = ["PROJECT 01", "PROJECT 02", "PROJECT 03", "PROJECT 04"]
var n = 2
for (i, name) in projects.enumerated() {
  let kinds = ["COVER / CENTER SCREEN", "CASE SHOT · LEFT", "CASE SHOT · RIGHT"]
  for (k, kind) in kinds.enumerated() {
    let num = String(format: "IMG-%02d", n)
    list.append(P(file: "\(num).png", w: 1600, h: 900, num: num, title: "\(name) · \(kind)",
                  sub: "assets/\(num).png · 1600×900 (16:9)", bg: k == 0 ? lav : (i % 2 == 0 ? (0.8, 0.77, 0.88) : (0.78, 0.8, 0.88)), fg: ink))
    n += 1
  }
}
list.append(P(file: "IMG-14.png", w: 1920, h: 1080, num: "IMG-14", title: "GALLERY ROOM BG",
              sub: "assets/IMG-14.png · 1920×1080", bg: dark, fg: light, style: "gallery"))
list.append(P(file: "IMG-15.png", w: 1920, h: 1080, num: "IMG-15", title: "CORRIDOR BG",
              sub: "assets/IMG-15.png · 1920×1080", bg: (0.14, 0.05, 0.22), fg: (1.0, 0.65, 0.92), style: "corridor"))
list.forEach(render)
