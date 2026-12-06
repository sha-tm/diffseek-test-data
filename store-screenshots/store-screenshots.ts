#!/usr/bin/env -S node --experimental-strip-types
import './clear-debug.ts';

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { Page } from '@playwright/test';

import { restoreAndVerify, restoreBaseline } from './baseline.ts';
import { captureAction, captureDefault, captureFilter } from './captures.ts';
import { shotDir, shots } from './config.ts';
import { actionLayout, configurationLayout, defaultLayout, filterLayout } from './layouts.ts';
import { quietProfile, storageStatePath, withPage } from './session.ts';
import { captureConfiguration } from './sources.ts';

const replay = Boolean(process.env.REPLAY);

/**
 * Captures a shot on GitHub, keeps the capture next to the shots, then draws
 * the callouts. REPLAY=1 redraws from the kept capture without opening GitHub.
 */
async function stage<T>(id: string, capture: () => Promise<T>, layout: (data: T) => Promise<void>): Promise<void> {
  const file = join(shotDir, `capture-${id}.json`);
  let data: T;
  if (replay) {
    data = JSON.parse(await readFile(file, 'utf8')) as T;
  } else {
    data = await capture();
    await writeFile(file, JSON.stringify(data));
  }
  await layout(data);
}

async function firstRun(page: Page) {
  try {
    return await captureDefault(page);
  } finally {
    // Turn auto-view off first, or the restore's reload marks the generated files again.
    await quietProfile(page);
    await restoreBaseline(page);
  }
}

if (!replay) storageStatePath();
await mkdir(shotDir, { recursive: true });
if (process.env.BASELINE) {
  await restoreAndVerify();
} else {
  console.log('Shots land in', shotDir);
  for (const [file, caption] of Object.values(shots)) console.log(`${file} — ${caption}`);

  const pick = new Set((process.env.SHOTS ?? '1,2,3,4').split(',').map((part) => part.trim()));
  if (pick.has('1')) await stage('1', () => withPage(firstRun, null), defaultLayout);
  if (pick.has('2')) await stage('2', () => withPage(captureFilter), filterLayout);
  if (pick.has('3')) await stage('3', () => withPage(captureAction), actionLayout);
  if (pick.has('4')) await stage('4', () => withPage(captureConfiguration), configurationLayout);
}
