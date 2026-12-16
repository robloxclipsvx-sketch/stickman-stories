# Stickman Stories

Autonomous, zero-paid-API production of 3D stickman videos with Arena AI and GitHub Actions — vertical shorts (`/tt`) and long-form YouTube documentaries (`/yt`), narrated in clean Moroccan Darija.

## Repository layout

- [`3d-stickman/`](3d-stickman/) — the 3D stickman studio toolkit: rigging/lighting/toon-shader references, Remotion scene templates, audio synthesis scripts, and validation tests.
- [`.github/workflows/auto-merge.yml`](.github/workflows/auto-merge.yml) — auto-merges Pull Requests opened from `arena/*` branches.
- [`.github/workflows/render.yml`](.github/workflows/render.yml) — cloud render pipeline: generates the Darija narration with free `edge-tts` (`ar-MA-JamalNeural`), synchronizes timings, and renders the MP4 with Remotion on GitHub Actions.
- [`ARENA_WORKFLOW.md`](ARENA_WORKFLOW.md) — the full autonomous build contract: command modes (`/tt` vs `/yt`), zero-cost tool overrides, the `projects/<slug>/` build pipeline, and the exact workflow YAML.
- [`SETUP_STEPS.md`](SETUP_STEPS.md) — one-time repository setup (GitHub settings, auto-merge, workflow permissions) and daily usage.

## Getting started

1. Follow [`SETUP_STEPS.md`](SETUP_STEPS.md) once to enable auto-merge and read/write workflow permissions.
2. Open an Arena AI Agent Mode session connected to this repository.
3. Read [`ARENA_WORKFLOW.md`](ARENA_WORKFLOW.md) for the full workflow, then run:
   - `/tt [topic]` — 60–80 s vertical short, 1080×1920 @ 30 fps
   - `/yt [topic]` — 10–12 min horizontal documentary, 1920×1080 @ 30 fps

Finished videos land in [`renders/`](renders/) (shorts under 95 MB) or as the `final-video-mp4` artifact on the repository's Actions tab (larger videos).
