#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/52dbe7475078278bbd74f510f8934be09fab6036e384cb13647bf49fadd47979/contract';
import startContract from '../../snapshots/52dbe7475078278bbd74f510f8934be09fab6036e384cb13647bf49fadd47979/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/f192a35dfd6903d6b8e085b63cf6d9b8885a2f9121f94f7aece176632cf184b3/contract';
import endContract from '../../snapshots/f192a35dfd6903d6b8e085b63cf6d9b8885a2f9121f94f7aece176632cf184b3/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Collection',
        column: col('backgroundKey', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Product',
        column: col('backgroundKey', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
