const TYPE_MIN = 3
const OBJECT_MIN = 3
const NESTED_MIN = 2

const isFilledObject = (node) => node?.type === 'ObjectExpression' && node.properties.length > 0

/** An object is hard to read on one line when it is long, holds another object, or is a nested object itself. */
function needsLines(node) {
  if (node.type === 'TSTypeLiteral') {
    return node.members.length >= TYPE_MIN
  }

  const nested = node.parent.type === 'Property' && node.parent.value === node

  return (
    node.properties.length >= (nested ? NESTED_MIN : OBJECT_MIN) ||
    node.properties.some((property) => isFilledObject(property.value))
  )
}

/** Opens the object after its brace. Prettier keeps it open and puts each property on its own line. */
export default {
  meta: {
    type: 'layout',
    fixable: 'whitespace',
    schema: [],
    messages: { expand: 'Put each property of this object on its own line.' },
  },
  create(context) {
    const check = (node) => {
      const brace = context.sourceCode.getFirstToken(node)
      const next = context.sourceCode.getTokenAfter(brace, { includeComments: true })
      // Prettier joins the type of a destructured parameter again when it fits on the line.
      const isParameterType = node.parent.parent?.type === 'ObjectPattern'

      if (!isParameterType && brace.loc.end.line === next.loc.start.line && needsLines(node)) {
        context.report({
          node,
          messageId: 'expand',
          fix: (fixer) => fixer.insertTextAfter(brace, '\n'),
        })
      }
    }

    return {
      ObjectExpression: check,
      TSTypeLiteral: check,
    }
  },
}
