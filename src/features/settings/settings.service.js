import { upsertTenantRow } from "../../core/api/mutation-builder.js";
import { byTenant, from, runQuery } from "../../core/api/query-builder.js";
import { normalizeSiteSettings } from "../../core/site-settings.js";
import { updateTenantSlug, validateTenantIdentityConflicts } from "../tenant/tenant.service.js";
import { mapSettings, mapSiteStats } from "./settings.mapper.js";
import { validateSettingsPayload, validateSettingsTenant } from "./settings.validation.js";

export { normalizeSiteSettings, updateTenantSlug, validateTenantIdentityConflicts };

export async function getSettings(tenantId) {
  validateSettingsTenant(tenantId);
  const result = await runQuery(
    byTenant(from("site_settings").select("*"), tenantId).maybeSingle(),
    { event: "DB_SETTINGS_FETCH", tenantId, requireTenant: true },
  );
  return { ...result, data: mapSettings(result.data) };
}

export async function updateSettings(payload) {
  const nextPayload = validateSettingsPayload(payload);
  const result = await upsertTenantRow(
    "site_settings",
    nextPayload,
    { onConflict: "tenant_id" },
    { event: "DB_SETTINGS_UPSERT" },
  );
  return { ...result, data: mapSettings(result.data) };
}

export async function getSiteStats(tenantId) {
  validateSettingsTenant(tenantId);
  const result = await runQuery(
    byTenant(from("site_stats").select("*"), tenantId).maybeSingle(),
    { event: "DB_SITE_STATS_FETCH", tenantId, requireTenant: true },
  );
  return { ...result, data: mapSiteStats(result.data) };
}

export function ensureSiteSettingsRow(payload) {
  return upsertTenantRow(
    "site_settings",
    validateSettingsPayload(payload),
    { onConflict: "tenant_id" },
    { event: "DB_SETTINGS_ENSURE" },
  );
}

export function ensureSiteStatsRow(payload) {
  return upsertTenantRow(
    "site_stats",
    validateSettingsPayload(payload),
    { onConflict: "tenant_id" },
    { event: "DB_SITE_STATS_ENSURE" },
  );
}
