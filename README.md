# Metadata Reader

Open [Tools](http://localhost:3000/tools) to inspect and clean image metadata in your browser. Image processing stays on your device. The existing `/extract` and `/clean` links open the same workspace.

## Features

### Extract Metadata

Open an image to see the details saved by the camera or generator.

- Prompts and negative prompts
- Model name, sampler, seed, CFG scale
- EXIF, XMP, TIFF, IPTC and PNG tEXt chunk data
- Full ComfyUI workflow graphs (node-based)

**Raw data** displays the parsed metadata as numbered JSON using the shadcn/ui Code Block. Use the header to wrap long lines, copy the full JSON or open it in full screen. Press Escape to return. For large documents (over 50,000 characters or 750 lines), wrapping and syntax highlighting are available on demand.

### Clean Metadata

Choose **Clean image** to remove descriptive metadata, including prompts, location, comments, previews, private blocks and trailing data. Cleaning also clears identifying fields in supported ICC v2/v4 profiles while retaining their color transforms. It replaces the profile creation date with a fixed date and clears the old profile ID.

If the color profile can’t be edited safely, choose **Keep profile & clean** to keep that file’s original profile or **Cancel** to leave the image unprocessed. Other images in the batch continue processing. Use **Review** to find files awaiting a decision. Each retained profile may still contain identifiers, which the report flags.

The Studio verifies the encoded image streams byte for byte, checks the remaining blocks and runs the metadata reader on each output. Switch between **Original** and **Cleaned** to review the report, then use **Download copy**.

Cleaning never re-encodes pixels. Orientation, color, transparency and animation controls may remain. Multi-picture JPEGs and files that fail verification are blocked. Text or other information encoded into pixels, visual watermarks and filenames remain unchanged. Review those separately before sharing.

Switch images in **Studio** with the thumbnails, arrow keys or a swipe on the preview. **Clean all** processes every open image. **Download ZIP** preserves the original filenames and places duplicates in numbered folders to prevent overwrites.

### Supported formats

| Format | Extract | Clean |
|--------|---------|-------|
| PNG    | Yes     | Yes   |
| JPEG   | Yes     | Yes   |
| WebP   | Yes     | Yes   |

### Supported AI tools

| Tool | Status |
|------|--------|
| ComfyUI | Supported |
| AUTOMATIC1111 (Stable Diffusion WebUI) | Supported |
| NovelAI | Supported |
| Midjourney | Coming soon |
| Nano Banana (Google) | Coming soon |

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS 4, CSS Modules, Geist and Newsreader
- **UI components:** Radix UI primitives, shadcn/ui
- **Metadata parsing:** exifr, custom WebP RIFF parser
- **Batch downloads:** JSZip
- **Analytics:** PostHog, Vercel Analytics
- **Deployment:** Vercel

## Getting Started

### Prerequisites

- Node.js 26.x
- npm (or yarn / pnpm / bun)

### Installation

```bash
npm install
npm test
```

### Environment variables

Create a `.env.local` file at the root of the project:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=your_posthog_token
NEXT_PUBLIC_POSTHOG_HOST=your_posthog_host
```

In production, leave `NEXT_PUBLIC_SITE_URL` unset or set it to `https://www.metadata-reader.com`.
In Vercel's **Settings → Domains**, set `metadata-reader.com` to redirect permanently (308)
to `www.metadata-reader.com`. This domain redirect runs before the Next.js redirect.

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm start
```

## Project Structure

```
app/
  page.tsx              # Landing page
  tools/                # Main workspace
  extract/              # Inspection entry point
  clean/                # Cleaning entry point
  layout.tsx            # Root layout (providers, fonts, analytics)
  seo-config.ts         # SEO configuration
  json-ld.tsx           # Structured data
  robots.ts / sitemap.ts

components/
  workspace.tsx         # Studio workspace
  extract/              # Inspection and version comparison
  studio/               # Preview, filmstrip and batch controls
  clean/                # Copy verification and filename preferences
  ui/                   # Shared UI components (shadcn)
  home/                 # Interactive examples and tool walkthrough

public/artwork/         # WebP examples with illustrative XMP settings
data/examples.ts        # Home page labels for the sample images

context/
  workspace-context.tsx # Selection, originals, cleaned copies and progress
  app-providers.tsx     # Combined providers

lib/
  webp-parser.ts        # Custom WebP RIFF container parser
  clean-image.ts        # Lossless cleaning and reports
  clean/                # Format readers, color profiles and verification
  download.ts           # File names, individual downloads and ZIP archives
  types.ts              # TypeScript types

hooks/
  use-file-upload.ts    # Drag-and-drop file upload hook
  use-metadata.ts       # Read the selected original or cleaned copy
  use-example.ts        # Open the original WebP file in the reader
```
