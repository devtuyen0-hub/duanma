import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();

const requiredRootDocs = [
  "docs/ARCHITECTURE.md",
  "docs/PROGRESS.md",
  "docs/DATABASE.md",
  "docs/CHANGELOG.md",
];

const requiredFeatureMarkers = [
  "Trạng thái:",
  "Cập nhật lần cuối:",
  "## 1.",
  "## 2.",
  "## 3.",
  "## 4.",
];

const errors = [];

for (const relPath of requiredRootDocs) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath) || fs.readFileSync(fullPath, "utf8").trim().length === 0) {
    errors.push(`Thiếu hoặc rỗng tài liệu tổng thể: ${relPath}`);
  }
}

function checkFeatureDoc(dirPath, label) {
  const docPath = path.join(dirPath, "FEATURE.md");
  if (!fs.existsSync(docPath)) {
    errors.push(`Thiếu FEATURE.md trong ${label}`);
    return;
  }
  const content = fs.readFileSync(docPath, "utf8");
  for (const marker of requiredFeatureMarkers) {
    if (!content.includes(marker)) {
      errors.push(`${label}/FEATURE.md thiếu mục bắt buộc: "${marker}"`);
    }
  }
}

const featuresRoot = path.join(rootDir, "apps/web/src/features");
if (fs.existsSync(featuresRoot)) {
  const entries = fs.readdirSync(featuresRoot, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      checkFeatureDoc(path.join(featuresRoot, entry.name), `apps/web/src/features/${entry.name}`);
    }
  }
}

const engineDir = path.join(rootDir, "packages/chibi-engine");
if (fs.existsSync(engineDir)) {
  checkFeatureDoc(engineDir, "packages/chibi-engine");
}

if (errors.length > 0) {
  console.error("❌ Living Docs Check FAILED:");
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log("✅ Living Docs Check PASSED: Tất cả tài liệu tổng thể và FEATURE.md đều hợp lệ.");
