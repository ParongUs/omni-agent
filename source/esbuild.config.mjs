import * as esbuild from 'esbuild';
import * as path from 'path';

const watch = process.argv.includes('--watch');

const common = {
  bundle: true,
  format: 'cjs',
  minify: !watch,
  sourcemap: true,
  sourcesContent: false,
  platform: 'node',
  target: 'node20',
  logLevel: 'info',
};

const extCtx = await esbuild.context({
  ...common,
  entryPoints: ['src/extension.ts'],
  outfile: 'dist/extension.js',
  external: ['vscode'],
});

const mcpCtx = await esbuild.context({
  ...common,
  entryPoints: ['src/mcp/mcpServer.ts'],
  outfile: 'dist/mcp-server.js',
});

const agyPluginServerOut = path.resolve(
  '..',
  'omni-agent-antigravity-plugin',
  'scripts',
  'mcp-app-server.cjs',
);

const agyPluginCtx = await esbuild.context({
  ...common,
  sourcemap: false,
  entryPoints: ['src/mcp/mcpAppServer.ts'],
  outfile: agyPluginServerOut,
});

if (watch) {
  await Promise.all([extCtx.watch(), mcpCtx.watch(), agyPluginCtx.watch()]);
  console.log('Watching extension, MCP server, and Antigravity App plugin...');
} else {
  await Promise.all([extCtx.rebuild(), mcpCtx.rebuild(), agyPluginCtx.rebuild()]);
  await Promise.all([extCtx.dispose(), mcpCtx.dispose(), agyPluginCtx.dispose()]);
}
