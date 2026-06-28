## Overview

ScreenerX — a precision stock screener and position tracker for Indian markets — wears its identity in a single signature pairing: a vivid lime-green `{colors.primary}` (`#9fe870`) used as the CTA pill and action accent, set against a dark sage-tinted canvas `{colors.canvas-soft}` (`#0a0c0a`) that spans dashboard bands, and a crisp white ink `{colors.ink}` (`#ffffff`) that anchors all data-heavy content. The product reads like a calm, editorial trading terminal — generous whitespace, large rounded data cards, and a heavy display sans at weight 900 carrying every section headline.

Display typography is the decisive voice in a data-dense interface. Inter carries hero displays at weight 900 in scales from 64 px up to 126 px for the largest dashboard headers. ScreenerX pairs Inter 900 with Inter at weight 600 for sub-displays — the contrast between the heavy numeric face and Inter's neutrality creates a clear hierarchy: maximum weight for stock symbols and P&L figures, semibold for everything else.

Cards are universally pill-rounded — `{rounded.xl}` 24 px is the product's signature card radius. Buttons take the same 24 px pill-rectangle shape. ScreenerX never uses sharp corners on UI elements; the visual softness keeps a precision trading tool from feeling harsh or anxiety-inducing.

**Key Characteristics:**

- A single lime-green CTA accent `{colors.primary}` (`#9fe870`) — the product's universal primary action color for Buy, Entry, and Confirm actions. No second accent.
- Two-face display typography — Inter weight 900 for stock symbols and key metrics, Inter weight 600 for all supporting text and labels.
- `{rounded.xl}` 24 px is the canonical card and button radius. Generous, trader-friendly.
- Dark sage-tinted canvas `{colors.canvas-soft}` (`#0a0c0a`) is the dashboard's surface; near-black `{colors.canvas}` (`#121411`) is reserved for individual stock cards and data panels within the dark band.
- A full semantic palette: positive green family for gains and valid entries, warning yellow family for approaching thresholds, negative red family for losses and exits — each with content / hover / active variants for in-product status.
- Stock screener card on the dashboard — the product's signature interactive component, surfacing Entry and Exit candidates for the NIFTYSMALLCAP50 strategy.

## Colors

### Brand & Accent

- **Wise Green** (`{colors.primary}` — `#9fe870`): The brand's universal CTA color. Every primary button, every "Send money" pill, the brand's logo accent.
- **Wise Green Hover** (`{colors.primary-active}` — `#cdffad`): The lighter green for active state.
- **Wise Green Neutral** (`{colors.primary-neutral}` — `#c5edab`): A mid-saturation green used as a neutral active fill.
- **Wise Green Pale** (`{colors.primary-pale}` — `#142b0c`): Deep forest green for soft surface tints / badge backgrounds in dark mode.

### Surface

- **Canvas** (`{colors.canvas}` — `#121411`): Near-black with warm olive cast for card interiors.
- **Canvas Soft** (`{colors.canvas-soft}` — `#0a0c0a`): The dark sage-tinted page background. Defining mood of the brand.

### Text

- **Ink** (`{colors.ink}` — `#ffffff`): Crisp white — default text and headings color.
- **Ink Deep** (`{colors.ink-deep}` — `#26520b`): Accessible green ink used on positive-state surfaces on dark backgrounds.
- **Body** (`{colors.body}` — `#e8ebe6`): Secondary body text.
- **Mute** (`{colors.mute}` — `#868685`): Lowest-priority text — captions, placeholder, fine print.

### Semantic

- **Positive** (`{colors.positive}` — `#2ead4b`): Success indicator.
- **Positive Deep** (`{colors.positive-deep}` — `#054d28`): Pressed positive state.
- **Warning** (`{colors.warning}` — `#ffd11a`): Caution indicator.
- **Warning Deep** (`{colors.warning-deep}` — `#b86700`): Pressed warning.
- **Warning Content** (`{colors.warning-content}` — `#4a3b1c`): Text on warning surfaces.
- **Negative** (`{colors.negative}` — `#d03238`): Destructive / error red.
- **Negative Deep** (`{colors.negative-deep}` — `#a72027`): Pressed destructive.
- **Negative Darkest** (`{colors.negative-darkest}` — `#a7000d`): Highest-emphasis destructive text.
- **Negative Bg** (`{colors.negative-bg}` — `#320707`): Dark maroon for destructive callout backgrounds.

### Brand Accent — Tertiary

