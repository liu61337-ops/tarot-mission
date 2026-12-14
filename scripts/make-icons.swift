// Draw the app icon, splash image and favicon (original design: the crescent and star from the card back). macOS.
//
//     swift scripts/make-icons.swift assets/images
import AppKit

let out = CommandLine.arguments[1]
func color(_ hex: Int) -> CGColor {
  CGColor(srgbRed: CGFloat(hex >> 16 & 255) / 255, green: CGFloat(hex >> 8 & 255) / 255, blue: CGFloat(hex & 255) / 255, alpha: 1)
}
let gold = color(0xD9B45A), pale = color(0xF3E0A6), white = color(0xFFFFFF)

func star(_ c: CGPoint, _ long: CGFloat, _ short: CGFloat, _ turn: CGFloat = 0) -> CGPath {
  let p = CGMutablePath()
  for i in 0..<8 {
    let a = CGFloat(i) * .pi / 4 + turn, r = i % 2 == 0 ? long : short
    let q = CGPoint(x: c.x + r * sin(a), y: c.y + r * cos(a))
    i == 0 ? p.move(to: q) : p.addLine(to: q)
  }
  p.closeSubpath()
  return p
}
func circle(_ x: CGFloat, _ y: CGFloat, _ r: CGFloat) -> CGPath {
  CGPath(ellipseIn: CGRect(x: x - r, y: y - r, width: 2 * r, height: 2 * r), transform: nil)
}

/// symbol: width of the crescent as a share of the image. mono: one color, for Android themed icons.
func draw(_ name: String, _ size: Int, sky: Bool, symbol: CGFloat?, mono: Bool = false, smallStars: Bool = false) {
  let info = sky ? CGImageAlphaInfo.noneSkipLast : .premultipliedLast
  let g = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: 0,
                    space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: info.rawValue)!
  let s = CGFloat(size)
  if sky {
    let grad = CGGradient(colorsSpace: nil, colors: [color(0x3B3480), color(0x231D55), color(0x120E30)] as CFArray, locations: [0, 0.5, 1])!
    let c = CGPoint(x: s / 2, y: s / 2)
    g.drawRadialGradient(grad, startCenter: c, startRadius: 0, endCenter: c, endRadius: s * 0.72, options: .drawsAfterEndLocation)
  }
  g.translateBy(x: s / 2, y: s / 2)
  if smallStars {
    g.saveGState(); g.scaleBy(x: s / 200, y: s / 200)
    g.setFillColor(pale)
    for (x, y, r) in [(-62.0, 58.0, 9.0), (66, 44, 7), (-74, -14, 5)] { g.addPath(star(CGPoint(x: x, y: y), r, r * 0.27)); g.fillPath() }
    g.setFillColor(gold)
    for (x, y, r) in [(48.0, 70.0, 1.8), (-38, 76, 1.5), (76, -2, 1.6), (-70, 22, 1.4), (64, -62, 1.8), (-62, -64, 1.5)] { g.addPath(circle(x, y, r)); g.fillPath() }
    g.restoreGState()
  }
  if let symbol {
    g.scaleBy(x: s * symbol / 120, y: s * symbol / 120)
    g.translateBy(x: 0, y: -4)
    g.setFillColor(mono ? white : gold)
    g.addPath(circle(0, -10, 60).subtracting(circle(0, 12, 55))); g.fillPath()
    let c = CGPoint(x: 0, y: 22)
    g.setFillColor(mono ? white : pale)
    g.addPath(star(c, 46, 11)); g.fillPath()
    if !mono { g.setFillColor(gold); g.addPath(star(c, 17, 6, .pi / 4)); g.fillPath() }
  }
  let rep = NSBitmapImageRep(cgImage: g.makeImage()!)
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "\(out)/\(name).png"))
}

draw("icon", 1024, sky: true, symbol: 0.62, smallStars: true)
draw("favicon", 96, sky: true, symbol: 0.78)
draw("splash-icon", 480, sky: false, symbol: 0.9)
// Android crops adaptive icons, so the symbol stays inside the middle two thirds.
draw("android-icon-background", 512, sky: true, symbol: nil)
draw("android-icon-foreground", 512, sky: false, symbol: 0.42)
draw("android-icon-monochrome", 512, sky: false, symbol: 0.42, mono: true)
