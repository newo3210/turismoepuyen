import { contactClickSchema } from "../contracts/ranking";
import type { ContactClick } from "../contracts/types";
import { newId } from "../lib/ids";
import type { PortalRepository } from "../repositories/portal-repository";

// Contact service - record public WhatsApp, phone, and email clicks for ranking.
export class ContactService {
  constructor(private readonly repo: PortalRepository) {}

  async recordClick(input: unknown) {
    const parsed = contactClickSchema.parse(input);
    if (this.repo.recordContactClick) {
      return this.repo.recordContactClick(parsed);
    }
    const state = await this.repo.load();
    const provider = state.providers.find((row) => row.slug === parsed.slug);
    if (!provider) throw new Error("Provider not found");
    const day = new Date().toISOString().slice(0, 10);
    const duplicate = state.contactClicks.some(
      (row) =>
        row.providerId === provider.id &&
        row.channel === parsed.channel &&
        row.visitorKey === parsed.visitorKey &&
        row.createdAt.slice(0, 10) === day,
    );
    if (duplicate) return { counted: false };
    const click: ContactClick = {
      id: newId("clk"),
      providerId: provider.id,
      channel: parsed.channel,
      visitorKey: parsed.visitorKey,
      createdAt: new Date().toISOString(),
    };
    state.contactClicks.push(click);
    await this.repo.save(state);
    return { counted: true };
  }
}
