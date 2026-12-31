import { Global, Inject, Module, type OnApplicationShutdown  } from '@nestjs/common';
import { loadEnv } from '../config/env.js';
import { createDatabase, type Database } from './client.js';

export const DATABASE = Symbol('DATABASE');

@Global()
@Module({
    providers: [
        {
            provide: DATABASE,
            useFactory: () => {
                return createDatabase(loadEnv(process.env).DATABASE_URL);
            }
        },
    ],
    exports: [DATABASE],
})
export class DatabaseModule implements OnApplicationShutdown {
    constructor(@Inject(DATABASE) private readonly db: Database) {}

    async onApplicationShutdown(): Promise<void> {
        await this.db.close();
    }
}
