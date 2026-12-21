export class NextRequest extends Request {}
export const NextResponse = {
  json(body: unknown, init?: { status?: number }) {
    return new Response(JSON.stringify(body), { status: init?.status ?? 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
  },
};
