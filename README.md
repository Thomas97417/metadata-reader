# Metadata Reader

Open [Tools](http://localhost:3000/tools) to inspect and clean image metadata in your browser. Image processing stays on your device. The existing `/extract` and `/clean` links open the same workspace.

## Features

### Extract Metadata

Open an image to see the details saved by the camera or generator.

- Prompts and negative prompts
- Model name, sampler, seed, CFG scale
- EXIF, XMP, TIFF, IPTC and PNG tEXt chunk data
- Full ComfyUI workflow graphs (node-based)

### Clean Metadata

Choose **Clean image** to prepare a copy. Switch between **Original** and **Cleaned** to inspect the actual files, then use **Download copy**. Edit the file suffix beside the cleaned filename to change it for all exports.

Switch images in **Studio** with the thumbnails, arrow keys or a swipe on the preview. **Clean all** processes every open image. In **Table**, click rows to inspect images and use checkboxes to control which files **Clean selected** and **Download ZIP** include.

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

- Node.js 18+
- npm (or yarn / pnpm / bun)

### Installation

```bash
npm install
```

### Environment variables

Create a `.env.local` file at the root of the project:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=your_posthog_token
NEXT_PUBLIC_POSTHOG_HOST=your_posthog_host
```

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
  workspace.tsx         # Single image and batch views
  extract/              # Inspection and version comparison
  studio/               # Preview, filmstrip, table and batch controls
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
  clean-image.ts        # Metadata stripping logic
  download.ts           # File names, individual downloads and ZIP archives
  types.ts              # TypeScript types

hooks/
  use-file-upload.ts    # Drag-and-drop file upload hook
  use-metadata.ts       # Read the selected original or cleaned copy
  use-example.ts        # Open the original WebP file in the reader
```
