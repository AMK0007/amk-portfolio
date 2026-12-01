# Passage

By **Ahmed Mustafa Khokhar (AMK)** · [Live demo](https://ahmed-khokhar-studio.ahmedmustafa5132021.chatgpt.site/projects/passage/)

Inspect ranked source paragraphs for a query without external model services.

## Run

Open index.html in a browser. All scripts and styles are included. There are no dependencies, credentials or external services. Files are processed in memory and refreshing restores the sample. Maximum combined import size is 2 MB.

## Demo walkthrough

Search for “retry policy” in the sample collection. Inspect the first result and its highlighted terms. Import the bundled text files to recreate the sample from disk.

## Implementation

Each paragraph is a document in a BM25 index. The engine uses Unicode-aware tokenization, passage-level document frequency, term frequency saturation (k1 = 1.2), and length normalization (b = 0.75). Results link matched terms to the document name and paragraph number.

## Design boundaries

Matching is lexical, so exact words and variants may rank differently. Scores are relative to the current collection. The UI displays the top 50 passages.

## Verify

Run `node --test test.cjs` from this folder with Node.js 18 or later.

All bundled datasets are fictional and were created for this independent showcase.
