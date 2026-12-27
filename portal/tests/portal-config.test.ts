import { describe, expect, it } from "vitest";
import { appHref, appPath, isSupabaseConfigured } from "../src/presentation/portal-config";

// Pages base path - listing slugs and links stay correct under /turismoepuyen.
describe("portal config", () => {
  it("strips the Pages base from listing paths", () => {
    expect(appPath("/turismoepuyen/prestadores/amaike/", "/turismoepuyen")).toBe("/prestadores/amaike/");
    expect(appHref("/prestadores/amaike/", "/turismoepuyen")).toBe("/turismoepuyen/prestadores/amaike/");
  });

  it("treats missing Supabase values as local demo", () => {
    expect(isSupabaseConfigured({ supabaseUrl: "", supabaseAnonKey: "", basePath: "" })).toBe(false);
    expect(isSupabaseConfigured({ supabaseUrl: "https://example.supabase.co", supabaseAnonKey: "public", basePath: "" })).toBe(true);
  });
});
