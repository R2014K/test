const fs = require('fs');
const path = require('path');
const { parse } = require('jsonc');
const minimist = require('minimist');
// import * as fs from 'fs';
// import * as path from 'path';
// import { parse } from 'jsonc-parser';
// import minimist from 'minimist';

// Function to read JSONC file and write the parsed JSON to a new file
function compileJsoncToJson(inputFilePath, outputFilePath){
  // Read the JSONC file
  const jsoncContent = fs.readFileSync(inputFilePath, 'utf8');

  try {
    // Parse the JSONC content to JSON
    const jsonContent = parse(jsoncContent);

    // Convert JSON object to string
    const jsonString = JSON.stringify(jsonContent, null, 2);

    // Write the JSON string to the output file
    fs.writeFileSync(outputFilePath, jsonString, 'utf8');

 } catch (err) {
    return;
  }
}

// Function to convert all .jsonc files in the specified input folder to the output folder
function convertAllJsoncInFolder(inputDir, outputDir){
  // Ensure the output directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Read all files in the input directory
  fs.readdirSync(inputDir, {
      withFileTypes: true
    }).forEach(file => {
    if (path.extname(file.name) === '.jsonc') {
      const inputFilePath = `${inputDir}/${file.name}`; // path.join(inputDir, file);
      const outputFilePath = `${outputDir}/${path.basename(file.name, '.jsonc')}.json`; //path.join(outputDir, path.basename(file, '.jsonc') + '.json');

      // Compile each JSONC file to JSON
      compileJsoncToJson(inputFilePath, outputFilePath);
    } else if (file.isDirectory()) {
      convertAllJsoncInFolder(`${inputDir}/${file.name}`, `${outputDir}/${file.name}`);
    }
  });
}

// Parse command-line arguments
const args = minimist(process.argv.slice(2));

// Get input and output directories from arguments
const inputDir = args.input || args.i;
const outputDir = args.output || args.o;

if (!inputDir) {
    console.error(`--input/-i directory is not provided`);
    return 1;
}
if (!outputDir) {
    console.error(`--output/-o directory is not provided`);
    return 1;
}

// Convert all .jsonc files in the specified input folder
convertAllJsoncInFolder(inputDir, outputDir);

