import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './main.jsx'

const api = vi.hoisted(() => ({
  createTask: vi.fn(),
  getTasks: vi.fn(),
  updateTask: vi.fn(),
}))

vi.mock('./api.js', () => api)

afterEach(cleanup)

beforeEach(() => {
  api.createTask.mockReset()
  api.getTasks.mockReset()
  api.updateTask.mockReset()
  api.getTasks.mockResolvedValue([
    { id: 1, title: 'Завершити онбординг', category: 'Product', done: true },
    { id: 2, title: 'Переглянути макети головної', category: 'Design', done: false },
    { id: 3, title: 'Підготувати план спринту', category: 'Planning', done: false },
    { id: 4, title: 'Записати щоденний прогрес', category: 'Personal', done: false },
  ])
})

describe('Focus dashboard', () => {
  it('shows tasks loaded from the API and their completion progress', async () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Сьогоднішні завдання' })).toBeInTheDocument()
    expect(await screen.findByText('1 із 4 завдань')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Позначити «Переглянути макети головної» завершеним' })).toBeInTheDocument()
  })

  it('updates progress when a task is completed', async () => {
    render(<App />)

    const task = await screen.findByRole('button', {
      name: 'Позначити «Переглянути макети головної» завершеним',
    })
    api.updateTask.mockResolvedValue({
      id: 2,
      title: 'Переглянути макети головної',
      category: 'Design',
      done: true,
    })
    fireEvent.click(task)

    expect(await screen.findByText('2 із 4 завдань')).toBeInTheDocument()
    expect(screen.getByRole('button', {
      name: 'Позначити «Переглянути макети головної» незавершеним',
    })).toBeInTheDocument()
  })

  it('adds a trimmed task through the API', async () => {
    render(<App />)
    const input = screen.getByRole('textbox', { name: 'Нове завдання' })
    await screen.findByText('1 із 4 завдань')

    fireEvent.change(input, { target: { value: '  Написати тести  ' } })
    api.createTask.mockResolvedValue({
      id: 5,
      title: 'Написати тести',
      category: 'Personal',
      done: false,
    })
    fireEvent.submit(input.closest('form'))

    expect(await screen.findByText('Написати тести')).toBeInTheDocument()
    expect(await screen.findByText('1 із 5 завдань')).toBeInTheDocument()
    expect(input).toHaveValue('')
  })

  it('does not add an empty task', async () => {
    render(<App />)
    await screen.findByText('1 із 4 завдань')

    fireEvent.submit(screen.getByRole('textbox', { name: 'Нове завдання' }).closest('form'))

    expect(screen.getByText('Сьогоднішні завдання')).toBeInTheDocument()
    expect(screen.getByText('1 із 4 завдань')).toBeInTheDocument()
    expect(api.createTask).not.toHaveBeenCalled()
  })
})
