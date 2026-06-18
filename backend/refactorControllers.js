import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "src", "controllers");
const files = fs.readdirSync(dir);

for (const file of files) {
  if (!file.endsWith(".js")) continue;
  
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, "utf-8");

  // Add import if not exists
  if (!content.includes('import { success } from "../utils/responseFormat.js"')) {
    content = 'import { success } from "../utils/responseFormat.js";\n' + content;
  }

  // Replace res.status(201).json(X) with return success(res, X, "Success", 201)
  content = content.replace(/res\.status\(201\)\.json\((.*?)\);/g, 'return success(res, $1, "Created", 201);');
  
  // Replace res.json(X) with return success(res, X)
  content = content.replace(/res\.json\((.*?)\);/g, 'return success(res, $1);');
  
  // Replace res.status(204).send() with return res.status(204).send() (just to ensure returns are consistent, optional)
  content = content.replace(/res\.status\(204\)\.send\(\);/g, 'return res.status(204).send();');

  fs.writeFileSync(filePath, content);
}
console.log("Controllers refactored successfully.");
