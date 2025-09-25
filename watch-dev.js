import { spawn } from 'child_process';
import { watch } from 'fs';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

let httpServer = null;
let tscWatch = null;

function startHttpServer() {
  if (httpServer) {
    httpServer.kill();
  }

  httpServer = spawn('npx', ['http-server', '.', '-p', '3000', '--cors'], {
    stdio: 'inherit',
    cwd: __dirname
  });

  console.log('🚀 HTTP server started on port 3000');
}

function startTscWatch() {
  if (tscWatch) {
    tscWatch.kill();
  }

  // Run initial build first
  const initialBuild = spawn('npx', ['tsc', '--outDir', 'dist', '--module', 'ES2020'], {
    stdio: 'inherit',
    cwd: __dirname
  });

  initialBuild.on('close', (code) => {
    if (code === 0) {
      console.log('✅ Initial TypeScript compilation completed');

      // Apply import fixes
      const fixImports = spawn('node', ['fix-imports.js'], {
        stdio: 'inherit',
        cwd: __dirname
      });

      fixImports.on('close', () => {
        console.log('✅ Import paths fixed');

        // Start watching for changes
        tscWatch = spawn('npx', ['tsc', '--watch', '--outDir', 'dist', '--module', 'ES2020'], {
          stdio: 'pipe',
          cwd: __dirname
        });

        tscWatch.stdout.on('data', (data) => {
          const output = data.toString();
          console.log(output);

          // If compilation is successful, fix imports again
          if (output.includes('Found 0 errors. Watching for file changes.')) {
            spawn('node', ['fix-imports.js'], { stdio: 'inherit', cwd: __dirname });
          }
        });

        tscWatch.stderr.on('data', (data) => {
          console.error(data.toString());
        });

        console.log('👀 TypeScript compiler watching for changes...');
      });
    }
  });
}

function cleanup() {
  console.log('\n🛑 Shutting down...');
  if (httpServer) httpServer.kill();
  if (tscWatch) tscWatch.kill();
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

console.log('🔥 Starting development environment...');
startHttpServer();
startTscWatch();

// Watch for changes in TypeScript files in root directory
watch('.', { recursive: false }, (filename) => {
  if (filename && filename.endsWith('.ts') || filename.endsWith('.tsx')) {
    console.log(`📝 File changed: ${filename}`);
  }
});