# T-Scope

English | [Japanese](README.md)

A log viewer for RoboCup Rescue Simulation (RRS). Play back simulation logs in your browser and see what the rescue agents do and how the civilians are doing.

Built on [SimScope](https://github.com/shima004/SimScope), with **added views that make the rescue activity easy to follow, even for first-time viewers**. All of SimScope's features (step control, timeline, communication channels, info panel, and so on) remain available.

## Public page

Use it directly in your browser. No installation is needed.

<https://tomiyuki03.github.io/T-Scope/>

- Tested with: Google Chrome, Safari (on Mac)
- On the public page, you **open a log file from your computer and play it back**. Real-time (TCP) connection is not available, because it needs a relay server.

## How to use

1. Open the page.
2. In the control panel at the top left, open a log with the "log file" button (`7z tgz tar.gz xz log`).
3. When loading finishes, the **introduction screen** (10 slides) appears. Read it, then press "Start". (The "説明" button on the left edge reopens it at any time.)
4. Press ▶ to play the log. Use the slider and buttons to move through steps.
5. Click an agent or a civilian on the map to open a **detail view that follows it** on the right.

## Main features added in T-Scope

- **Speech bubbles for active agents**: dashed = on the way, solid = working, with an icon for what they are doing.
- **Civilian status**: a ring around a civilian shows health, a stretcher mark shows who is waiting for transport, and buildings with buried people are tinted.
- **Rescue results panel**: the number of civilians waiting for transport, transported, evacuated on their own, and dead.
- **Detail view**: zooms in on the selected target and follows it. It also shows a **flow bar** (the stages it has been through; click to jump to that moment) and **other agents handling the same target** (who dug out, who carried).
- **Carry-destination line**, a **legend** at the bottom left, and an **introduction** before playback.

### Display settings

The "表示設定" (display settings) button on the left edge opens these groups:

- **Layers**: show or hide civilians, ambulances, fire brigades, civil engineering (police) teams, buildings, blockades, refuges, paths, and rescue targets by type.
- **一般向けの表示 (views for general viewers)**: switch the views added in T-Scope on or off one by one, or all at once. **Turning all off gives the original SimScope view.**
- **Panels**: hide the civilian status, communication channel, and idle agents panels one by one.

These settings reset to their defaults (all on, panels shown) when you reload the page.

Note: some of the views added in T-Scope (such as the display settings and the introduction) are currently available in Japanese only.

## Run from source

```sh
npm install
npm run dev
```

Open the URL shown in the terminal (by default <http://localhost:5173>). `npm` 11.10.0 or later is required (see `engines` in `package.json`).

### Real-time connection (when a kernel is running)

On a page started from source, you can connect to a running kernel over TCP and watch in real time (for developers).

1. Enter the kernel's host and port in "TCP サーバー" in the control panel (default: `localhost` / `27931`).
2. Press the connect button.

## URL parameters

Add them to the URL to set the startup behavior. They can be combined.

| Parameter | Example | Description |
| --- | --- | --- |
| `autoload` | `?autoload=https://example.com/log.7z` | URL of a log to load automatically at startup. On the public page, only `https` URLs on hosts that allow cross-origin requests (CORS) work |
| `step` | `&step=60` | Use with `autoload`. The step to open after loading |
| `url` | `?url=https://example.com/log.7z` | Like `autoload`, loads a log from a URL at startup (inherited from SimScope; `step` does not apply). You can also load from the URL field in the control panel |
| `view` | `?view=original` | `original` starts with all of "views for general viewers" off (the original SimScope view) |
| `lang` | `?lang=en` | Display language (`ja` or `en`) |
| `host`, `port` | `?host=192.168.1.10&port=27931` | TCP connection target (on a page started from source) |
| `team`, `map` | `?team=TeamName&map=Tokyo` | Team name and map name shown on the screen |

## Acknowledgements and License

This repository is a fork of [shima004/SimScope](https://github.com/shima004/SimScope) (MIT License), forked with the author's permission and extended for research purposes.
See [LICENSE](LICENSE) for the license.
