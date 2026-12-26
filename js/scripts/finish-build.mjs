// Marks dist/cjs as CommonJS, because the package itself is "type": "module", and writes the Node ESM entry.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

writeFileSync('dist/cjs/package.json', '{ "type": "commonjs" }\n');

// In Node, "import" re-exports the CommonJS build, so a program that also uses "require" gets one copy of the data.
const names = Object.keys(createRequire(import.meta.url)(resolve('dist/cjs/index.js')));
writeFileSync('dist/esm/node.js', `import cjs from '../cjs/index.js';\n\nexport const { ${names.join(', ')} } = cjs;\n`);
