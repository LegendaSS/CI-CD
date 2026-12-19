async function request(path, options) {
  const response = await fetch(path, options)
  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.error ?? 'Не вдалося виконати запит')
  }

  return result
}

export function getTasks() {
  return request('/api/tasks')
}

export function createTask(title) {
  return request('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
}

export function updateTask(id, done) {
  return request(`/api/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ done }),
  })
}
