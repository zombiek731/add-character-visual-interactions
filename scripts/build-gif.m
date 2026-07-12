#import <Foundation/Foundation.h>
#import <ImageIO/ImageIO.h>

int main(int argc, const char *argv[]) {
  @autoreleasepool {
    if (argc < 3) {
      fprintf(stderr, "Usage: build-gif <frames-directory> <output.gif> [frame-delay]\n");
      return 64;
    }

    NSString *framesDirectory = [NSString stringWithUTF8String:argv[1]];
    NSString *outputPath = [NSString stringWithUTF8String:argv[2]];
    double frameDelay = argc >= 4 ? strtod(argv[3], NULL) : 0.1;
    NSError *error = nil;

    NSArray<NSString *> *entries = [[NSFileManager defaultManager]
      contentsOfDirectoryAtPath:framesDirectory
      error:&error];

    if (entries == nil) {
      fprintf(stderr, "Could not read frames directory: %s\n", error.localizedDescription.UTF8String);
      return 66;
    }

    NSArray<NSString *> *frameNames = [[entries filteredArrayUsingPredicate:
      [NSPredicate predicateWithBlock:^BOOL(NSString *name, NSDictionary *bindings) {
        return [name.pathExtension.lowercaseString isEqualToString:@"png"];
      }]] sortedArrayUsingSelector:@selector(localizedStandardCompare:)];

    if (frameNames.count == 0) {
      fprintf(stderr, "No PNG frames found in %s.\n", framesDirectory.UTF8String);
      return 66;
    }

    NSURL *outputURL = [NSURL fileURLWithPath:outputPath];
    CGImageDestinationRef destination = CGImageDestinationCreateWithURL(
      (__bridge CFURLRef)outputURL,
      CFSTR("com.compuserve.gif"),
      frameNames.count,
      NULL
    );

    if (destination == NULL) {
      fprintf(stderr, "Could not create GIF destination.\n");
      return 73;
    }

    NSDictionary *gifProperties = @{
      (__bridge NSString *)kCGImagePropertyGIFDictionary: @{
        (__bridge NSString *)kCGImagePropertyGIFLoopCount: @0,
      },
    };
    CGImageDestinationSetProperties(destination, (__bridge CFDictionaryRef)gifProperties);

    NSDictionary *frameProperties = @{
      (__bridge NSString *)kCGImagePropertyGIFDictionary: @{
        (__bridge NSString *)kCGImagePropertyGIFDelayTime: @(frameDelay),
        (__bridge NSString *)kCGImagePropertyGIFUnclampedDelayTime: @(frameDelay),
      },
    };

    for (NSString *frameName in frameNames) {
      NSString *framePath = [framesDirectory stringByAppendingPathComponent:frameName];
      NSURL *frameURL = [NSURL fileURLWithPath:framePath];
      CGImageSourceRef source = CGImageSourceCreateWithURL((__bridge CFURLRef)frameURL, NULL);
      CGImageRef image = source == NULL ? NULL : CGImageSourceCreateImageAtIndex(source, 0, NULL);

      if (image == NULL) {
        fprintf(stderr, "Could not decode frame %s.\n", frameName.UTF8String);
        if (source != NULL) CFRelease(source);
        CFRelease(destination);
        return 65;
      }

      CGImageDestinationAddImage(destination, image, (__bridge CFDictionaryRef)frameProperties);
      CGImageRelease(image);
      CFRelease(source);
    }

    BOOL success = CGImageDestinationFinalize(destination);
    CFRelease(destination);

    if (!success) {
      fprintf(stderr, "Could not finalize GIF.\n");
      return 74;
    }

    CGImageSourceRef outputSource = CGImageSourceCreateWithURL((__bridge CFURLRef)outputURL, NULL);
    size_t outputFrameCount = outputSource == NULL ? 0 : CGImageSourceGetCount(outputSource);
    if (outputSource != NULL) CFRelease(outputSource);

    if (outputFrameCount != frameNames.count) {
      fprintf(stderr, "GIF verification failed: expected %lu frames, found %zu.\n",
        (unsigned long)frameNames.count,
        outputFrameCount);
      return 65;
    }

    printf("Created and verified %s with %zu frames.\n", outputPath.UTF8String, outputFrameCount);
    return 0;
  }
}
