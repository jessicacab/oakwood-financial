import type { FastifyPluginAsync } from 'fastify';
import { db } from '../db';
declare module 'fastify' {
    interface FastifyInstance {
        db: typeof db;
    }
}
declare const _default: FastifyPluginAsync;
export default _default;
//# sourceMappingURL=db.plugin.d.ts.map