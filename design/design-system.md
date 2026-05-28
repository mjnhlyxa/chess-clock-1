# Chess Clock — Design System

## Colors

### Dark Theme (Default)
```css
:root {
  /* Backgrounds */
  --bg-page: #0f0f1a;           /* Page background - deep dark navy */
  --bg-surface: #1a1a2e;        /* Cards, panels */
  --bg-surface-elevated: #252540; /* Modals, overlays */

  /* Clock Faces */
  --clock-white-bg: #f5f5f0;     /* Cream white clock face */
  --clock-white-text: #1a1a1a;    /* Dark text on white */
  --clock-black-bg: #1a1a1a;     /* Near-black clock face */
  --clock-black-text: #e0e0e0;   /* Light text on black */

  /* Accents */
  --accent-primary: #e94560;      /* Red/coral - the active player highlight */
  --accent-secondary: #0f3460;   /* Deep blue - secondary actions */
  --accent-gold: #f5a623;        /* Gold - for trophies, wins */

  /* Text */
  --text-primary: #e8e8e8;
  --text-secondary: #8888aa;
  --text-inverse: #1a1a1a;

  /* Semantic */
  --success: #4caf50;
  --warning: #ff9800;
  --error: #f44336;
  --info: #2196f3;

  /* Timer States */
  --timer-running: #4caf50;       /* Green dot when active */
  --timer-warning: #ff9800;        /* Orange when < 30s */
  --timer-critical: #f44336;      /* Red when < 10s */
  --timer-paused: #8888aa;        /* Gray when paused */

  /* Borders */
  --border-subtle: rgba(255,255,255,0.08);
  --border-active: rgba(233,69,96,0.5);
}
```

## Typography

```css
/* Google Fonts: Outfit (headings), Inter (body), JetBrains Mono (timers) */
--font-heading: 'Outfit', sans-serif;
--font-body: 'Inter', sans-serif;
--font-mono: 'JetBrains Mono', monospace;

/* Size Scale */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.5rem;     /* 24px */
--text-2xl: 2rem;      /* 32px */
--text-3xl: 3rem;      /* 48px */
--text-4xl: 4rem;      /* 64px - timer digits on desktop */
--text-5xl: 5rem;      /* 80px - timer digits on mobile */

/* Weight */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

## Spacing

```css
/* Base unit: 4px */
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.25rem;   /* 20px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
--space-20: 5rem;     /* 80px */
--space-24: 6rem;     /* 96px */
```

## Border Radius

```css
--radius-sm: 4px;       /* Badges, chips */
--radius-md: 8px;       /* Cards, inputs */
--radius-lg: 12px;      /* Modals, large cards */
--radius-xl: 16px;      /* Large panels */
--radius-full: 9999px;  /* Avatars, pills, toggle */
```

## Shadows

```css
--shadow-sm: 0 1px 3px rgba(0,0,0,0.3);
--shadow-md: 0 4px 12px rgba(0,0,0,0.4);
--shadow-lg: 0 8px 32px rgba(0,0,0,0.5);
--shadow-xl: 0 16px 48px rgba(0,0,0,0.6);
--shadow-glow: 0 0 20px rgba(233,69,96,0.4); /* Active player glow */
```

## Breakpoints

```css
--breakpoint-sm: 640px;   /* Large phones / phablets */
--breakpoint-md: 768px;   /* Tablets */
--breakpoint-lg: 1024px;  /* Laptops */
--breakpoint-xl: 1280px;  /* Desktops */
```

## Components

### Button
- **Primary**: `--accent-primary` background, white text, hover darkens 10%
- **Secondary**: transparent with `--accent-secondary` border, text in `--text-primary`
- **Ghost**: transparent, text in `--text-secondary`, hover shows subtle bg
- **Danger**: `--error` background for destructive actions

### Clock Display
- Large digit font: `JetBrains Mono`, `--text-4xl` desktop / `--text-5xl` mobile
- Colon separator blinks every second when running
- Player name above clock in `--text-lg`
- Move counter badge in corner

### Player Zone
- Full-width half of screen (50vh each on mobile)
- Tap feedback: subtle scale + glow animation
- Active zone: `--accent-primary` border glow
- Warning state: pulsing `--timer-warning` border

### Cards
- Background: `--bg-surface`
- Border: 1px `--border-subtle`
- Padding: `--space-4`
- Border-radius: `--radius-md`

### Badge
- Status badges: success/warning/error/info background at 20% opacity + matching text
- Small text, `--radius-sm`

### Modal
- Backdrop: rgba(0,0,0,0.7) with blur
- Content: `--bg-surface-elevated`, `--radius-lg`, `--shadow-xl`
- Max-width: 480px

## Motion

```css
--transition-fast: 100ms ease;
--transition-base: 200ms ease;
--transition-slow: 300ms ease;
--transition-spring: 300ms cubic-bezier(0.34, 1.56, 0.64, 1);
```

## Mobile Considerations
- No hover-only interactions
- Tap targets minimum 48x48px
- Clock digits scale from 5rem (mobile) to 4rem (desktop)
- Single-column layout below 640px
