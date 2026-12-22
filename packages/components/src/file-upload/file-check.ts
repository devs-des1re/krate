export function acceptsFile(file: { name: string; type: string }, accept?: string): boolean {
  const rules = (accept || '')
    .toLowerCase()
    .split(',')
    .map((rule) => rule.trim())
    .filter(Boolean);
  if (!rules.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

export function formatBytes(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  while (bytes >= 1024 && i < units.length - 1) {
    bytes /= 1024;
    i++;
  }
  return `${Number(bytes.toFixed(1))} ${units[i]}`;
}

export interface FileRules {
  accept?: string;
  maxSize?: number;
  maxFiles?: number;
}

export function checkFiles(files: File[], held: number, rules: FileRules): { accepted: File[]; errors: string[] } {
  const accepted: File[] = [];
  const errors: string[] = [];
  for (const file of files) {
    if (!acceptsFile(file, rules.accept)) errors.push(`${file.name} is not an accepted file type.`);
    else if (rules.maxSize && file.size > rules.maxSize) errors.push(`${file.name} is larger than ${formatBytes(rules.maxSize)}.`);
    else if (rules.maxFiles && held + accepted.length >= rules.maxFiles) errors.push(`${file.name} was not added. The limit is ${rules.maxFiles} ${rules.maxFiles === 1 ? 'file' : 'files'}.`);
    else accepted.push(file);
  }
  return { accepted, errors };
}
