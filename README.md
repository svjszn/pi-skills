# Pi Skills

Browse installed skills, toggle their availability and install skills from skills.sh in stock Pi.

- Open `/skills` for the installed list. Type to filter, use the arrows to select and press Enter to preview. Space enables or disables an installed skill through Pi's settings. Close the screen to reload changes.
- Press Tab for search or open `/skills <query>`. Search sends your query to skills.sh. Preview and installation contact GitHub.
- Press Enter on a result to inspect it. Review its source and instructions. In the preview, Tab changes the destination and Enter installs. Project installation requires a trusted project.
- Use Esc to return or cancel. Outside the terminal UI the command lists active skills or search results without installing anything.

Project skills live under `.pi/skills` and global skills under `<agent-dir>/skills`. Existing skills are never replaced. The installer checks files against the previewed revision and does not run bundled scripts. Only install skills from sources you trust. Removing Pi Skills leaves installed skills and native filters in place.

## Installation

With Pi installed, run the following command.

~~~sh
pi install git:github.com/svjszn/pi-skills
~~~

Restart Pi or run `/reload`. To uninstall, run `pi remove git:github.com/svjszn/pi-skills`.

## Development

Use Node.js 22.19.0 or later. Pi loads the TypeScript entry point directly. The tests exercise the compiled output.

~~~sh
npm ci
npm run check
npm test
~~~
