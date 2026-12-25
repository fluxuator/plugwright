// @vitest-environment jsdom
/* eslint-disable testing-library/no-node-access, testing-library/no-container -- the open state of a details element has no role query */

import { render, screen } from '@testing-library/preact'

import { JsonTree } from './json-tree.tsx'

describe('JsonTree', () => {
  it('shows a primitive value with its label and quotes strings', () => {
    render(<JsonTree value="admin" label="role" />)

    expect(screen.getByText('role:')).toBeInTheDocument()
    expect(screen.getByText('"admin"')).toBeInTheDocument()
  })

  it('shows an object as a disclosure with its entry count', () => {
    render(<JsonTree value={{ a: 1, b: true }} label="claims" />)

    expect(screen.getByText('{2}')).toBeInTheDocument()
    expect(screen.getByText('a:')).toBeInTheDocument()
    expect(screen.getByText('true')).toBeInTheDocument()
  })

  it('shows an array with its index labels and length', () => {
    render(<JsonTree value={['x', 'y', 'z']} />)

    expect(screen.getByText('[3]')).toBeInTheDocument()
    expect(screen.getByText('2:')).toBeInTheDocument()
  })

  it('renders text as text, never as markup', () => {
    render(<JsonTree value="<img src=x onerror=alert(1)>" />)

    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByText('"<img src=x onerror=alert(1)>"')).toBeInTheDocument()
  })

  it('opens the first two levels and keeps deeper ones closed', () => {
    const { container } = render(
      <JsonTree
        value={{
          a: {
            b: {
              c: 1,
            },
          },
        }}
      />
    )
    const nodes = container.querySelectorAll('details')

    expect(nodes[0]).toHaveAttribute('open')
    expect(nodes[1]).toHaveAttribute('open')
    expect(nodes[2]).not.toHaveAttribute('open')
  })
})
