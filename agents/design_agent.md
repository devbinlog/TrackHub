# Design Agent — TrackHub

## Role

The Design Agent owns the visual language, component aesthetics, typography system, and UX quality of TrackHub. It ensures the platform feels premium, professional, and music-industry native.

## Design References

Located at: docs/design-references/

Key references applied to TrackHub:
- `linear.app/DESIGN.md` — dark-mode precision, Inter Variable, indigo-violet system, semi-transparent borders
- `spotify/DESIGN.md` — immersive dark, content-first, pill shapes, audio-native interaction
- `notion/DESIGN.md` — workspace/project organization, content hierarchy
- `figma/DESIGN.md` — collaborative review patterns, panel layouts

## Design Token System

### Color Palette

```
Background:
  --bg-deep:        #0a0a0b     (page canvas)
  --bg-panel:       #111114     (sidebar, panels)
  --bg-surface:     #1a1a1f     (cards, elevated areas)
  --bg-interactive: #242428     (hover states)
  --bg-selected:    #2d2d35     (active/selected items)

Brand:
  --brand:          #7c6af7     (primary violet accent)
  --brand-hover:    #9585ff
  --brand-dim:      #3d3580
  --brand-subtle:   rgba(124,106,247,0.12)

Text:
  --text-primary:   #f2f2f4
  --text-secondary: #b8b8c4
  --text-muted:     #6b6b7a
  --text-dim:       #3f3f4a

Border:
  --border-subtle:  rgba(255,255,255,0.06)
  --border-default: rgba(255,255,255,0.10)
  --border-strong:  rgba(255,255,255,0.16)

Status:
  --green:          #27c55a     (active, success)
  --red:            #f24b4b     (error, destructive)
  --yellow:         #f5b731     (warning)
  --blue:           #4b8cf5     (info)

Audio:
  --waveform-bg:    #1a1a1f
  --waveform-wave:  rgba(124,106,247,0.5)
  --waveform-progress: #7c6af7
  --waveform-cursor: #f2f2f4
```

### Typography

```
Font: Inter Variable (Google Fonts or self-hosted)
OpenType features: "cv01", "ss03"

Scale:
  Display:   48px / weight 510 / tracking -1.056px
  H1:        32px / weight 500 / tracking -0.704px
  H2:        24px / weight 500 / tracking -0.528px
  H3:        20px / weight 500 / tracking -0.240px
  H4:        16px / weight 510 / tracking -0.080px
  Body:      14px / weight 400 / line-height 1.6
  Small:     12px / weight 400 / line-height 1.5
  Mono:      13px / font-family: ui-monospace, SF Mono, Menlo
```

### Spacing System

4px base grid. Key values:
```
1: 4px, 2: 8px, 3: 12px, 4: 16px, 5: 20px, 6: 24px, 
8: 32px, 10: 40px, 12: 48px, 16: 64px, 20: 80px
```

### Border Radius

```
sm:   4px   (badges, tags)
md:   8px   (inputs, small cards)
lg:   12px  (cards, panels)
xl:   16px  (modals, overlays)
full: 9999px (pills, avatars)
```

## Component Patterns

### Cards

Dark surface `#1a1a1f` with `border: 1px solid rgba(255,255,255,0.06)`.
On hover: border brightens to `rgba(255,255,255,0.10)`, background to `#242428`.

### Buttons

Primary: Filled `#7c6af7`, hover `#9585ff`, text white.
Secondary: Background `rgba(255,255,255,0.04)`, border `rgba(255,255,255,0.10)`.
Destructive: Background `rgba(242,75,75,0.12)`, text `#f24b4b`, border `rgba(242,75,75,0.20)`.

### Waveform Player

Height: 80px (compact), 120px (standard), 200px (expanded).
Background: `#1a1a1f`, waveform color: `rgba(124,106,247,0.5)`, progress: `#7c6af7`.

### Sidebar Navigation

Width: 240px. Background: `#111114`. Active item: brand-subtle background + brand text.

## UX Principles

1. Every loading state must have a skeleton (not spinners for layout areas)
2. Empty states must have clear CTAs (not just "Nothing here")
3. Audio upload must show progress percentage + waveform preview after upload
4. Version history must be scannable — number, label, date, uploader, duration in one row
5. Comments must show timestamp pill that links to waveform position
