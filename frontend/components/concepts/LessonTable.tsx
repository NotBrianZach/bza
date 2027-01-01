/** A small table in a worked example. The first row and the first column are headings. */
export default function LessonTable({ rows }: { rows?: string[][] }) {
  if (!rows?.length) return null
  const [head, ...body] = rows
  return (
    <div className="my-2 overflow-x-auto">
      <table className="border-collapse text-left tabular-nums">
        <thead>
          <tr>{head.map((c, i) => <th key={i} scope="col" className="border-b border-gray-400 px-2 py-1 font-medium dark:border-gray-600">{c}</th>)}</tr>
        </thead>
        <tbody>
          {body.map((r, i) => (
            <tr key={i}>{r.map((c, j) => j === 0
              ? <th key={j} scope="row" className="px-2 py-1 font-medium">{c}</th>
              : <td key={j} className="px-2 py-1">{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
