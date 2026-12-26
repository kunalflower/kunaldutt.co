# Kunal's portfolio projects, as markdown

Draft repo layout for the Framer "Github Collections Sync" plugin. Each project is one
markdown file. The top part between the --- lines (frontmatter) holds the fields; the
writing below it becomes the page's story.

## Folder layout

    projects/
      translucent-horizons.md      file name = the page address (/projects/translucent-horizons)
      the-painting-system.md
    images/
      translucent-horizons/        photos for that project
      the-painting-system/

## Fields (same key in every file)

| Key | Framer field type | What it holds |
|---|---|---|
| title | Text | Project name |
| lead | Text | One or two sentences under the title |
| year | Text | Year |
| institution | Text | School or organization |
| role | Text | Your role |
| format | Text | What it is (painting, machine, app...) |
| tools | Text | Tools used |
| materials | Text | Materials |
| date | Date | Sort date, YYYY-MM-DD |
| order | Number | Card order |
| featured | Boolean | true or false |
| color | Color | Project ink color, hex like "#019AD7" |
| background | Color | Optional page tint, hex |
| cover | Image | Card and hero photo, path inside images/ |
| hero_video | Link | Optional video link |
| photo_style | Text | grid, collage, circles or slideshow |
| motion | Text | none, drift, bubble-spin or spin-in |
| photo_01 ... photo_08 | Image | Photos for the photo section, in order |
| caption_01 ... caption_08 | Text | Optional caption for each photo |
| ideas | Formatted text | Optional notes that open and close |
| (body) | Formatted text | The story: headings, paragraphs, photos |

Photo paths are relative to the .md file (../images/...). The plugin uploads them to Framer.
Write lists of words (like tools) as one line of text, since the plugin has no list fields.
