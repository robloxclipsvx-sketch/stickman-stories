# Final Daily Master Prompt (Arena AI Agent Mode)

Paste this single prompt into a fresh Arena AI Agent Mode session connected to this repository whenever you want a new video:

```text
Read ARENA_WORKFLOW.md, 3d-stickman/SKILL.md, and the relevant references in this repository. Execute the autonomous zero-cost workflow end-to-end unless I explicitly ask to review a script first. Use my topic if provided; otherwise choose and fact-check a high-retention story, then write a clean family-friendly Moroccan Darija 5-beat script. Create projects/<short-slug>/ with the Remotion starter, 2D stickman rigs in a 3D toon world, free/reused assets, and procedural props/audio. Save the spoken copy as script_darija.txt. Validate and bundle without rendering an MP4 in the Arena sandbox. Update the render workflow's project_dir, open a PR from the current arena/ branch, and give me the exact clickable URL https://github.com/robloxclipsvx-sketch/stickman-stories/blob/main/renders/<short-slug>.mp4. GitHub Actions auto-merges Arena PRs, generates ar-MA-JamalNeural at +12%, synchronizes provisional line timings, renders with --gl=angle, uploads final-short-mp4, and commits renders/<short-slug>.mp4 to main with [skip ci].
```
