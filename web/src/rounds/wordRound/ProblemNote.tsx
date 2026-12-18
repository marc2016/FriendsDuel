import { Problem } from '@/components/Problem'

export function ProblemNote({ id, problem }: { id: string; problem?: string }) {
  return problem ? (
    <div id={id}>
      <Problem>{problem}</Problem>
    </div>
  ) : null
}
