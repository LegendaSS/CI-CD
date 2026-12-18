import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, describe, expect, it } from 'vitest'
import { App } from './main.jsx'

afterEach(cleanup)

describe('Focus dashboard', () => {
  it('shows the initial tasks and completion progress', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Сьогоднішні завдання' })).toBeInTheDocument()
    expect(screen.getByText('1 із 4 завдань')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Позначити «Переглянути макети головної» завершеним' })).toBeInTheDocument()
  })

  it('updates progress when a task is completed', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Позначити «Переглянути макети головної» завершеним' }))

    expect(screen.getByText('2 із 4 завдань')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Позначити «Переглянути макети головної» незавершеним' })).toBeInTheDocument()
  })

  it('adds a trimmed task to the list', () => {
    render(<App />)
    const input = screen.getByRole('textbox', { name: 'Нове завдання' })

    fireEvent.change(input, { target: { value: '  Написати тести  ' } })
    fireEvent.submit(input.closest('form'))

    expect(screen.getByText('Написати тести')).toBeInTheDocument()
    expect(screen.getByText('1 із 5 завдань')).toBeInTheDocument()
    expect(input).toHaveValue('')
  })

  it('does not add an empty task', () => {
    render(<App />)

    fireEvent.submit(screen.getByRole('textbox', { name: 'Нове завдання' }).closest('form'))

    expect(screen.getByText('Сьогоднішні завдання')).toBeInTheDocument()
    expect(screen.getByText('1 із 4 завдань')).toBeInTheDocument()
  })
})
