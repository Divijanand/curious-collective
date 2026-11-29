# Art folder

Placeholder illustrations (AI-generated for now) and, later, student-made replacements.
Full rules: the Placeholder Art Style Guide.

```
tiles/    tile-00.svg ... tile-31.svg       128 x 128, SVG or PNG, transparent or ivory #F1EEE5
cards/    card-00 ... card-31               960 x 540, SVG, WebP or PNG, under 150 KB
tokens/   token-disc.svg, token-block.svg, token-peak.svg, token-gem.svg
board/    board-center.svg                  reserved, not used yet
hero/     hero-arch.webp                    1200 x 1500, replaces the photo placeholder
```

## Adding or replacing an image

1. Drop the file in the right folder with the exact name above (two-digit square number).
2. Run `python update-manifest.py` in this folder. The site only loads files listed in `manifest.json`.
3. Add a line to `CREDITS.md`: file, tool and version (or artist), date, prompt, approver.

## Notes

- Every Fog Card square (2, 14, 18, 30) uses `tile-02` and `card-02`. Both Town Hall squares (10, 26) use `tile-10` and `card-10`.
- Tiles are decorative and get empty alt text. For a card header description, add an `artAlt` field to that square in `board-data.js`.
- With no files listed, the site looks exactly as it did before art existed.
