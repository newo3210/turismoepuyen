## Context

Qué hacer banners are full-width fichas: the photo covers the banner and the title sits on the photograph. Hover currently only keeps the text white. Coupon banners already shrink on hover.

## Goals / Non-Goals

**Goals:**
- Make each activity banner move when the pointer is over it or when it has keyboard focus.
- Keep the full-bleed photo, the overlay text, and the click target.

**Non-Goals:**
- Changing coupon hover, card layout, or activity content.
- Adding buttons back onto the banners.

## Decisions

- On hover and focus, the banner lifts with `translateY(-6px)`.
- The cropped photo scales to `1.05` inside the banner so the image itself shifts.
- Both motions use a short transition. `prefers-reduced-motion: reduce` turns the motion off.
- Coupon shrink stays at `scale(0.98)`.

## Layer mapping

| Layer | Paths |
|---|---|
| Presentation | `mirror/index.html`, `mirror/assets/v2-home.css` |
| Application / services | Unchanged |
| Infrastructure | Unchanged |
| Contracts | Unchanged |

## Risks / Trade-offs

- A lift can clip if a parent hides overflow. The banner row has enough gap for a 6px lift.
- The photo scale is cropped by the banner, so the image moves without leaving the ficha.
