#!/bin/bash

# TriFetch Production DMG Build Script
# This script builds a production-ready DMG for macOS distribution

set -e

echo "🏗️  TriFetch Production Build Script"
echo "===================================="
echo ""

# Get the version from package.json
VERSION=$(node -p "require('./package.json').version")
echo "Building version: $VERSION"
echo ""

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf out/make
rm -f out/*.dmg

# Run the build
echo "📦 Building DMG..."
node build-dmg.js

# Verify the build
if [ -f "out/TriFetch-$VERSION-macOS.dmg" ]; then
    echo ""
    echo "✅ Build successful!"
    echo ""
    
    # Get file size
    SIZE=$(du -h "out/TriFetch-$VERSION-macOS.dmg" | cut -f1)
    
    echo "📊 Build Details:"
    echo "  - File: out/TriFetch-$VERSION-macOS.dmg"
    echo "  - Size: $SIZE"
    echo "  - Version: $VERSION"
    echo ""
    
    # Create a checksum
    echo "🔐 Generating checksum..."
    shasum -a 256 "out/TriFetch-$VERSION-macOS.dmg" > "out/TriFetch-$VERSION-macOS.dmg.sha256"
    echo "  - Checksum saved to: out/TriFetch-$VERSION-macOS.dmg.sha256"
    echo ""
    
    echo "📋 Next Steps:"
    echo "  1. Test the DMG on both Intel and Apple Silicon Macs"
    echo "  2. Upload to your distribution server"
    echo "  3. Update download links with the new version"
    echo "  4. Consider code signing for future releases"
    echo ""
else
    echo "❌ Build failed! DMG file not found."
    exit 1
fi