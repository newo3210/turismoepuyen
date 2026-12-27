import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Admin account API - create, reset, and disable provider logins with the service role.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const url = Deno.env.get("SUPABASE_URL") ?? "";
    const anon = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const authHeader = req.headers.get("Authorization") ?? "";
    const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
    const admin = createClient(url, service);
    const { data: userData, error: userError } = await userClient.auth.getUser();
    if (userError || !userData.user) return json({ error: "Admin session required" }, 401);

    const { data: actor } = await admin.from("profiles").select("role,status").eq("id", userData.user.id).maybeSingle();
    if (!actor || actor.role !== "admin" || actor.status !== "active") {
      return json({ error: "Admin session required" }, 403);
    }

    const body = await req.json();
    if (body.action === "create") {
      const email = String(body.email ?? "").trim().toLowerCase();
      const password = String(body.temporaryPassword ?? "");
      const displayName = String(body.displayName ?? "").trim();
      const rubro = String(body.rubro ?? "");
      if (!email || password.length < 8 || !displayName || !["stay", "food", "service", "guide"].includes(rubro)) {
        return json({ error: "Invalid provider" }, 400);
      }
      const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
      if (created.error || !created.data.user) return json({ error: created.error?.message ?? "Could not create user" }, 400);
      const profileId = created.data.user.id;
      const providerId = `prv_${crypto.randomUUID().replaceAll("-", "")}`;
      const listingId = `lst_${crypto.randomUUID().replaceAll("-", "")}`;
      const slugBase = String(body.slug || displayName)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const { data: taken } = await admin.from("providers").select("slug");
      const used = new Set((taken ?? []).map((row) => row.slug));
      let slug = slugBase || providerId;
      if (used.has(slug)) slug = `${slug}-${rubro}`;
      const profileInsert = await admin.from("profiles").insert({
        id: profileId,
        email,
        role: "provider",
        status: "active",
        must_change_password: true,
        display_name: displayName,
      });
      if (profileInsert.error) return json({ error: profileInsert.error.message }, 400);
      const providerInsert = await admin.from("providers").insert({
        id: providerId,
        profile_id: profileId,
        slug,
        rubro,
        legacy_id: slug,
        status: "active",
        publish_status: "unpublished",
        admin_unpublished: false,
        display_name: displayName,
      });
      if (providerInsert.error) return json({ error: providerInsert.error.message }, 400);
      const listingInsert = await admin.from("listings").insert({
        id: listingId,
        provider_id: providerId,
        title: displayName,
        host_name: displayName,
        publish_status: "unpublished",
      });
      if (listingInsert.error) return json({ error: listingInsert.error.message }, 400);
      return json({ ok: true, providerId, slug });
    }

    const providerId = String(body.providerId ?? "");
    const { data: provider } = await admin.from("providers").select("profile_id").eq("id", providerId).maybeSingle();
    if (!provider) return json({ error: "Provider not found" }, 404);

    if (body.action === "reset") {
      const password = String(body.temporaryPassword ?? "");
      if (password.length < 8) return json({ error: "Password too short" }, 400);
      const updated = await admin.auth.admin.updateUserById(provider.profile_id, { password });
      if (updated.error) return json({ error: updated.error.message }, 400);
      await admin.from("profiles").update({ must_change_password: true }).eq("id", provider.profile_id);
      return json({ ok: true });
    }

    if (body.action === "status") {
      const status = body.status === "disabled" ? "disabled" : "active";
      await admin.from("profiles").update({ status }).eq("id", provider.profile_id);
      const providerPatch = status === "disabled"
        ? { status, publish_status: "unpublished", admin_unpublished: true }
        : { status };
      await admin.from("providers").update(providerPatch).eq("id", providerId);
      await admin.auth.admin.updateUserById(provider.profile_id, { ban_duration: status === "disabled" ? "876000h" : "none" });
      return json({ ok: true });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Admin action failed" }, 500);
  }
});

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}
