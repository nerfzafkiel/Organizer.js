# Organizer.js

A **customizable Node.js program** to automatically organize files in a folder (like Downloads) based on file type and filename keywords.

## Features
- Organize files by file type (extension).
- Optional filename keyword filtering.
- Custom folder names for each rule.
- Dry-run mode: simulate moves without changing files.
- Terminal UI to select source folder, rules, and options.
- Fully configurable via `config.json`.

## Rules Configuration
Edit `config.json` to define:
- `sourceFolder`: path of the folder to organize
- `rules`: array of folder rules with `folderName`, `extensions`, and optional `contains` keywords
- `defaultFolder`: folder for unmatched files

> **Important:** Rules with **keywords** in `"contains"` should be placed before general rules.
Otherwise, files may match a general rule first and never get checked against the more specific keyword rules.

Example:
```json
{
  "sourceFolder": "C:/Users/YourName/Downloads",
  "rules": [
    {
      "folderName": "PDFs",
      "extensions": [".pdf"],
      "contains": []
    },
    {
      "folderName": "Screenshots",
      "extensions": [".jpg", ".jpeg", ".png"],
      "contains": ["screenshot", "screen", "steamgamename"]
    }
    {
      "folderName": "Images",
      "extensions": [".jpg", ".jpeg", ".png", ".gif", ".webp"],
      "contains": []
    },
    {
      "folderName": "Videos",
      "extensions": [".mp4", ".mkv", ".mov", ".avi", ".webm", ".flv"],
      "contains": []
    },
    {
      "folderName": "Music",
      "extensions": [".mp3", ".wav", ".flac", ".aac", ".ogg"],
      "contains": []
    },
  ],
  "defaultFolder": "Others"
}
```

## Requirements
- Node.js v18+ (recommended v20+ if using latest inquirer)
- npm