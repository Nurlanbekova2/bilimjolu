const fs = require('fs');
const path = require('path');
const { glob } = require('glob');

async function addDynamicExport() {
  // Находим все API route файлы
  const files = await glob('app/api/**/route.ts', { 
    cwd: process.cwd(),
    absolute: true 
  });

  console.log(`Found ${files.length} route files`);
  
  let fixed = 0;
  let skipped = 0;

  for (const file of files) {
    try {
      const content = fs.readFileSync(file, 'utf-8');
      
      // Пропускаем, если уже есть dynamic export
      if (content.includes('export const dynamic')) {
        skipped++;
        continue;
      }

      // Пропускаем, если нет NextRequest
      if (!content.includes('NextRequest')) {
        skipped++;
        continue;
      }

      // Находим первую строку импорта
      const lines = content.split('\n');
      let insertIndex = 0;
      
      // Находим последнюю строку импорта
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].startsWith('import ')) {
          insertIndex = i + 1;
        } else if (lines[i].trim() === '' && insertIndex > 0) {
          // Пустая строка после импортов
          break;
        }
      }

      // Вставляем export const dynamic = 'force-dynamic'
      lines.splice(insertIndex, 0, '', "export const dynamic = 'force-dynamic'");
      
      const newContent = lines.join('\n');
      fs.writeFileSync(file, newContent, 'utf-8');
      
      console.log(`✓ Fixed: ${path.relative(process.cwd(), file)}`);
      fixed++;
      
    } catch (error) {
      console.error(`✗ Error processing ${file}:`, error.message);
    }
  }

  console.log(`\n✅ Fixed ${fixed} files, skipped ${skipped} files`);
}

addDynamicExport().catch(console.error);
