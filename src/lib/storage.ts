/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function getStorageKey(baseKey: string, isSandbox: boolean): string {
  // League profiles are the ONE dataset that is NOT namespaced by sandbox
  if (baseKey === 'leagues') return 'hall_leagues';
  
  const prefix = isSandbox ? 'hall_sandbox_' : 'hall_';
  return `${prefix}${baseKey}`;
}
