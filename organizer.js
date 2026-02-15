import fs from "fs";
import path from "path";
import chalk from "chalk";
import inquirer from "inquirer";

const config = JSON.parse(fs.readFileSync("config.json", "utf-8"));
const createdFolders = new Set();

function ensureDir(dirPath, dryRun) {
    const normalizedPath = path.resolve(dirPath);

    if (fs.existsSync(normalizedPath) || createdFolders.has(normalizedPath)) return;

    if (dryRun) {
        console.log(chalk.green(`[Dry Run] Would create folder:`) + ` ${chalk.yellow(normalizedPath)}`);
        createdFolders.add(normalizedPath);
    } else {
        fs.mkdirSync(normalizedPath, { recursive: true });
        console.log(chalk.yellow(`Created folder: ${normalizedPath}`));
    }
}

function matchesRule(filename, ext, rule){
    const matchesExtension = rule.extensions.includes(ext);
    if(!matchesExtension) return false;
    if(rule.contains.length === 0) return true;
    return rule.contains.some(word => filename.toLowerCase().includes(word.toLowerCase()));
}

function organize(sourceFolder, rulesToUse, dryRun){
    const files = fs.readdirSync(sourceFolder);
    let movedCount = 0;

    files.forEach(file =>{
        const fullPath = path.join(sourceFolder, file);
        if (!fs.statSync(fullPath).isFile()) return;

        const ext = path.extname(file).toLowerCase();
        const nameWithoutExt = path.basename(file, ext);

        let targetFolder = config.defaultFolder;

        for (const rule of rulesToUse) {
            if (matchesRule(nameWithoutExt, ext, rule)) {
                targetFolder = rule.folderName;
                break;
            }
        }

        const targetPath = path.join(sourceFolder, targetFolder);
        ensureDir(targetPath, dryRun);

        const newPath = path.join(targetPath, file);

        if (dryRun) {
            console.log(chalk.green(`[Dry Run] Would move:`) + ` ${chalk.magenta(file)} → ${chalk.blue(targetFolder)}`);
        } else {
            fs.renameSync(fullPath, newPath);
            console.log(chalk.green(`Moved:`) + ` ${chalk.magenta(file)} → ${chalk.blue(targetFolder)}`);
        }

        movedCount++;
    });

    console.log(chalk.bold.greenBright(`\nDone! ${movedCount} files processed.`));
}

async function main() {
    console.log(chalk.bold.yellow(`
    .-----------------------------------------------.
    |░█▀█░█▀▄░█▀▀░█▀█░█▀█░▀█▀░▀▀█░█▀▀░█▀▄░░░░▀▀█░█▀▀|
    |░█░█░█▀▄░█░█░█▀█░█░█░░█░░▄▀░░█▀▀░█▀▄░░░░░░█░▀▀█|
    |░▀▀▀░▀░▀░▀▀▀░▀░▀░▀░▀░▀▀▀░▀▀▀░▀▀▀░▀░▀░▀░░▀▀░░▀▀▀|
    '-----------------------------------------------'`));

    const { sourceFolder } = await inquirer.prompt([
        {
            type: "input",
            name: "sourceFolder",
            message: "Enter the path of the folder to organize:",
            default: config.sourceFolder
        }
    ]);

    const { dryRun } = await inquirer.prompt([
        {
            type: "confirm",
            name: "dryRun",
            message: "Dry run? (just simulate moves)",
            default: true
        }
    ]);

    const { rulesToApply } = await inquirer.prompt([
        {
            type: "checkbox",
            name: "rulesToApply",
            message: "Select which rules to apply:",
            choices: config.rules.map(r => ({ name: r.folderName, value: r })),
            default: config.rules
        }
    ]);

    organize(sourceFolder, rulesToApply, dryRun);
}

main();