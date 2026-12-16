# Stickman Stories

This repository is set up for an Arena AI + GitHub Actions pipeline for creating and rendering vertical 3D stickman shorts.

## Pipeline

1. Create a short under `projects/<short-slug>/` and validate it in Arena.
2. Open and merge the project pull request into `main`.
3. GitHub Actions installs dependencies and renders the Remotion project to MP4 using headless Linux WebGL (`--gl=angle`).
4. Download the `final-short-mp4` artifact from the workflow run in the Actions tab.

The active short is [`projects/great-emu-war/`](projects/great-emu-war/). Its approved Moroccan Darija narration is synthesized on the GitHub runner with free Edge TTS (`ar-MA-JamalNeural`, `+12%`), then Remotion renders the MP4. The workflow defaults to this project for manual dispatch.

See [ARENA_WORKFLOW.md](ARENA_WORKFLOW.md) for the workflow rules and render details. The GitHub Actions workflow is [`.github/workflows/render.yml`](.github/workflows/render.yml).
