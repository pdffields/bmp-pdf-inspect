# bmp-pdf-inspect

Zero-dependency MIT-licensed Node.js CLI that parses Windows `.bmp` (BITMAPFILEHEADER + BITMAPINFOHEADER) headers offline to verify width, height, bit depth (1/4/8/24/32 bpp), compression code, embedded DPI, and uncompressed memory footprint before converting bitmaps to PDF.

Need a browser-local BMP to PDF converter that runs completely inside browser RAM with 0 KB uploaded? Open [PDFFields BMP to PDF](https://www.pdffields.com/bmp-to-pdf).

## Usage

```bash
node bmp-pdf-inspect/cli.mjs scan-01.bmp
node bmp-pdf-inspect/cli.mjs scan-01.bmp --json
```

## Run Tests

```bash
node --test test.mjs
```

## License

MIT License. Built by [PDFFields](https://www.pdffields.com/).
