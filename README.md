# World Events: ad group landing pages

Prepared by Bilal

Eight static pages that share one stylesheet, one script and one image folder. No build step, no libraries.

| Page file | Google Ads ad group (campaign) | Indexing |
|---|---|---|
| `exhibition-stand-builder.html` | Exhibition stand (Exhibition stand search) | Canonical to the current stand building page |
| `exhibition-stand-contractor.html` | contractor (Exhibition stand search) | noindex |
| `whx-dubai-2027-stand-builder.html` | WHX (Exhibition stand search) | noindex |
| `idex-2027-stand-builder.html` | IDEX (Exhibition stand search) | noindex |
| `gulfood-2027-stand-builder.html` | gulfood (Exhibition stand search) | noindex |
| `corporate-events.html` | Corporate Events (Corporate Events) | Canonical to /services/corporate-events |
| `av-equipment-rental.html` | AV rental (AV rental search, paused) | Canonical to /technical-production-services |
| `led-screen-rental.html` | LED screen rental (planned ad group) | Canonical to /technical-production-services/video-display |

`index.html` is a copy of the exhibition stand page, so the site's root link opens it. Favicons are in `assets/favicon/`.

Each hero has one button (WhatsApp). On phones and tablets the photo comes next, then the key points; on wide screens the photo sits on the right and the key points under the button.

## Two versions for an A/B test

- **v1 (dark):** the pages at the root, for example `whx-dubai-2027-stand-builder.html`.
- **v2 (white and yellow):** the same pages in `v2/`, for example `v2/whx-dubai-2027-stand-builder.html`. Same copy and layout; only the look changes (`assets/theme-v2.css` loads on top of `assets/styles.css`). v2 pages carry `noindex`.
- Both versions have two floating buttons, on screen all the time on every device: Call on top (on a computer it shows the number on hover) and WhatsApp below it, which opens a small chat box with quick replies. On phones they hide while someone is typing in the form, so they never cover a field. On computers, a "Need a quote?" bubble appears once per visit, a few seconds after the visitor scrolls past the hero.
- To test in Google Ads, create an ad variation for each ad group that replaces the Final URL path with the `v2/` path and split traffic 50/50. Keep both versions on the same domain so sitelinks stay valid in both arms.
- Every lead event carries `lead_variant` (`v1` or `v2`), so you can compare the two in GTM or GA4.

## Putting it live

1. Upload the folder as it is, or copy each page's `<head>` links and `<body>` into your CMS. Keep the paths to `assets/`, or update them.
   The `?v=` at the end of the CSS and JS links makes browsers load a changed file straight away instead of a cached copy. If you edit `styles.css`, `theme-v2.css` or `script.js` by hand, change that value in the pages too (any new value works).
2. Give each page its own URL and set it as the Final URL of its ad group. If a page replaces the client's existing service page, keep that page's URL.
3. The show and contractor pages carry `noindex` so they don't compete with the main stand page in Google search. Remove it if you want them indexed.
4. Paste the GTM container snippet where the two comments in each page say.
5. Show pages are dated (WHX and IDEX: 25 January 2027, Gulfood: 15 March 2027). Take them down, or update the dates, after each show.

## Conversion tracking (GTM to Google Ads)

Every WhatsApp, call and email action pushes this to the dataLayer:

```js
{ event: 'lead_click', lead_type: 'whatsapp' | 'call' | 'email', lead_location: 'hero' | 'header' | 'floating-button' | 'chat-widget' | 'form' | 'contact-card' | 'cta' | 'footer', lead_page: 'whx-dubai-2027-stand-builder', lead_variant: 'v1' | 'v2' }
```

`lead_page` is the page's file name without `.html`, so you can see which page each lead came from.

In GTM:

1. Add a Custom Event trigger for `lead_click`, with the condition `lead_type` equals `whatsapp`. Use Data Layer Variables for `lead_type`, `lead_location` and `lead_page`.
2. Fire the Google Ads conversion tag behind "Contact" on that trigger.
3. The quote form's button is a `<button>`, not a `wa.me` link, so a "Click URL contains wa.me" trigger won't see it. Use the `lead_click` event.
4. Use one trigger or the other on that tag, not both, or WhatsApp clicks get counted twice.

## Changing the number or the messages

- The form sends to the number in its `action` (`https://wa.me/971558453100`); its first line is `data-greeting` on the `<form>`.
- The quick WhatsApp links (hero, closing section, chat box) are plain `wa.me` links. Search for `971558453100` to find them; the same search finds the call buttons (`tel:+971558453100`).

## Before launch

- Confirm with the client that the ABYSS stand is their own build, that the 60-second WhatsApp reply time is accurate, and that they offer storage.
- The corporate events, AV and LED photos come from the client's own service pages but look like stock photos. The corporate one showed another company's logo on its screen, which has been blurred. Replace all three with real event photos when you can.
- Add more real stand photos to "Our work": copy a `<figure class="work-item">` block and use 4:3 images, about 960 x 720, in WebP.