- **Accent Orange** (`{colors.accent-orange}` — `#ffc091`): Bright peach used inside illustrative content / pricing cards.
- **Accent Cyan** (`{colors.accent-cyan}` — `#38c8ff`): Bright sky-blue used as a tertiary illustration accent.

## Typography

### Font Family

Two faces ladder the system:

1. **Wise Sans** — proprietary geometric sans with an unusually heavy weight 900 used for all hero displays. The face is the brand's typographic signature. Always at weight 900, never lighter on the marketing surface.
2. **Inter** — used for sub-displays (weight 600), all body, and form labels. Loaded with `font-feature-settings: "calt"` for contextual alternates.

### Hierarchy

| Token                         | Size  | Weight | Line Height | Letter Spacing | Use                              |
| ----------------------------- | ----- | ------ | ----------- | -------------- | -------------------------------- |
| `{typography.display-mega}`   | 126px | 900    | 107.1px     | 0              | Hero stencil at maximum scale.   |
| `{typography.display-xxl}`    | 96px  | 900    | 81.6px      | 0              | Sub-hero scale.                  |
| `{typography.display-xl}`     | 64px  | 900    | 54.4px      | 0              | Standard hero headline.          |
| `{typography.display-lg}`     | 47px  | 400    | 70.5px      | -0.108px       | Lighter sub-display.             |
| `{typography.display-md}`     | 40px  | 900    | 34px        | 0              | Section / card headlines.        |
| `{typography.display-sm}`     | 32px  | 600    | 38.4px      | -0.96px        | Inter-rendered section headings. |
| `{typography.display-xs}`     | 24px  | 600    | 31.2px      | -0.48px        | Sub-section displays.            |
| `{typography.body-lg}`        | 20px  | 400    | 30px        | 0              | Lead paragraphs.                 |
| `{typography.body-md}`        | 16px  | 400    | 24px        | 0              | Default body.                    |
| `{typography.body-md-strong}` | 16px  | 600    | 24px        | 0              | Bold inline body.                |
| `{typography.body-sm}`        | 14px  | 400    | 20px        | 0              | Secondary body.                  |
| `{typography.body-sm-strong}` | 14px  | 600    | 20px        | 0              | Bold caption / nav-link.         |
| `{typography.caption}`        | 12px  | 400    | 16px        | 0              | Fine print.                      |
| `{typography.button-md}`      | 16px  | 600    | 24px        | 0              | Button label.                    |

### Principles

- **Weight 900 for hero, weight 600 for everything else.** The brand's display ceiling is full-black weight; everything below is semibold.
- **Wise Sans for the brand voice, Inter for utility.** Strict role separation.

### Note on Font Substitutes

Wise Sans is proprietary. Open-source substitutes:

- **Display** — _Inter_ at weight 900 or _Manrope_ at weight 800 / 900 captures the geometric heaviness. _Geist_ weight 800 is a passable second choice.
- **Sub-display + body** — _Inter_ is the brand's actual second face.

## Layout

### Spacing System

- **Base unit**: 4 px.
- **Tokens**: `{spacing.xxs}` 2 px · `{spacing.xs}` 4 px · `{spacing.sm}` 8 px · `{spacing.md}` 12 px · `{spacing.lg}` 16 px · `{spacing.xl}` 24 px · `{spacing.2xl}` 32 px · `{spacing.3xl}` 48 px.
- **Section padding**: bands use `{spacing.3xl}` 48 px top/bottom on desktop.
- **Card interior**: cards at `{spacing.xl}` 24 px.

### Grid & Container

- Marketing container centres at ~1200 px.
- Hero: split layout (headline left, currency-converter card right) at desktop; stacked at mobile.
- Feature grids: 2-up / 3-up at desktop.

### Responsive Strategy

#### Breakpoints

| Name    | Width      | Key Changes                                                        |
| ------- | ---------- | ------------------------------------------------------------------ |
| Mobile  | < 768px    | Hero stacks; converter card full-width below headline; grids 1-up. |
| Tablet  | 768–1023px | Grids 2-up.                                                        |
| Desktop | ≥ 1024px   | Hero split; full grids.                                            |

#### Touch Targets

Buttons render ~48 px tall (12 vertical padding + 24 line). WCAG AAA at all widths.

#### Image Behavior

Photography is sparse; the brand prefers illustrative SVGs and product mockups inside cards. Country flag thumbnails appear inside currency rows.

## Elevation & Depth

