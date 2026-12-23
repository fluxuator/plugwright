import { ComponentChildren } from 'preact'

/** Props of a component that renders its content, as in React. */
export type PropsWithChildren<Props = unknown> = Props & { children: ComponentChildren }
