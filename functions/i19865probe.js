import { getDatabase } from '../utils/databaseAdapter.js';

export async function onRequest(context) {
    const { request, env } = context;
    const url = new URL(request.url);
    const out = { ts: new Date().toISOString() };
    try {
        out.envKeys = Object.keys(env).sort();
        out.img_r2 = !!(env.img_r2 && typeof env.img_r2.get === 'function');
        out.img_d1 = !!(env.img_d1 && typeof env.img_d1.prepare === 'function');
        out.img_url = !!(env.img_url && typeof env.img_url.get === 'function');
        const db = getDatabase(env);
        out.dbType = db ? db.constructor.name : null;
        const fileId = url.searchParams.get('file') || 'XunGuo/1797910308597_迅果_-_Apple批量处理_V_6.5.9.exe';
        const rec = await db.getWithMetadata(fileId);
        out.record = rec ? { keys: Object.keys(rec), metadata: rec.metadata, valueLen: rec.value ? String(rec.value).length : 0 } : null;
        const prefix = url.searchParams.get('list');
        if (env.img_r2 && prefix) {
            const l = await env.img_r2.list({ prefix, limit: 20 });
            out.list = (l.objects || []).map(o => ({ key: o.key, size: o.size, uploaded: o.uploaded }));
        }
    } catch (e) { out.error = String((e && e.stack) || e); }
    return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json; charset=utf-8' } });
}
