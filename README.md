# MindSpring Studio

MindSpring Studio is a lightweight, browser-based mind mapping tool rebuilt in this repository with the interaction model inspired by the public XMind GitHub project, which highlights mind maps, fishbone diagrams, tree diagrams, org charts, logic charts, and spreadsheet-like brainstorming workflows.

## What it includes

- Editable central topic with balanced left/right branches.
- Add child topics, add sibling topics, delete branches, and navigate the map with the keyboard.
- Topic inspector for title, notes, and color accents.
- JSON export/import so maps can be saved and reopened without a backend.
- Responsive split layout with a glassmorphism-inspired control sidebar and a large brainstorming canvas.

## Run locally

This project is dependency-free. Open `index.html` directly in a browser, or serve the repository root with any static file server.

Examples:

```bash
python3 -m http.server 4173
# then open http://localhost:4173
```

## Suggested next steps

If you want to keep evolving it toward a more complete XMind-like product, the next practical additions would be:

1. Multiple diagram modes such as fishbone and org chart layouts.
2. Drag-and-drop node positioning with pan/zoom support.
3. Rich text, icons, attachments, and task/progress markers.
4. Real-time collaboration backed by a database or CRDT layer.
5. Export to PNG, PDF, and presentation formats.
