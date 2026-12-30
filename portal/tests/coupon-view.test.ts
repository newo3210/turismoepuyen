import { describe, expect, it } from "vitest";
import { couponTypeLabel, requestedCouponId } from "../src/presentation/coupon-view";

describe("coupon view", () => {
  it("labels the listing rubro and reads the coupon query", () => {
    expect(couponTypeLabel("stay")).toBe("Alojamiento");
    expect(couponTypeLabel("food")).toBe("Gastronomía");
    expect(requestedCouponId("?cupon=cpn_lst_e4oidinyimbi")).toBe("cpn_lst_e4oidinyimbi");
    expect(requestedCouponId("")).toBeNull();
  });
});
