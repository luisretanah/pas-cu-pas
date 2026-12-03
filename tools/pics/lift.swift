// Lifts the main subject out of each photo (the same Vision request Photos uses for "lift subject")
// and writes it as a PNG with a transparent background, cropped to the subject.
// Usage: swift lift.swift <in.jpg> <out.png> [<in2> <out2> ...]   prints "coverage" per file (share of the frame)
import Foundation
import Vision
import CoreImage
import ImageIO
import UniformTypeIdentifiers

let ctx = CIContext()
let args = Array(CommandLine.arguments.dropFirst())
var i = 0
while i + 1 < args.count {
    let inURL = URL(fileURLWithPath: args[i]), outURL = URL(fileURLWithPath: args[i + 1]); i += 2
    guard let src = CGImageSourceCreateWithURL(inURL as CFURL, nil), let cg = CGImageSourceCreateImageAtIndex(src, 0, nil) else { print("\(args[i-2]) FAIL load"); continue }
    let handler = VNImageRequestHandler(cgImage: cg)
    let req = VNGenerateForegroundInstanceMaskRequest()
    do {
        try handler.perform([req])
        guard let obs = req.results?.first, !obs.allInstances.isEmpty else { print("\(args[i-2]) NONE"); continue }
        let buf = try obs.generateMaskedImage(ofInstances: obs.allInstances, from: handler, croppedToInstancesExtent: true)
        let ci = CIImage(cvPixelBuffer: buf)
        let cov = Double(ci.extent.width * ci.extent.height) / Double(cg.width * cg.height)
        guard let out = ctx.createCGImage(ci, from: ci.extent),
              let dest = CGImageDestinationCreateWithURL(outURL as CFURL, UTType.png.identifier as CFString, 1, nil) else { print("\(args[i-2]) FAIL out"); continue }
        CGImageDestinationAddImage(dest, out, nil); CGImageDestinationFinalize(dest)
        print("\(args[i-2]) OK \(String(format: "%.2f", cov)) \(obs.allInstances.count)")
    } catch { print("\(args[i-2]) ERR \(error)") }
}
