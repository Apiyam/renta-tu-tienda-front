<wizard-report>
# PostHog post-wizard report

The wizard has completed a deep integration of PostHog analytics into **renta-tu-tienda-front**, a React + Vite storefront app using React Router v7 (declarative mode).

## What was done

- Installed `posthog-js` and `@posthog/react` via npm.
- Initialized PostHog in `src/main.tsx` using `posthog.init()` with environment variables, and wrapped the app with `PostHogProvider` and `PostHogErrorBoundary` for automatic unhandled-error capture.
- Added `VITE_POSTHOG_PROJECT_TOKEN` and `VITE_POSTHOG_HOST` to `.env`.
- Instrumented 12 custom events across 8 files covering the full purchase funnel, cart interactions, store sharing, and merchant-acquisition landing page CTAs.
- Error tracking added to `CheckoutForm.tsx` via `posthog.captureException()` on order submission failures.

## Events instrumented

| Event | Description | File |
|---|---|---|
| `product_viewed` | Customer loads a product detail page — top of purchase funnel | `src/pages/StoreProductPage.tsx` |
| `product_added_to_cart` | Customer adds a product to their cart | `src/pages/StoreProductPage.tsx` |
| `checkout_started` | Customer clicks "Confirmar pedido" in the cart and proceeds to checkout | `src/pages/StoreCartPage.tsx` |
| `order_placed` | Order successfully submitted and WhatsApp opened — primary conversion event | `src/components/store/CheckoutForm.tsx` |
| `checkout_failed` | Error occurred during order submission (with `captureException`) | `src/components/store/CheckoutForm.tsx` |
| `cart_cleared` | Customer emptied the entire cart manually | `src/components/store/CartPanel.tsx` |
| `cart_item_removed` | Customer removed a single item from the cart | `src/components/store/CartPanel.tsx` |
| `store_shared` | Customer shared or copied the store URL via the share button | `src/components/store/StoreHeaderShareButton.tsx` |
| `landing_cta_clicked` | Visitor clicked the primary hero CTA — top of merchant acquisition funnel | `src/landing/components/LandingHero.tsx` |
| `landing_pricing_plan_clicked` | Visitor clicked a pricing plan button on the landing page | `src/landing/components/LandingPricing.tsx` |
| `landing_cta_section_clicked` | Visitor clicked the CTA in the bottom section of the landing page | `src/landing/components/LandingCta.tsx` |
| `contact_social_link_clicked` | Customer clicked a social media link from the store contact page | `src/components/store/SocialLinks.tsx` |

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

- [Analytics basics (wizard) — Dashboard](https://us.posthog.com/project/457758/dashboard/1679316)
- [Purchase Conversion Funnel](https://us.posthog.com/project/457758/insights/huKOaVUt) — 4-step funnel: product viewed → added to cart → checkout started → order placed
- [Orders Placed Over Time](https://us.posthog.com/project/457758/insights/eZNrvz7K) — Daily trend of successfully placed orders
- [Landing Page CTA Clicks](https://us.posthog.com/project/457758/insights/ADD6IMcq) — Bar chart of hero, pricing, and bottom CTA clicks by day
- [Cart Engagement](https://us.posthog.com/project/457758/insights/1SijRLGu) — Products added vs items removed vs cart cleared
- [Checkout Success vs Failure](https://us.posthog.com/project/457758/insights/9b0BFDMc) — Orders placed vs checkout errors side-by-side

### Agent skill

We've left an agent skill folder in your project. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.

</wizard-report>
