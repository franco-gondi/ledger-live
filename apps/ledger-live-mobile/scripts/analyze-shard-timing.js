/* eslint-disable no-console */
import fs from "fs";
import path from "path";

const baseDir = path.resolve(path.dirname(new URL(import.meta.url).pathname));

/**
 * Recursively searches through directories to find all .spec.ts test files
 * @param {string} dir - The directory to search in
 * @returns {string[]} An array of full paths to test files
 */
function findTestFiles(dir) {
  let results = [];
  try {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results = results.concat(findTestFiles(fullPath));
      } else if (entry.name.endsWith(".spec.ts")) {
        results.push(fullPath);
      }
    }
  } catch (e) {
    console.error("[analyze-shard-timing] Error reading directory:", dir, e);
  }
  return results;
}

/**
 * Loads timing data from cache file if available
 * @param {string} platform - Platform (ios or android)
 * @param {string} testRootDir - Test root directory
 * @returns {Object} Timing data or empty object if not available
 */
function loadTimingData(platform, testRootDir) {
  try {
    const timingFile = path.join(testRootDir, "artifacts", `e2e-test-results-${platform}.json`);
    if (fs.existsSync(timingFile)) {
      const timingData = JSON.parse(fs.readFileSync(timingFile, "utf8"));
      console.error(`[analyze-shard-timing] Loaded timing data from ${timingFile}`);

      // Convert Jest test results array to object format expected by the script
      if (timingData.testResults && Array.isArray(timingData.testResults)) {
        const convertedTestResults = {};
        for (const testResult of timingData.testResults) {
          if (testResult.name) {
            // Extract filename from the full path
            const fileName = path.basename(testResult.name, ".spec.ts");
            convertedTestResults[fileName] = {
              duration:
                testResult.endTime && testResult.startTime
                  ? testResult.endTime - testResult.startTime
                  : 0,
            };
          }
        }
        return { ...timingData, testResults: convertedTestResults };
      }

      return timingData;
    }
  } catch (e) {
    console.error(`[analyze-shard-timing] Error loading timing data:`, e);
  }
  return {};
}

/**
 * Distributes test files into shards based on timing data
 * @param {string[]} files - Array of test file paths
 * @param {Object} timingData - Timing data from previous runs
 * @param {number} shardTotal - Total number of shards
 * @returns {Array} Array of shards with their files and total duration
 */
function distributeFilesByTiming(files, timingData, shardTotal) {
  if (!timingData.testResults || Object.keys(timingData.testResults).length === 0) {
    // No timing data available, use simple round-robin distribution
    const filesPerShard = Math.ceil(files.length / shardTotal);
    const shards = Array.from({ length: shardTotal }, () => []);

    for (let i = 0; i < files.length; i++) {
      const shardIndex = i % shardTotal;
      shards[shardIndex].push(files[i]);
    }

    return shards.map(shard => ({ files: shard, totalDuration: 0 }));
  }

  // Sort files by estimated duration (from timing data)
  const filesWithTiming = files.map(file => {
    const fileName = path.basename(file, ".spec.ts");
    const timing = timingData.testResults[fileName] || { duration: 0 };
    return { file, duration: timing.duration || 0 };
  });

  // Sort by duration (longest first for better load balancing)
  filesWithTiming.sort((a, b) => b.duration - a.duration);

  // Distribute files across shards using greedy approach for optimal load balancing
  const shards = Array.from({ length: shardTotal }, () => ({ files: [], totalDuration: 0 }));

  console.log(">>",shards);
  for (const { file, duration } of filesWithTiming) {
    // Find shard with minimum total time
    let minShardIndex = 0;
    let minTotalTime = Infinity;


    for (let i = 0; i < shardTotal; i++) {
      if (shards[i].totalDuration < minTotalTime) {
        console.log(">>shards[i].totalDuration",i, " >> ", shards[i].totalDuration);
        minTotalTime = shards[i].totalDuration;
        minShardIndex = i;
      }
    }

    console.log(">>minShardIndex", minShardIndex, " >> ", minTotalTime);

    // Add file to the shard with minimum total time
    shards[minShardIndex].files.push(file);
    shards[minShardIndex].totalDuration += duration;
  }

  return shards;
}

/**
 * Analyzes timing distribution for different shard configurations
 */
function analyzeShardTiming() {
  const testRootDir = "e2e/mobile";
  const platform = "ios";
  const files = findTestFiles(testRootDir);
  const timingData = loadTimingData(platform, testRootDir);

  console.log(`\n=== Shard Timing Analysis ===`);
  console.log(`Total test files: ${files.length}`);
  console.log(
    `Timing data available: ${Object.keys(timingData.testResults || {}).length > 0 ? "Yes" : "No"}\n`,
  );

  const shardConfigs = [3, 6, 12];

  for (const shardTotal of shardConfigs) {
    console.log(`\n--- ${shardTotal} Shards ---`);
    const shards = distributeFilesByTiming(files, timingData, shardTotal);

    let totalDuration = 0;
    let minDuration = Infinity;
    let maxDuration = 0;

    shards.forEach((shard, index) => {
      const duration = shard.totalDuration;
      const fileCount = shard.files.length;
      totalDuration += duration;
      minDuration = Math.min(minDuration, duration);
      maxDuration = Math.max(maxDuration, duration);

      console.log(
        `Shard ${index + 1}: ${fileCount} files, ${duration}ms (${(duration / 1000).toFixed(1)}s)`,
      );
    });

    const avgDuration = totalDuration / shardTotal;
    const imbalance = (((maxDuration - minDuration) / avgDuration) * 100).toFixed(1);

    console.log(`\nSummary:`);
    console.log(`  Total duration: ${totalDuration}ms (${(totalDuration / 1000).toFixed(1)}s)`);
    console.log(
      `  Average per shard: ${avgDuration.toFixed(0)}ms (${(avgDuration / 1000).toFixed(1)}s)`,
    );
    console.log(`  Min shard: ${minDuration}ms (${(minDuration / 1000).toFixed(1)}s)`);
    console.log(`  Max shard: ${maxDuration}ms (${(maxDuration / 1000).toFixed(1)}s)`);
    console.log(`  Load imbalance: ${imbalance}%`);
  }
}

analyzeShardTiming();
