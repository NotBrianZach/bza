// Run a short private transfer session. No files or scheduler writes.
import { createInterface } from 'node:readline/promises'
import { randomInt } from 'node:crypto'
import { tasks, observe } from './transfer.ts'
const cli = createInterface({ input: process.stdin, output: process.stdout })
const records = []
try {
  for (const i of [0, 1, 2, 3, 4]) {
    for (const family of [0, 1, 2, 3]) {
      const task = tasks(randomInt(3, 20))[family * 5 + i]
      const answer = await cli.question(task.prompt + ' ')
      records.push(observe(task, { answer, assistance: 'none', at: new Date().toISOString() }))
    }
  }
  console.table(
    records.map(({ task, answer, verdict }) => ({
      concept: task.edge.from.split('/')[0],
      kind: task.level,
      answer,
      expected: task.answer,
      verdict,
    })),
  )
} finally {
  cli.close()
}
