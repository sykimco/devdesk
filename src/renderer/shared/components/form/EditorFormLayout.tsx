import type {
  FormEventHandler,
  ReactNode,
} from 'react'

type EditorFormLayoutProps = {
  title: string
  submitLabel: string
  onSubmit: FormEventHandler<HTMLFormElement>
  onCancel: () => void
  children: ReactNode
}

function EditorFormLayout({
  title,
  submitLabel,
  onSubmit,
  onCancel,
  children,
}: EditorFormLayoutProps) {
  return (
    <form onSubmit={onSubmit}>
      <header>
        <h1>{title}</h1>

        <div>
          <button
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button type="submit">
            {submitLabel}
          </button>
        </div>
      </header>

      <div>
        {children}
      </div>
    </form>
  )
}

export default EditorFormLayout