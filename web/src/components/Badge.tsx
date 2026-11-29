export function Badge({ children }: { children: string }) {
  return (
    <span className="rounded bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground">
      {children}
    </span>
  )
}
