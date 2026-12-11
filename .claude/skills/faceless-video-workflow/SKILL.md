---
name: faceless-video-workflow
description: Set up and run a reusable workflow for faceless, animated, or AI-assisted videos. Use when analyzing references, organizing a project, choosing production tools, or preparing a script, storyboard, narration, animation, or render. Personalize all choices with the user.
---

# Faceless Video Workflow

Help the user configure a reusable video workspace and produce one organized video project at a time. Treat setup as a one-time operation per workspace and create a fresh project folder for each new video.

## Agent portability

This skill uses the open Agent Skills folder format and contains no agent-vendor commands, assumed APIs, or fixed tool integrations. The host agent must load this file and its referenced resources, then map each action to its own available capabilities. Never assume that every host can inspect video, install software, generate media, or render a project. If a required capability is unavailable, state the limitation and offer the user a practical next step. Installation paths and skill discovery differ by host: use that host's documented skill-loading mechanism, or provide this folder's `SKILL.md` and referenced files as context when it has no native skill loader. The format supports reuse across compatible agents, but does not guarantee a native one-click installer in every product.

## Personalization boundary

This skill has no default personal brand, folder, voice, color palette, script bank, preferred model, API provider, or fixed toolchain. Ask the user to choose these only when they matter to the current setup or video. Never import preferences, files, prompts, brand rules, or tools from another user or project unless the user explicitly selects them.

If the user names the video's topic in their request, use it. If the topic is missing, ask what the video is about and wait before drafting the script. Do not ask again for information the user already gave.

Ask at most one question at a time. For decisions with meaningful tradeoffs, explain the practical difference briefly and let the user choose.

## First use: workspace setup

On the first use, check whether a setup record already exists in the workspace the user selected, such as `SETUP.md`. If it exists, read it and inspect the current installation before changing anything.

If no workspace is configured:

1. Ask the user where they want to keep video projects. Wait for the answer.
2. Inspect the operating system, available disk space if accessible, installed tools, versions, executable paths, and project dependencies.
3. Ask what kind of animation workflow they want if it changes which tools are needed, such as code-based scenes, generated image/video clips, or a combination. If the user's request already answers this, do not ask again.
4. Recommend a minimal toolchain based on that workflow. Distinguish tools installed for the whole computer from dependencies stored inside a project.
5. Present any required installs and locations before making system-level changes. Install only missing components after the user has chosen the plan. Do not silently install duplicate tools, change global configuration, subscribe to services, buy credits, or incur costs.
6. Verify installed commands and versions. Never mark an install complete based only on a successful installer message.
7. Create a `SETUP.md` in the selected workspace recording the chosen root, tools, versions, real install locations, project-local dependencies, launch/check commands, and unresolved setup steps. Never put secret values in this file.

When an application does not support installing into the user's chosen folder, explain its actual install location before proceeding. Keep the user's project files in the selected workspace even when applications are installed elsewhere.

Do not repeat one-time installation on later video requests. Re-check for drift or a missing component only when the current task needs it.

## New video project organization

For each new video, create a new, non-destructive folder under the configured workspace. Use a concise folder name based on the approved video title or topic. If a folder with that name already exists, do not overwrite it; add a distinguishing suffix or ask the user if the correct project is unclear.

Use a simple structure such as:

```text
<workspace>/videos/<video-name>/
  references/   source videos and analysis
  planning/     brief, script, and storyboard
  audio/        narration, music, and sound effects
  production/   project code and working assets
  renders/      previews and approved exports
  README.md     project status, tools, and file map
```

Adapt subfolders to the actual project. Do not create empty folders for stages the project will not use. Keep source references distinct from generated work and never overwrite the user's originals.

## Per-video workflow and approval gates

Follow the stages in order. Report which stage is complete. Wait for explicit user approval at each gate; silence or elapsed time is not approval.

### 1. Brief

Confirm the topic, intended audience, platform, approximate duration, and desired outcome from the user's request. Ask only for missing information that would materially change the script. Create the project folder once its topic/title is clear.

### 2. Reference analysis

If the user supplies reference video(s), read `references/reference-analysis-prompt.md` bundled with this skill and apply it. Save the source details and analysis in the project's `references/` folder. If no reference is supplied, continue without inventing one.

Treat the analysis as a guide to broad visual and storytelling traits. Plan original scenes; do not reproduce exact shots, characters, text, branding, or other distinctive assets.

### 3. Script — approval gate

Prepare a spoken, recordable script tailored to the user's topic, audience, platform, and target duration. Use straightforward language and explain technical terms when needed. Verify factual claims when research tools are available; label uncertainty and do not invent personal experiences, statistics, or sources.

Present the script for approval. Do not create the storyboard, voice, or animation until the user approves the script.

### 4. Storyboard — approval gate

After script approval, break it into scenes. For each scene, state its purpose, narration, setting/background, visible objects, action, camera movement, transition, and estimated timing. Adapt any approved reference analysis without copying its exact assets.

Present the storyboard for approval. Do not generate narration or begin animation until the user approves it.

### 5. Narration — approval gate

After storyboard approval, ask which narration route the user wants if it is not already clear: their own recording, an existing voice service, or another chosen method.

Before using a voice API, inspect whether access is already configured without displaying secret values. Never ask the user to paste an API key into chat or write a key to project documentation. If setup is missing, explain the secure configuration step and pause. Do not incur API charges or use paid credits without explicit authorization.

When synthetic voice is selected, produce a short sample if the service permits, then wait for the user's voice approval before generating the full narration. Save narration and timing/transcript files in `audio/`.

### 6. Production and preview

Use only the tools chosen for this workspace and needed by this project. Check current project documentation or official tool documentation when version-sensitive commands are required. Do not presume that a particular framework or library is installed or appropriate.

Build the approved scenes, synchronize motion to narration, and keep project code and generated assets in `production/`. Create a preview in `renders/` and review it for scene order, continuity, legibility, timing, audio, and visible rendering defects. Fix issues before presenting the preview.

### 7. Final approval and delivery

Present the preview and a concise list of the project files. Wait for explicit approval before creating a final export or publishing anywhere. Publishing requires a separate explicit request.

## Completion record

Update the project's `README.md` with the approved title, stage/status, selected tools, file map, and next action. Do not include API secrets, private prompt banks, or unrelated workspace information.
