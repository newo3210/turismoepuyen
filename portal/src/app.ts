import type { PortalRepository } from "./repositories/portal-repository";
import { AdminService } from "./services/admin-service";
import { AuthService } from "./services/auth-service";
import { ContactService } from "./services/contact-service";
import { CouponService } from "./services/coupon-service";
import { InquiryService } from "./services/inquiry-service";
import { countedContacts } from "./services/ranking-service";
import { ListingService } from "./services/listing-service";
import { SearchService } from "./services/search-service";
import { StayService } from "./services/stay-service";
import { SuggestionService } from "./services/suggestion-service";
import { buildDemoAccountState } from "./seed/demo-accounts";

// Portal app facade - wires repositories to application services.
export function createPortalApp(repo: PortalRepository) {
  const coupons = new CouponService(repo);
  return {
    repo,
    auth: new AuthService(repo),
    admin: new AdminService(repo),
    listings: new ListingService(repo),
    search: new SearchService(repo),
    stays: new StayService(repo),
    suggestions: new SuggestionService(repo),
    coupons,
    contacts: new ContactService(repo),
    ranking: { countedContacts },
    inquiries: new InquiryService(repo, coupons),
    async seedDemoAccounts() {
      await repo.save(await buildDemoAccountState());
    },
  };
}

export type PortalApp = ReturnType<typeof createPortalApp>;
