#!/usr/bin/env node
// Turns the packages of this repository into what npm gets. Run by
// .github/workflows/npm-publish.yml before `npm publish`; it rewrites the
// package.json files in place, so run it on a throwaway checkout (CI), not on
// a working copy.
//
// In the repository the packages point their exports at src/*.ts: the site and
// the other workspaces read the sources through the workspace links. Under a
// user's node_modules, Node refuses to strip types ("Stripping types is
// currently unsupported for files under node_modules"), and Node itself loads
// the integration and every package's ./dsl. So each package gets a dist/:
//
// - every src/**/*.ts transpiled to dist/**/*.js, file for file (not bundled:
//   one copy of each module, so the element registries are not duplicated),
//   with relative imports given their .js / /index.js;
// - every other file of src/ (.astro components, assets) copied beside them;
// - exports "./src/x.ts" -> { types: "./src/x.ts", default: "./dist/x.js" }.
//
// usage: node scripts/prepare-publish.mjs <package dir>...
import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const dirs = process.argv.slice(2);
if (dirs.length === 0) {
  console.error('usage: node scripts/prepare-publish.mjs <package dir>...');
  process.exit(1);
}

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});

/** `./x` of `fromTs` -> `./x.js` or `./x/index.js` (a .ts beside it), else unchanged. */
function withExtension(spec, fromTs) {
  if (!spec.startsWith('./') && !spec.startsWith('../')) return spec;
  const base = join(dirname(fromTs), spec);
  if (existsSync(`${base}.ts`) && !existsSync(`${base}.d.ts`)) return `${spec}.js`;
  if (existsSync(join(base, 'index.ts'))) return `${spec}/index.js`;
  return spec;
}

/** Rewrites the relative specifiers of static imports/exports and `import()`. */
function rewriteImports(code, fromTs) {
  const fix = (_, head, quote, spec) => `${head}${quote}${withExtension(spec, fromTs)}${quote}`;
  return code
    .replace(/(\bfrom\s*)(['"])(\.{1,2}\/[^'"]*)\2/g, fix)
    .replace(/(\bimport\s*)(['"])(\.{1,2}\/[^'"]*)\2/g, fix)
    .replace(/(\bimport\(\s*)(['"])(\.{1,2}\/[^'"]*)\2/g, fix);
}

for (const dir of dirs) {
  const src = join(dir, 'src');
  const dist = join(dir, 'dist');
  rmSync(dist, { recursive: true, force: true });
  const files = walk(src);
  const ts = files.filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts'));
  for (const file of files) {
    if (ts.includes(file)) continue;
    const out = join(dist, relative(src, file));
    mkdirSync(dirname(out), { recursive: true });
    cpSync(file, out);
  }
  const result = await build({
    entryPoints: ts,
    outdir: dist,
    outbase: src,
    bundle: false,
    format: 'esm',
    platform: 'neutral',
    target: 'es2022',
    write: false,
    logLevel: 'warning',
  });
  for (const out of result.outputFiles) {
    const from = join(src, relative(dist, out.path)).replace(/\.js$/, '.ts');
    mkdirSync(dirname(out.path), { recursive: true });
    writeFileSync(out.path, rewriteImports(out.text, from));
  }

  const pkgPath = join(dir, 'package.json');
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  const toDist = (target) => {
    if (typeof target !== 'string' || !target.startsWith('./src/')) return target;
    if (target.endsWith('.ts')) return { types: target, default: target.replace(/^\.\/src\//, './dist/').replace(/\.ts$/, '.js') };
    return target.replace(/^\.\/src\//, './dist/');
  };
  if (pkg.exports) {
    pkg.exports = typeof pkg.exports === 'string'
      ? toDist(pkg.exports)
      : Object.fromEntries(Object.entries(pkg.exports).map(([k, v]) => [k, toDist(v)]));
  }
  pkg.files = [...new Set([...(pkg.files ?? []), 'src', 'dist'])];
  // js-elements names its optional peers "*" (the workspaces provide them).
  // Published, "*" would accept any release: pin each to the workspace's
  // version, which is the code this package was built and tested against.
  for (const field of ['dependencies', 'peerDependencies']) {
    for (const [name, range] of Object.entries(pkg[field] ?? {})) {
      if (range !== '*' || !name.startsWith('@mapconductor/')) continue;
      const workspace = join(dirname(dir) === '.' ? '.' : dirname(dir), name.slice('@mapconductor/'.length), 'package.json');
      if (!existsSync(workspace)) throw new Error(`${pkg.name}: ${name} is "*" and there is no ${workspace} to pin it to`);
      pkg[field][name] = `^${JSON.parse(readFileSync(workspace, 'utf8')).version}`;
    }
  }
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
  console.log(`${pkg.name}: ${ts.length} modules, ${files.length - ts.length} other files`);
}
