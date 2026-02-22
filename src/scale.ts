import sharp from "sharp";
import * as fs from "fs";
import * as path from "path";

const SUPPORTED_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".bmp",
  ".gif",
  ".webp",
]);

async function scaleImage(
  inputPath: string,
  scale: number,
  outputDir: string,
): Promise<void> {
  const image = sharp(inputPath);
  const metadata = await image.metadata();

  const width = metadata.width;
  const height = metadata.height;

  if (!width || !height) {
    throw new Error(`Cannot read dimensions from: ${inputPath}`);
  }

  const newWidth = Math.round(width * scale);
  const newHeight = Math.round(height * scale);

  const baseName = path.basename(inputPath, path.extname(inputPath));
  const outputFileName = `${baseName}_x${scale}.png`;
  const outputPath = path.join(outputDir, outputFileName);

  await image
    .resize(newWidth, newHeight, {
      kernel: sharp.kernel.nearest, // Nearest Neighbor — no interpolation, no smoothing
      fit: "fill",
    })
    .png()
    .toFile(outputPath);

  console.log(
    `  ${path.basename(inputPath)} (${width}x${height}) -> ${outputFileName} (${newWidth}x${newHeight})`,
  );
}

async function processInput(
  input: string,
  scale: number,
  outputDir: string,
): Promise<void> {
  const stat = fs.statSync(input);

  if (stat.isDirectory()) {
    const entries = fs.readdirSync(input);
    const images = entries.filter((e) =>
      SUPPORTED_EXTENSIONS.has(path.extname(e).toLowerCase()),
    );

    if (images.length === 0) {
      console.log(`No supported images found in: ${input}`);
      return;
    }

    console.log(
      `Scaling ${images.length} image(s) from "${input}" at ${scale}x...`,
    );
    fs.mkdirSync(outputDir, { recursive: true });

    for (const img of images) {
      await scaleImage(path.join(input, img), scale, outputDir);
    }
  } else {
    const ext = path.extname(input).toLowerCase();
    if (!SUPPORTED_EXTENSIONS.has(ext)) {
      console.error(`Unsupported file type: ${ext}`);
      process.exit(1);
    }

    console.log(`Scaling "${path.basename(input)}" at ${scale}x...`);
    fs.mkdirSync(outputDir, { recursive: true });
    await scaleImage(input, scale, outputDir);
  }

  console.log(`Done. Output saved to: ${path.resolve(outputDir)}`);
}

function printHelp(): void {
  console.log(`
Usage:
  npx ts-node src/scale.ts <input> [scale] [--output <dir>]

Arguments:
  input         Path to an image file or a folder of images
  scale         Scale multiplier (default: 2)

Options:
  --output, -o  Output directory (default: ./output)
  --help, -h    Show this help message

Examples:
  npx ts-node src/scale.ts sprite.png
  npx ts-node src/scale.ts sprite.png 4
  npx ts-node src/scale.ts ./sprites 3 --output ./scaled
`);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    printHelp();
    process.exit(0);
  }

  let input = "";
  let scale = 2;
  let outputDir = "./output";

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--output" || arg === "-o") {
      outputDir = args[++i] ?? "./output";
    } else if (!input) {
      input = arg;
    } else if (!isNaN(Number(arg))) {
      scale = Number(arg);
    }
  }

  if (!input) {
    console.error("Error: No input path provided.");
    printHelp();
    process.exit(1);
  }

  if (!fs.existsSync(input)) {
    console.error(`Error: Path not found: ${input}`);
    process.exit(1);
  }

  if (scale <= 0) {
    console.error("Error: Scale must be a positive number.");
    process.exit(1);
  }

  await processInput(input, scale, outputDir);
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
