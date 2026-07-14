import fs from 'fs';
import path from 'path';

// This script processes the ASER CSV dataset and generates a comprehensive JSON file for the React application.
// It extracts all meaningful dimensions to support the School Risk Explorer workspace.

const csvFilePath = path.join(process.cwd(), 'aser_combined_final.csv');
const jsonFilePath = path.join(process.cwd(), 'src', 'data', 'full_aser.json');

console.log('Reading CSV file from:', csvFilePath);

const csvData = fs.readFileSync(csvFilePath, 'utf8');
const lines = csvData.trim().split('\n');
const _headers = lines[0].split(','); // column names documented in the comment below

// Map of CSV columns:
// report_year(0), report_type(1), state(2), grade(3), gender(4), school_type(5), assessment_type(6), skill_level(7), percentage(8), sample_size(9), area_type(10), source(11)

const data = [];

// To keep the JSON payload manageable for the prototype while still being comprehensive,
// we will filter for the most relevant subset: Rural areas (standard ASER), All Genders, All School Types.
// We will capture all Grades, States, Years, Assessment Types and Skill Levels.

for (let i = 1; i < lines.length; i++) {
  const line = lines[i];
  if (!line) continue;
  
  // Basic CSV split, ignoring commas inside quotes if any exist (though this dataset usually has quotes only in the source column at the end)
  const cols = line.split(','); 
  
  const year = cols[0];
  const state = cols[2];
  const grade = cols[3];
  const gender = cols[4];
  const schoolType = cols[5];
  const assessment = cols[6]; // Reading, Arithmetic, English
  const skill = cols[7];
  const percentageStr = cols[8];
  
  // Skip rows with no valid percentage data
  if (!percentageStr || percentageStr === '' || percentageStr === 'NA') {
    continue;
  }
  
  const percentage = parseFloat(percentageStr);
  if (isNaN(percentage)) continue;

  // We are primarily interested in aggregate "All" subsets for the District Level View
  // unless we want to show gender/school type gaps. To keep performance high, we include them all.
  
  // Generating a unique ID for React keys
  const id = `\${state}-\${year}-\${grade}-\${assessment}-\${skill.replace(/\\s+/g, '')}-\${i}`;

  data.push({
    id,
    year,
    state,
    grade,
    gender,
    schoolType,
    assessment,
    skillLevel: skill,
    percentage
  });
}

// Write the full dataset
fs.writeFileSync(jsonFilePath, JSON.stringify(data, null, 2));

console.log(`Successfully generated full_aser.json with \${data.length} records.`);