| Level                      | Treatment                                                                                   | Use                                    |
| -------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------- |
| Level 0 — Flat             | No shadow, no border.                                                                       | Default.                               |
| Level 1 — Hairline on Dark | 1 px solid `{colors.ink}` border.                                                           | Tertiary outline buttons, form inputs. |
| Level 2 — Soft Card        | Implicit Level 0 white card sitting on sage canvas — the surface contrast IS the elevation. | Cards on the sage hero band.           |

The brand uses surface contrast (`{colors.canvas-soft}` background vs `{colors.canvas}` cards) as the primary elevation cue.

## Shapes

### Border Radius Scale

| Token            | Value  | Use                                         |
| ---------------- | ------ | ------------------------------------------- |
| `{rounded.none}` | 0px    | Full-bleed bands.                           |
| `{rounded.sm}`   | 8px    | Inline pills, small badges.                 |
| `{rounded.md}`   | 12px   | Form inputs, smaller chrome.                |
| `{rounded.lg}`   | 16px   | Mid-size cards.                             |
| `{rounded.xl}`   | 24px   | The brand's canonical button + card radius. |
| `{rounded.pill}` | 9999px | Status pills and full-radius accents.       |
| `{rounded.full}` | 9999px | Circular icon containers.                   |

## Components

### Buttons

**`button-primary`** — the lime-green CTA pill.

- Background `{colors.primary}`, text `{colors.on-primary}`, label `{typography.button-md}`, padding `{spacing.md} {spacing.xl}`, shape `{rounded.xl}` 24 px.

**`button-secondary`** — the sage-tinted secondary.

- Background `{colors.canvas-soft}`, text `{colors.ink}`, same typography / padding / shape.

**`button-tertiary`** — the white outline tertiary.

- Background `{colors.canvas}`, text `{colors.ink}`, 1 px solid `{colors.ink}` border, same typography / padding / shape.

**`button-icon-circular`** — the circular icon button.

- Background `{colors.canvas}`, ink icon, shape `{rounded.full}`.

### Cards & Containers

**`card-content`** — the default white card.

- Background `{colors.canvas}`, text `{colors.ink}`, padding `{spacing.xl}`, shape `{rounded.xl}`. No border, sits on sage canvas.

**`card-feature-sage`** — the sage-tinted feature card.

- Background `{colors.canvas-soft}`, text `{colors.ink}`, padding `{spacing.xl}`, shape `{rounded.xl}`.

**`card-feature-green`** — the soft-green feature card.

- Background `{colors.primary-pale}`, text `{colors.ink}`, padding `{spacing.xl}`, shape `{rounded.xl}`.

**`card-feature-dark`** — the polarity-flipped dark card with green text.

- Background `{colors.ink}`, text `{colors.primary}` (Wise green!), padding `{spacing.xl}`, shape `{rounded.xl}`. Used for promotional moments.

**`stock-screener-card`** — the product's signature interactive widget.

- Background `{colors.canvas}`, text `{colors.ink}`, 1 px solid `{colors.ink}` border, padding `{spacing.xl}`, shape `{rounded.xl}`. Hosts stock symbol, current price, lot count, and P&L data for the NIFTYSMALLCAP50 strategy entry/exit view.

### Inputs & Forms

**`text-input`** — the canonical text input.

- Background `{colors.canvas}`, text `{colors.ink}`, 1 px solid `{colors.ink}` border, body in `{typography.body-md}`, padding `{spacing.md} {spacing.lg}`, shape `{rounded.md}`.

### Navigation

**`nav-bar`** — the sticky top nav.

- Background `{colors.canvas}`, text `{colors.ink}`, padding `{spacing.md} {spacing.xl}`.

**`nav-link`** — link items inside nav.

- Text `{colors.ink}`, set in `{typography.body-sm-strong}`.

**`footer`** — the dark footer band.

- Background `{colors.ink}`, text `{colors.canvas-soft}`, padding `{spacing.3xl} {spacing.xl}`. Body in `{typography.body-sm}`.

### Signature Components

**`hero-band`** — the sage-canvas dashboard band.

- Background `{colors.canvas-soft}`, text `{colors.ink}`, padding `{spacing.3xl} {spacing.xl}`. Headline in `{typography.display-mega}` (Inter weight 900).

**`hero-band-dark`** — the polarity-flipped dark dashboard band.

