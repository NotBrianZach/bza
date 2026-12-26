/// <reference types="jsr:@supabase/functions-js/edge-runtime.d.ts" />

import { createClient } from "npm:@supabase/supabase-js@2";
import { dbSchema } from '../_shared/db.ts';
import { corsHeaders, errorResponse, jsonResponse } from "../_shared/cors.ts";

function requiredEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

async function signedUrlOrNull(
  serviceClient: ReturnType<typeof createClient>,
  bucket: string,
  path?: string | null,
) {
  if (!path) return null;
  const { data, error } = await serviceClient.storage.from(bucket).createSignedUrl(path, 3600);
  if (error) return null;
  return data.signedUrl;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "GET" && req.method !== "POST") {
    return errorResponse("Method not allowed", 405);
  }

  try {
    const supabaseUrl = requiredEnv("SUPABASE_URL");
    const anonKey = requiredEnv("SUPABASE_ANON_KEY");
    const serviceRoleKey = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");

    const authorization = req.headers.get("Authorization") ?? "";
    if (!authorization) return errorResponse("Missing Authorization header", 401);

    const userClient = createClient(supabaseUrl, anonKey, { ...dbSchema,
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false },
    });

    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData.user) {
      return errorResponse("Unauthorized", 401, userError?.message);
    }

    let jobId: string | null = null;
    if (req.method === "GET") {
      jobId = new URL(req.url).searchParams.get("id");
    } else {
      const body = await req.json().catch(() => null);
      jobId = body?.id ?? null;
    }

    if (!jobId) return errorResponse("Missing job id", 400);

    const serviceClient = createClient(supabaseUrl, serviceRoleKey, { ...dbSchema,
      auth: { persistSession: false },
    });

    const { data: job, error: jobError } = await serviceClient
      .from("document_jobs")
      .select("*")
      .eq("id", jobId)
      .eq("user_id", userData.user.id)
      .single();

    if (jobError || !job) {
      return errorResponse("Job not found", 404, jobError?.message);
    }

    const bucket = job.output_bucket ?? job.source_bucket;
    const signed_urls = {
      raw_markdown: await signedUrlOrNull(serviceClient, bucket, job.raw_markdown_path),
      readable_markdown: await signedUrlOrNull(serviceClient, bucket, job.readable_markdown_path),
      chunks_json: await signedUrlOrNull(serviceClient, bucket, job.chunks_json_path),
    };

    // Nougat is charged for by the worker (cloud-run-worker, bill_nougat), not here:
    // this only runs while somebody keeps the page open.

    return jsonResponse({ job, signed_urls });
  } catch (error) {
    return errorResponse(
      "Unexpected error",
      500,
      error instanceof Error ? error.message : String(error),
    );
  }
});
