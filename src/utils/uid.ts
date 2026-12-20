import { nanoid } from './id';

export function uid(prefix = 'n'): string {
  return `${prefix}-${nanoid(7)}`;
}
