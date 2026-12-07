# Engel Bellita Portfolio

Personal portfolio website that lists my projects and links to each one.

Built with plain HTML and CSS, with no build step, so it deploys as a static site on Vercel.

## Files

- `index.html`: page content, including the project list
- `styles.css`: styles
- `favicon.svg`: site icon

## Adding or updating a project

Each project is an `<li class="project">` in `index.html`.

- When a project gets a live site, change its `project-link` `href` to the live URL, change the status to `<span class="status status-live">Live</span>`, and add a `secondary-link` to the source code (see the "First Website" card for an example).
- Push to `main` and Vercel redeploys automatically.

## Run locally

Open `index.html` in a browser.
