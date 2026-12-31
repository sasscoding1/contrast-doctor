# Contrast doctor

Pale grey prices, white words on a yellow button, a hint you can hardly see: it looks fine at a desk and disappears on a phone outside. This script measures the contrast of every text on the page and suggests the nearest colour that is readable.

**Try it:** https://codepen.io/shoron-wordpress-shopify-developer/pen/VYWZgEq

## Use it on your page

1. Open the page in Chrome or Edge and press `F12`.
2. Copy [`contrast-doctor.js`](contrast-doctor.js), paste it into the **Console** and press Enter.
3. Run:

```js
contrastDoctor.check()
```

You get a table with the element, its text, the contrast now, the contrast it needs, and a colour. It changes nothing on the page and sends nothing anywhere.

To compare two colours yourself:

```js
contrastDoctor.ratio("#ffffff", "#ffb52e")
```

## What it measures

- The contrast formula and limits come from WCAG 2, level AA: 4.5 for normal text, 3 for large text (24px, or 18.66px bold).
- See-through colours and `opacity` are painted the way the browser does it, parent by parent.
- Placeholders are checked too.
- Disabled controls are left out, as in WCAG.

The suggestion darkens or lightens your own colour step by step and stops at the first one that passes. It is the smallest change, not always the prettiest one. For a button, changing the background may look better.

## Limits

- Text on a photo or gradient can't be judged this way. The script lists it, so you can look yourself.
- It sees the parents of a text, not another element that happens to lie behind it.
- It checks the page as it is now. Hover colours, menus and popups have to be open.
- Passing this check does not make a whole page accessible.
- The sunlight in the demo is a white layer, not a real measurement.
- Checked in a Chromium browser only.

## Tests

[`test.html`](test.html) has 17 checks with known contrast values, among them the two greys right above and below the limit. It also applies each suggested colour and measures again. Serve the folder with any local web server and open it.

See also: [form-doctor](https://github.com/sasscoding1/form-doctor), for forms on a phone.

Made by [Sheikh Abu Sufian Shoron](https://github.com/sasscoding1), WordPress and Shopify developer at [Thecodude](https://thecodude.com/). Built with help from an AI coding assistant.
