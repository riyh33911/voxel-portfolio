// Extracts exact face landmarks (normalized image coords: x left->right 0..1, y top->bottom 0..1)
// usage: swift landmarks.swift input.jpg
import Foundation
import Vision
import CoreImage

let args = CommandLine.arguments
guard args.count >= 2 else { fputs("usage: landmarks in\n", stderr); exit(1) }
let url = URL(fileURLWithPath: args[1])
guard let ci = CIImage(contentsOf: url) else { fputs("cannot read image\n", stderr); exit(1) }

let handler = VNImageRequestHandler(ciImage: ci)
let req = VNDetectFaceLandmarksRequest()
try handler.perform([req])
guard let face = req.results?.first, let lm = face.landmarks else {
  fputs("no face found\n", stderr); exit(2)
}

let bb = face.boundingBox // Vision coords: origin bottom-left

func pts(_ region: VNFaceLandmarkRegion2D?) -> [[Double]] {
  guard let r = region else { return [] }
  return r.normalizedPoints.map { p in
    let ix = Double(bb.origin.x + p.x * bb.size.width)
    let iy = 1.0 - Double(bb.origin.y + p.y * bb.size.height) // flip to top-down 0..1
    return [ (ix * 10000).rounded() / 10000, (iy * 10000).rounded() / 10000 ]
  }
}

let out: [String: Any] = [
  "width": Int(ci.extent.width),
  "height": Int(ci.extent.height),
  "faceBox": [
    "x": (Double(bb.origin.x) * 10000).rounded() / 10000,
    "y": ((1.0 - Double(bb.origin.y + bb.size.height)) * 10000).rounded() / 10000,
    "w": (Double(bb.size.width) * 10000).rounded() / 10000,
    "h": (Double(bb.size.height) * 10000).rounded() / 10000,
  ],
  "leftEye": pts(lm.leftEye),
  "rightEye": pts(lm.rightEye),
  "leftPupil": pts(lm.leftPupil),
  "rightPupil": pts(lm.rightPupil),
  "leftEyebrow": pts(lm.leftEyebrow),
  "rightEyebrow": pts(lm.rightEyebrow),
  "nose": pts(lm.nose),
  "noseCrest": pts(lm.noseCrest),
  "outerLips": pts(lm.outerLips),
  "faceContour": pts(lm.faceContour),
]

let data = try JSONSerialization.data(withJSONObject: out, options: [.prettyPrinted, .sortedKeys])
print(String(data: data, encoding: .utf8)!)