- Background `{colors.ink}`, text `{colors.primary}` (lime-green headline on near-black — used for today's summary / P&L banner), same padding / scale.

**`content-band`** — the white content band that follows the dashboard header.

- Background `{colors.canvas}`, text `{colors.ink}`, padding `{spacing.3xl} {spacing.xl}`. Section headline in `{typography.display-md}`.

**`badge-positive`** — the positive status pill (gain, eligible for exit).

- Background `{colors.primary-pale}`, text `{colors.positive-deep}`, body in `{typography.body-sm-strong}`, padding `{spacing.xs} {spacing.md}`, shape `{rounded.pill}`.

**`badge-negative`** — the negative status pill (loss, averaging alert, exit blocked).

- Background `{colors.negative-bg}`, text white, body in `{typography.body-sm-strong}`, padding `{spacing.xs} {spacing.md}`, shape `{rounded.pill}`.

### Examples (illustrative)

> Auto-derived kit-mirror demonstration surfaces (`scripts/derive-examples-block.mjs`). Each `ex-*` entry references ScreenerX-native primitives so downstream consumers (`/preview-design`, `/generate-kit`) re-skin the same 10 surfaces consistently. `TO_FILL` markers indicate missing primitives — resolve in the LLM judgment pass.

**`ex-pricing-tier`** — Default Pricing tier card. Re-uses feature-card chrome with brand canvas-soft surface.

- Properties: `backgroundColor`, `textColor`, `borderColor`, `rounded`, `padding`

**`ex-pricing-tier-featured`** — Featured/highlighted tier — polarity-flipped surface (dark fill + light text in light mode, light fill + dark text in dark mode).

- Properties: `backgroundColor`, `textColor`, `rounded`, `padding`

**`ex-product-selector`** — What's Included summary card — re-purposed for SaaS / B2B verticals (NOT a literal product gallery).

- Properties: `backgroundColor`, `rounded`, `padding`

**`ex-cart-drawer`** — Subscription summary — re-purposed for SaaS / B2B (line items per add-on, not literal cart).

- Properties: `backgroundColor`, `rounded`, `padding`, `item-divider`

**`ex-app-shell-row`** — Sidebar nav row inside the App Shell example. Active state uses brand primary as the indicator.

- Properties: `backgroundColor`, `activeIndicator`, `rounded`, `padding`

**`ex-data-table-cell`** — Default data-table th + td chrome. Header uses mono-caps eyebrow typography; body uses body-sm.

- Properties: `headerBackground`, `headerTypography`, `bodyTypography`, `cellPadding`, `rowBorder`

**`ex-auth-form-card`** — Sign-in / sign-up card. Re-uses feature-card chrome with text-input primitives inside.

- Properties: `backgroundColor`, `rounded`, `padding`

**`ex-modal-card`** — Modal dialog surface — same chrome as feature-card with elevated shadow.

- Properties: `backgroundColor`, `rounded`, `padding`

**`ex-empty-state-card`** — Empty-state illustration frame.

- Properties: `backgroundColor`, `rounded`, `padding`, `captionTypography`

**`ex-toast`** — Toast notification surface — feature-card shape + medium shadow.

- Properties: `backgroundColor`, `rounded`, `padding`, `typography`

## Do's and Don'ts

### Do

- Reserve `{colors.primary}` lime-green for every primary CTA — Buy, Fresh Entry, Average, Confirm. The lime-green pill IS the product's action signature.
- Set dashboard section headers in `{typography.display-mega}` / `{typography.display-xl}` Inter weight 900. Never lighter for P&L figures and stock symbols.
- Use `{rounded.xl}` 24 px for buttons and stock cards. The generous radius is the product's approachability signature in a data-heavy context.
- Cycle dashboard surfaces in `{colors.canvas-soft}` dark sage canvas → `{colors.canvas}` near-black stock cards. Surface contrast carries elevation without shadow noise.
- Use the full semantic palette (positive / warning / negative) for position status — positive for gains and valid entries, warning for approaching thresholds, negative for losses and exit triggers. Never repurpose lime-green as a gain indicator since it IS the action CTA.

### Don't

- Don't introduce a second brand accent. Lime-green is the sole action color — not a gain indicator, not a highlight color.
- Don't render dashboard headlines in weight 700 or lighter. The product's display weight for key metrics is 900.
- Don't render CTAs as sharp rectangles. The 24 px pill geometry is non-negotiable for Buy and Sell actions.
- Don't pair the green CTA with a green background. ScreenerX always sits lime-green on neutral surfaces (dark sage / dark canvas / white) — never on a positive-green surface.
- Don't use `{colors.positive}` for Buy buttons — positive green is a semantic status color exclusively for P&L gain indicators, not actions.
