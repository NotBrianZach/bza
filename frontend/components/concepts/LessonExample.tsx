import LessonPicture from './LessonPicture'
import LessonTable from './LessonTable'
import type { KnowledgePoint } from '@/lib/concepts/types'

/** One knowledge point's worked example, at reading size. The steps keep their names, so a learner can say which one lost them. */
export default function LessonExample({ point }: { point: KnowledgePoint }) {
  const { problem, table, picture, subgoals, answer } = point.workedExample
  return (
    <div className='mt-2 max-w-prose space-y-3 text-base leading-relaxed text-gray-200'>
      <p className='font-medium text-gray-100'>{problem}</p>
      <LessonTable rows={table} />
      <LessonPicture picture={picture} />
      <ol className='list-decimal space-y-2 pl-6 marker:text-gray-500'>
        {subgoals.map((s, i) => (
          <li key={i}>
            <span className='block font-medium text-emerald-300'>{s.label}</span>
            {s.detail}
          </li>
        ))}
      </ol>
      <p><span className='text-gray-400'>Answer: </span>{answer}</p>
      {point.watchOut && <p className='text-amber-200'><strong className='font-medium'>Watch out.</strong> {point.watchOut}</p>}
    </div>
  )
}
