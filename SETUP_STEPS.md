# Zero-Laptop 3D Stickman Studio (`/tt` & `/yt`) — Setup & Daily Usage

- **Reference Tutorial & Style Anchor:** `https://youtu.be/gFsTR2Ok7ro`

## 1. One-Time Repository Setup
1. **Upload Files:** Upload your `3d-stickman*.zip` archive, `ARENA_WORKFLOW.md`, and `SETUP_STEPS.md` to your GitHub repository.
2. **Enable Auto-Merge in GitHub Settings:**
   - Go to **Settings -> General -> Pull Requests** -> check **Allow auto-merge** and **Automatically delete head branches**.
   - Go to **Settings -> Actions -> General -> Workflow permissions** -> select **Read and write permissions** and check **Allow GitHub Actions to create and approve pull requests** -> click **Save**.
3. **Run the One-Time Setup Prompt:**
   - Paste the **One-Time Setup Prompt** into **GitHub's built-in AI** (which commits directly to `main` with zero PR to merge) or **Arena AI Agent Mode** (then merge that single setup PR once).

## 2. Daily Video Commands (Zero Clicks on GitHub)
Open a fresh **Arena AI Agent Mode** session connected to this repository and paste the **Master Final Prompt** ending with either:
- **`/tt [topic]`** -> Builds a **60–80 second vertical 9:16 video** (`1080x1920`, `30fps`) in clean Moroccan Darija (`ar-MA-JamalNeural`, `+12%`).
- **`/yt [topic]`** -> Builds a **10–12 minute horizontal 16:9 YouTube documentary** (`1920x1080`, `30fps`) in clean Moroccan Darija (`ar-MA-JamalNeural`, `+6%`).

*(Leave `[topic]` blank—e.g., just `/tt` or `/yt`—to let Arena automatically pick a viral story.)*

## 3. Where to Download Your Finished MP4
- **For `/tt` Shorts (< 95 MB):** Click the direct link Arena gives you (`https://github.com/<owner>/<repo>/blob/main/renders/<slug>.mp4`) ~3–4 minutes after the PR opens.
- **For `/yt` 10-Minute Videos (> 95 MB):** Open your repository's **Actions** tab (`https://github.com/<owner>/<repo>/actions`), click the finished green **Cloud Video Render** run, and download **`final-video-mp4`** under **Artifacts**.
