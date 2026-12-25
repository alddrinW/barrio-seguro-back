// Lógica pura de filtros. Un campo de filtro es:
// { key, label, type: 'select' | 'checkboxes' | 'text' | 'date', options?: [{ value, label }] }

export function emptyFilters(fields) {
  return Object.fromEntries(fields.map((field) => [field.key, field.type === 'checkboxes' ? [] : '']));
}

function optionLabel(field, value) {
  return field.options?.find((option) => option.value === value)?.label ?? value;
}

// Un chip por cada valor activo: { key, value, label }.
export function activeChips(filters, fields) {
  const chips = [];
  for (const field of fields) {
    const current = filters[field.key];
    if (Array.isArray(current)) {
      current.forEach((value) => chips.push({ key: field.key, value, label: `${field.label}: ${optionLabel(field, value)}` }));
    } else if (current) {
      chips.push({ key: field.key, value: current, label: `${field.label}: ${optionLabel(field, current)}` });
    }
  }
  return chips;
}

export function removeFilterValue(filters, key, value) {
  const current = filters[key];
  return { ...filters, [key]: Array.isArray(current) ? current.filter((item) => item !== value) : '' };
}

export function countActiveFilters(filters, fields) {
  return activeChips(filters, fields).length;
}

export function toggleValue(list, value) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

// Texto sin tildes y en minúsculas, para buscar.
export function normalizeText(value) {
  return String(value ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export function matchesQuery(query, ...values) {
  const term = normalizeText(query);
  if (!term) return true;
  return normalizeText(values.join(' ')).includes(term);
}
