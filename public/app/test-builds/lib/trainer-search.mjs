// Index the trainer's own identifiers, not prose that might name excluded variants.
const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function trainerSearchIndex(trainer) {
  const labels = [trainer.title, trainer.category, trainer.id, ...(trainer.searchAliases ?? [])];
  return {words: normalize(labels.join(' ')), compact: labels.map(label => normalize(label).replaceAll(' ', ''))};
}

export function matchesTrainer(index, query) {
  const normalized = normalize(query);
  if (!normalized) return true;
  const terms = normalized.split(' ');
  return terms.every(term => index.words.includes(term)) ||
    index.compact.some(label => label.includes(terms.join('')));
}
