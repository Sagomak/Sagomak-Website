import { createHash } from "node:crypto";

import { put } from "@vercel/blob";

/**
 * POST /api/waitlist  { email, website }
 *
 * Stores one private JSON record per address in the project's Vercel Blob
 * store, at waitlist/<sha256 of the lower-cased address>.json, so the same
 * person joining twice overwrites rather than duplicates. `website` is a
 * honeypot: a field people never see, which naive bots fill in; a filled
 * honeypot gets a normal-looking success and nothing is stored.
 *
 * Needs the Blob store connected to the project: Vercel then sets
 * BLOB_STORE_ID and the SDK authenticates through OIDC (or, on older
 * connections, BLOB_READ_WRITE_TOKEN). Without either the route answers 503
 * rather than pretending the signup worked.
 */

export const runtime = "nodejs";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let body: { email?: unknown; website?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  if (typeof body.website === "string" && body.website.trim() !== "") {
    return Response.json({ ok: true });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL.test(email)) {
    return Response.json({ error: "invalid_email" }, { status: 400 });
  }

  /* A connected store gives either BLOB_STORE_ID (the current default, with
     the SDK signing in through Vercel OIDC) or a BLOB_READ_WRITE_TOKEN. */
  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) {
    console.error("waitlist: no BLOB_STORE_ID or BLOB_READ_WRITE_TOKEN; connect the Blob store to the project");
    return Response.json({ error: "unavailable" }, { status: 503 });
  }

  const key = createHash("sha256").update(email).digest("hex");
  try {
    await put(
      `waitlist/${key}.json`,
      JSON.stringify({ email, joinedAt: new Date().toISOString(), source: "sagomak.com" }),
      {
        access: "private",
        contentType: "application/json",
        addRandomSuffix: false,
        allowOverwrite: true,
      },
    );
  } catch (error) {
    console.error("waitlist: Blob write failed:", error instanceof Error ? error.message : error);
    return Response.json({ error: "unavailable" }, { status: 503 });
  }

  return Response.json({ ok: true });
}
