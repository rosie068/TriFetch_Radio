const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Build DMG for macOS without the problematic bless command
async function buildDMG() {
    console.log('Building TriFetch DMG for macOS...');
    
    try {
        // Clean previous builds
        console.log('Cleaning previous builds...');
        if (fs.existsSync('out')) {
            execSync('rm -rf out/make', { stdio: 'inherit' });
        }
        
        // Package the app first
        console.log('Packaging the application...');
        execSync('npm run package', { stdio: 'inherit' });
        
        // Create DMG using electron-forge
        console.log('Creating DMG...');
        try {
            execSync('npm run make:macos', { stdio: 'inherit' });
        } catch (error) {
            // If the make command fails due to bless issue, the DMG might still be created
            console.log('Note: DMG creation completed with warnings (Apple Silicon compatibility)');
            
            // Try alternative DMG creation using create-dmg directly
            console.log('\nTrying alternative DMG creation method...');
            const appPath = fs.existsSync('out/TriFetch-darwin-x64/TriFetch.app') 
                ? 'out/TriFetch-darwin-x64/TriFetch.app' 
                : 'out/TriFetch-darwin-arm64/TriFetch.app';
                
            if (fs.existsSync(appPath)) {
                try {
                    execSync(`npx create-dmg ${appPath} out --overwrite`, { stdio: 'inherit' });
                    console.log('Alternative DMG creation successful');
                } catch (altError) {
                    console.log('Alternative method also encountered issues, checking for output...');
                }
            }
        }
        
        // Find the created DMG
        const dmgFiles = fs.readdirSync('out').filter(f => f.endsWith('.dmg'));
        if (dmgFiles.length > 0) {
            console.log('\n✅ DMG files created successfully:');
            dmgFiles.forEach(dmg => {
                const dmgPath = path.join('out', dmg);
                const stats = fs.statSync(dmgPath);
                const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
                console.log(`   - ${dmg} (${sizeMB} MB)`);
            });
            
            // Rename to production name
            const productionName = 'TriFetch-0.4.0-macOS.dmg';
            
            // Find the DMG to rename (could be "TriFetch.dmg" or "TriFetch 0.4.0.dmg")
            const dmgToRename = dmgFiles.find(f => f.includes('TriFetch'));
            if (dmgToRename) {
                fs.renameSync(
                    path.join('out', dmgToRename),
                    path.join('out', productionName)
                );
                console.log(`\n✅ Production DMG created: out/${productionName}`);
            }
        } else {
            console.error('❌ No DMG files were created');
            process.exit(1);
        }
        
    } catch (error) {
        console.error('❌ Build failed:', error.message);
        process.exit(1);
    }
}

// Run the build
buildDMG();