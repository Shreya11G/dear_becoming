export function formatUserData(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatar: row.avatar || 'teddy',
    customPhoto: row.custom_photo || null,
    diaryTitle: row.diary_title || 'Dear Becoming',
    isAccountVerified: Boolean(row.is_account_verified),
  };
}

export function formatTask(row) {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    scheduleType: row.schedule_type,
    daysOfWeek: Array.isArray(row.days_of_week) ? row.days_of_week : [],
    specificDate: row.specific_date || '',
    isDeleted: Boolean(row.is_deleted),
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : undefined,
  };
}

export function formatTodo(row) {
  return {
    id: row.id,
    text: row.text,
    tag: row.tag,
    done: Boolean(row.done),
    doneDate: row.done_date || null,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : undefined,
  };
}

export function formatDiaryEntry(row) {
  return {
    mood: row.mood || '',
    gratitude: row.gratitude || '',
    highlight: row.highlight || '',
    content: row.content || '',
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : undefined,
  };
}
