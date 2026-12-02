import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const sourceSchema = path.join(rootDir, 'apps', 'api', 'prisma', 'schema.prisma');
const tmpDir = path.join(rootDir, 'node_modules', '.prisma-tmp');
const tmpSchema = path.join(tmpDir, 'schema.prisma');
const rootClientEntry = path.join(rootDir, 'node_modules', '.prisma', 'client', 'index.js');

if (!fs.existsSync(sourceSchema)) {
  console.error(`Prisma schema not found at ${sourceSchema}`);
  process.exit(1);
}

fs.mkdirSync(tmpDir, { recursive: true });
fs.copyFileSync(sourceSchema, tmpSchema);

try {
  const prismaCli = path.join(rootDir, 'node_modules', 'prisma', 'build', 'index.js');
  execFileSync(process.execPath, [prismaCli, 'generate', '--schema', tmpSchema], {
    cwd: rootDir,
    stdio: 'pipe',
    env: {
      ...process.env,
      DATABASE_URL:
        process.env.DATABASE_URL ||
        'postgresql://placeholder:placeholder@localhost:5432/placeholder',
      DIRECT_URL:
        process.env.DIRECT_URL ||
        'postgresql://placeholder:placeholder@localhost:5432/placeholder',
    },
  });
  console.log('Generated Prisma Client into root node_modules/.prisma/client.');
} catch (err) {
  const stderr = err?.stderr ? String(err.stderr) : '';
  const stdout = err?.stdout ? String(err.stdout) : '';
  const combined = `${stdout}\n${stderr}`;
  if (combined.includes('EPERM') && fs.existsSync(rootClientEntry)) {
    console.log(
      'Prisma Client already exists in root node_modules/.prisma/client (Windows engine file locked by running process).'
    );
  } else {
    if (stdout) process.stdout.write(stdout);
    if (stderr) process.stderr.write(stderr);
    process.exit(1);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
