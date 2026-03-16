/**
 * patch-rn-ios26.js  —  postinstall patch
 *
 * Fixes NSInvalidArgumentException crash in RCTLegacyViewManagerInteropCoordinator.mm
 * when a legacy view-manager (e.g. DYSCameraView from OkayCam) dispatches a command
 * whose `args` arrives as NSNull instead of NSArray on iOS 26.
 *
 * Root cause: RN 0.83 calls `arrayByAddingObjectsFromArray:args` without checking
 * whether `args` is actually an NSArray. JS `null` marshals to NSNull (an ObjC object,
 * not nil), which causes the crash.
 *
 * This file is NOT in the react-native npm tarball so patch-package cannot handle it;
 * we patch it directly here instead.
 */

const fs = require('fs');
const path = require('path');

const FILE = path.join(
  __dirname,
  '../node_modules/react-native/ReactCommon/react/renderer/components/legacyviewmanagerinterop/RCTLegacyViewManagerInteropCoordinator.mm'
);

const ORIGINAL = '  NSArray *newArgs = [@[ [NSNumber numberWithInteger:tag] ] arrayByAddingObjectsFromArray:args];';
const PATCHED =
  '  // RN-iOS26-FIX: args can arrive as NSNull (not nil) when JS passes null,\n' +
  '  // causing -[NSArray arrayByAddingObjectsFromArray:] to throw NSInvalidArgumentException.\n' +
  '  NSArray *safeArgs = [args isKindOfClass:[NSArray class]] ? args : @[];\n' +
  '  NSArray *newArgs = [@[ [NSNumber numberWithInteger:tag] ] arrayByAddingObjectsFromArray:safeArgs];';

if (!fs.existsSync(FILE)) {
  console.warn('[patch-rn-ios26] ⚠ File not found — skipping:', FILE);
  process.exit(0);
}

let content = fs.readFileSync(FILE, 'utf8');

if (content.includes('RN-iOS26-FIX')) {
  console.log('[patch-rn-ios26] ⚡ Already patched — skipping.');
  process.exit(0);
}

if (!content.includes(ORIGINAL)) {
  console.warn('[patch-rn-ios26] ⚠ Target line not found — RN version may have changed. Skipping.');
  process.exit(0);
}

fs.writeFileSync(FILE, content.replace(ORIGINAL, PATCHED), 'utf8');
console.log('[patch-rn-ios26] ✅ Patched RCTLegacyViewManagerInteropCoordinator.mm');
