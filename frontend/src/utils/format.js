export const percent = (value) => `${Math.round(Number(value || 0))}%`;

export const dateTime = (value) => (value ? new Date(value).toLocaleString() : "-");
