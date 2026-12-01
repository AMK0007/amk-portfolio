# Schema Scout

By **Ahmed Mustafa Khokhar (AMK)** · [Live demo](https://ahmed-khokhar-studio.ahmedmustafa5132021.chatgpt.site/projects/schema-scout/)

Profile a CSV and review proposed field mappings.

## Run

Open index.html in a browser. All scripts and styles are included. There are no dependencies, credentials or external services. Files are processed in memory and refreshing restores the sample. Maximum combined import size is 2 MB.

## Demo walkthrough

Open the sample export. Inspect the impossible posting date and the pending amount. See the missing department, choose whether to map the region tag, and export the decisions as JSON.

## Implementation

Header aliases propose matches. Type checks separately count invalid and blank values. The reviewer can reassign or skip fields. Duplicate target assignments block export. Quality findings remain in the exported JSON for downstream review.

## Design boundaries

The schema targets five fields. Suggestions are deterministic and extensible via the rules in core.js. The tool describes quality issues without correcting source data.

## Verify

Run `node --test test.cjs` from this folder with Node.js 18 or later.

All bundled datasets are fictional and were created for this independent showcase.
